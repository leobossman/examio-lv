import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Json } from '@/integrations/supabase/types';
import { matchesContent } from './task-scope';
import { rigaDay } from './riga-day';
import { ESSAY_GRADINGS_PER_DAY, ESSAY_LIMIT_MESSAGE, ESSAY_MAX_CHARS, ESSAY_MIN_WORDS_TO_GRADE, countWords, essayGradingPrompt, essaySchema, normalizeEssayResult, parseRubric,
  type EssayPrompt, type EssayResult, type EssaySubmission, type GradeReply } from './essays';

/** Essay prompts for one subject at the student's level, their graded submissions and how many gradings they used today. */
export const getEssays = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const { data: profile, error: profileError } = await context.supabase.from('profiles').select('grade, exams').eq('id', context.userId).single();
    if (profileError || !profile) throw new Error('Neizdevās ielādēt profilu.');
    const { data: rows, error } = await context.supabase.from('essay_prompts').select('id, subject, level, title, prompt, min_words, max_words, rubric').eq('status', 'approved').eq('subject', data.subject).order('created_at').limit(200);
    if (error) throw new Error('Neizdevās ielādēt eseju tēmas.');
    const prompts: EssayPrompt[] = (rows ?? []).filter(p => matchesContent(p, profile)).map(p => ({ ...p, rubric: parseRubric(p.rubric) })).filter(p => p.rubric.length > 0);
    const titles = new Map(prompts.map(p => [p.id, p.title]));
    const { data: subs, error: subsError } = await context.supabase.from('essay_submissions').select('id, prompt_id, text, word_count, total, result, created_at').eq('user_id', context.userId).order('created_at', { ascending: false }).limit(200);
    if (subsError) throw new Error('Neizdevās ielādēt iesniegtos darbus.');
    const today = rigaDay();
    const usedToday = (subs ?? []).filter(s => rigaDay(s.created_at) === today).length;
    const history: EssaySubmission[] = (subs ?? []).flatMap(s => s.result && s.total !== null && titles.has(s.prompt_id)
      ? [{ id: s.id, prompt_id: s.prompt_id, title: titles.get(s.prompt_id) ?? '', text: s.text, word_count: s.word_count, total: s.total, result: s.result as unknown as EssayResult, created_at: s.created_at }] : []).slice(0, 30);
    return { prompts, history, usedToday };
  });

export const gradeEssay = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ promptId: z.string().uuid(), text: z.string().trim().min(1).max(ESSAY_MAX_CHARS) }))
  .handler(async ({ data, context }): Promise<GradeReply> => {
    const { data: row } = await context.supabase.from('essay_prompts').select('id, subject, level, title, prompt, min_words, max_words, rubric').eq('id', data.promptId).eq('status', 'approved').maybeSingle();
    const prompt: EssayPrompt | null = row ? { ...row, rubric: parseRubric(row.rubric) } : null;
    if (!prompt || !prompt.rubric.length) return { ok: false, message: 'Šī esejas tēma nav pieejama.' };
    const words = countWords(data.text);
    if (words < ESSAY_MIN_WORDS_TO_GRADE) return { ok: false, message: `Teksts ir pārāk īss vērtēšanai — uzraksti vismaz ${ESSAY_MIN_WORDS_TO_GRADE} vārdus.` };

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    // saving the essay first reserves one of today's gradings, so parallel requests cannot pass the limit
    const started = await supabaseAdmin.rpc('start_essay_submission', { p_user_id: context.userId, p_prompt_id: prompt.id, p_text: data.text, p_word_count: words, p_limit: ESSAY_GRADINGS_PER_DAY });
    if (started.error) { console.error(started.error.message); return { ok: false, message: started.error.message.includes('Prompt not available') ? 'Šī esejas tēma nav pieejama.' : 'Neizdevās iesniegt darbu. Mēģini vēlreiz.' }; }
    const id = started.data;
    if (!id) return { ok: false, message: ESSAY_LIMIT_MESSAGE };
    // an essay that was not graded does not count against the daily limit
    const release = () => supabaseAdmin.from('essay_submissions').delete().eq('id', id).eq('user_id', context.userId);

    const { streamResponse, GatewayError } = await import('@lovable.dev/ai-gateway');
    try {
      const { instructions, input } = essayGradingPrompt(prompt, data.text);
      const stream = await streamResponse({ model: 'openai/gpt-6.1-sol', instructions, input, reasoning: { effort: 'low' },
        text: { format: { type: 'json_schema', name: 'essay_grade', strict: true, schema: essaySchema } } });
      let json = '';
      for await (const event of stream) if (event.type === 'response.output_text.delta') json += event.delta;
      let parsed: unknown = null;
      try { parsed = JSON.parse(json); } catch { /* handled below */ }
      const result = normalizeEssayResult(parsed, prompt.rubric);
      if (!result) { await release(); return { ok: false, message: 'AI vērtējums šoreiz neizdevās. Mēģini vēlreiz — šis mēģinājums netika ieskaitīts.' }; }
      const saved = await supabaseAdmin.from('essay_submissions').update({ result: result as unknown as Json, total: result.total }).eq('id', id).eq('user_id', context.userId).select('created_at').single();
      if (saved.error) { console.error(saved.error.message); await release(); return { ok: false, message: 'Neizdevās saglabāt vērtējumu. Mēģini vēlreiz.' }; }
      return { ok: true, submission: { id, prompt_id: prompt.id, title: prompt.title, text: data.text, word_count: words, total: result.total, result, created_at: saved.data.created_at } };
    } catch (e) {
      await release();
      if (!(e instanceof GatewayError)) throw e;
      console.error(e.code, e.httpStatus, e.ids);
      return { ok: false, message: e.httpStatus === 402 ? 'AI vērtēšana šobrīd nav pieejama — beigušies AI kredīti. Tavs teksts ir saglabāts, pamēģini vēlāk.'
        : e.httpStatus === 429 ? 'AI vērtētājs šobrīd ir ļoti aizņemts. Pagaidi mirkli un iesniedz vēlreiz.'
        : 'Neizdevās saņemt AI vērtējumu. Mēģini vēlreiz — šis mēģinājums netika ieskaitīts.' };
    }
  });
