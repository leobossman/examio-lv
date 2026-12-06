import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { eligibleTask, withSolutions } from './task-access';
import { TUTOR_DAILY_LIMIT, TUTOR_HISTORY, TUTOR_LIMIT_MESSAGE, TUTOR_MAX_CHARS, tutorInstructions } from './tutor';

export type TutorReply = { ok: true; text: string; left: number } | { ok: false; message: string };

export const askTutor = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(TUTOR_MAX_CHARS) })).min(1).max(TUTOR_HISTORY)
      .refine(m => m[m.length - 1]?.role === 'user', 'Pēdējai ziņai jābūt skolēna jautājumam.'),
    task: z.object({ id: z.string().min(1), answer: z.string().max(TUTOR_MAX_CHARS), checked: z.boolean() }).optional(),
  }))
  .handler(async ({ data, context }): Promise<TutorReply> => {
    const visible = data.task ? await eligibleTask(context, data.task.id) : null;
    // the correct answer reaches the model only when a saved attempt proves the student has checked this task
    let checked = false;
    if (visible && data.task?.checked) {
      const { count } = await context.supabase.from('attempts').select('id', { count: 'exact', head: true }).eq('user_id', context.userId).eq('task_id', visible.id);
      checked = (count ?? 0) > 0;
    }
    const task = visible ? (checked ? (await withSolutions([visible]))[0] ?? null : { ...visible, answer: '', explanation: '' }) : null;
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const used = await supabaseAdmin.rpc('use_tutor_message', { p_user_id: context.userId, p_limit: TUTOR_DAILY_LIMIT });
    if (used.error) { console.error(used.error.message); return { ok: false, message: 'Neizdevās sazināties ar AI pasniedzēju. Mēģini vēlreiz.' }; }
    if (used.data === null) return { ok: false, message: TUTOR_LIMIT_MESSAGE };

    const { streamResponse, GatewayError } = await import('@lovable.dev/ai-gateway');
    try {
      const stream = await streamResponse({
        model: 'openai/gpt-6.1-sol',
        instructions: tutorInstructions(task, data.task?.answer, checked),
        input: data.messages.map(m => ({ role: m.role, content: m.content })),
        reasoning: { effort: 'low' },
      });
      let text = '';
      for await (const event of stream) if (event.type === 'response.output_text.delta') text += event.delta;
      text = text.trim();
      if (!text) return { ok: false, message: 'AI pasniedzējs šoreiz neatbildēja. Pamēģini pajautāt citādi.' };
      return { ok: true, text, left: Math.max(0, TUTOR_DAILY_LIMIT - used.data) };
    } catch (e) {
      if (!(e instanceof GatewayError)) throw e;
      console.error(e.code, e.httpStatus, e.ids);
      // refused before any answer was produced, so the message does not count against the daily limit
      if (e.httpStatus === 402 || e.httpStatus === 429) await supabaseAdmin.rpc('refund_tutor_message', { p_user_id: context.userId });
      return { ok: false, message: e.httpStatus === 402 ? 'AI pasniedzējs šobrīd nav pieejams — beigušies AI kredīti. Pamēģini vēlāk.'
        : e.httpStatus === 429 ? 'AI pasniedzējs šobrīd ir ļoti aizņemts. Pagaidi mirkli un mēģini vēlreiz.'
        : 'Neizdevās saņemt atbildi no AI pasniedzēja. Mēģini vēlreiz.' };
    }
  });
