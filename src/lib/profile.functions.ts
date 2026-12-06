import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { eligibleTasks, withSolutions } from './task-access';
import { diagnosticDifficulty, diagnosticSubjects, examSelections, validSelection, matchesExam, DIAGNOSTIC_SIZE } from './task-scope';
import type { Json } from '@/integrations/supabase/types';

type DiagnosticStart = { id: string | null; unavailable: boolean; questions: { id: string; question: string; type: string; options: Json }[] };
import { taskLevelFor, nextExamYears } from './exam-catalog';
import { pickRandom } from './duels';
import { checkAnswer, clientOptions, isAutoGraded } from './answer-check';

const selection = z.object({ grade: z.string(), exams: z.array(z.object({ subject: z.string(), level: z.string(), year: z.number().int().optional() })).min(1).max(12) });

export const saveProfileSettings = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(selection)
  .handler(async ({ context, data }) => {
    if (!validSelection(data.grade, data.exams)) throw new Error('Izvēlies savai klasei atbilstošus eksāmenus un līmeņus.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('profiles').update({ grade: data.grade, exams: data.exams, starting_difficulty: null }).eq('id', context.userId);
    if (error) throw new Error('Neizdevās saglabāt profila iestatījumus.');
    return { ok: true };
  });

export const startDiagnostic = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(selection.extend({ subject: z.string() }))
  .handler(async ({ context, data }): Promise<DiagnosticStart> => {
    if (!validSelection(data.grade, data.exams)) throw new Error('Eksāmenu izvēle nav derīga.');
    const selected = data.exams.find(e => e.subject === data.subject);
    if (!selected) throw new Error('Izvēlies priekšmetu no saviem eksāmeniem.');
    const { data: current } = await context.supabase.from('profiles').select('onboarded').eq('id', context.userId).single();
    if (!current || current.onboarded) throw new Error('Sākuma uzdevums jau pabeigts.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const save = await supabaseAdmin.from('profiles').update({ grade: data.grade, exams: data.exams, starting_difficulty: null }).eq('id', context.userId).eq('onboarded', false);
    if (save.error) throw new Error('Neizdevās saglabāt eksāmenu izvēli.');
    const { tasks } = await eligibleTasks(context);
    const pool = tasks.filter(t => t.subject === data.subject && isAutoGraded(t.type));
    if (!diagnosticSubjects(tasks).length) return { id: null, unavailable: true, questions: [] };
    if (pool.length < DIAGNOSTIC_SIZE) throw new Error('Šim priekšmetam un līmenim vēl nav 10 apstiprinātu diagnostikas uzdevumu. Izvēlies citu savu priekšmetu vai mēģini vēlāk.');
    const questions = pickRandom(pool, DIAGNOSTIC_SIZE);
    const run = await supabaseAdmin.from('diagnostic_runs').insert({ user_id: context.userId, subject: data.subject, grade: data.grade, level: taskLevelFor(data.grade, selected.level), task_ids: questions.map(t => t.id) }).select('id').single();
    if (run.error) throw new Error('Neizdevās sākt diagnostiku.');
    return { id: run.data.id, unavailable: false, questions: questions.map(t => ({ id: t.id, question: t.question, type: t.type, options: clientOptions(t) })) };
  });

export const finishDiagnostic = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ runId: z.string().uuid(), answers: z.record(z.string().max(100), z.string().trim().min(1).max(2000)) }))
  .handler(async ({ context, data }) => {
    const { data: run } = await context.supabase.from('diagnostic_runs').select('*').eq('id', data.runId).eq('user_id', context.userId).single();
    if (!run || run.completed_at || run.task_ids.some(id => !data.answers[id])) throw new Error('Atbildi uz visiem 10 diagnostikas uzdevumiem.');
    const { profile, tasks } = await eligibleTasks(context);
    const questions = run.task_ids.map(id => tasks.find(t => t.id === id));
    if (profile.onboarded || profile.grade !== run.grade || questions.some(t => !t || t.level !== run.level || t.subject !== run.subject || !matchesExam(t, profile))) throw new Error('Eksāmenu izvēle ir mainījusies. Sāc diagnostiku vēlreiz.');
    const graded = await withSolutions(questions.filter((t): t is NonNullable<typeof t> => !!t));
    const correct = graded.filter(t => checkAnswer(t, data.answers[t.id] ?? '').correct).length;
    const score = correct * 10;
    const difficulty = diagnosticDifficulty(score);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const saved = await supabaseAdmin.from('diagnostic_runs').update({ score, completed_at: new Date().toISOString() }).eq('id', run.id).is('completed_at', null).select('id').single();
    if (saved.error) throw new Error('Neizdevās saglabāt diagnostiku.');
    const result = await supabaseAdmin.from('profiles').update({ starting_difficulty: difficulty }).eq('id', context.userId).eq('onboarded', false);
    if (result.error) throw new Error('Neizdevās saglabāt sākuma grūtību.');
    return { score, correct, difficulty };
  });

export const completeOnboarding = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ runId: z.string().uuid().optional(), year: z.number().int(), baseline: z.enum(['lt40', '40-60', '60-80', '80-100']), goal: z.enum(['pass', 'paid', 'budget', 'excellence']), struggle: z.string().min(1).max(200) }))
  .handler(async ({ context, data }) => {
    const { profile, tasks } = await eligibleTasks(context);
    if (!nextExamYears().includes(data.year)) throw new Error('Izvēlies eksāmenu gadu.');
    const run = data.runId ? (await context.supabase.from('diagnostic_runs').select('*').eq('id', data.runId).eq('user_id', context.userId).single()).data : null;
    // Without a run, onboarding may finish only when no chosen exam has enough diagnostic tasks yet.
    if (!data.runId) { if (!validSelection(profile.grade ?? '', examSelections(profile.exams)) || diagnosticSubjects(tasks).length) throw new Error('Pabeidz diagnostiku pirms sākuma uzdevuma saglabāšanas.'); }
    else if (!run?.completed_at || run.score === null || run.grade !== profile.grade || profile.starting_difficulty !== diagnosticDifficulty(run.score) || run.task_ids.some(id => !tasks.some(t => t.id === id && t.level === run.level)) || !nextExamYears().includes(data.year)) throw new Error('Pabeidz diagnostiku pirms sākuma uzdevuma saglabāšanas.');
    const exams = examSelections(profile.exams).map(e => ({ ...e, year: data.year }));
    const { error } = await context.supabase.from('profiles').update({ exams, baseline: data.baseline, goal: data.goal, struggle: data.struggle, onboarded: true }).eq('id', context.userId);
    if (error) throw new Error('Neizdevās saglabāt sākuma uzdevumu.');
    return { ok: true };
  });