import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { gradeSimulator, pickParts } from './simulator';
import { clientOptions } from './answer-check';
import { eligibleTasks, withSolutions } from './task-access';
import { examSelections } from './task-scope';
import { taskLevelFor } from './exam-catalog';

export const getSimulatorTasks = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100), level: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const { tasks, profile } = await eligibleTasks(context);
    if (!examSelections(profile.exams).some(e => e.subject === data.subject && e.level === data.level)) throw new Error('Eksāmens nav izvēlēts profilā.');
    const rows = tasks.filter(t => t.subject === data.subject && t.level === taskLevelFor(profile.grade ?? '', data.level));
    return pickParts(rows).map(part => part.map(({ id, topic, type, question, options, points, difficulty, exam_part }) => ({ id, topic, type, question, options: clientOptions({ type, question, options }), points, difficulty, exam_part })));

  });

const answer = z.object({ taskId: z.string().min(1), answer: z.string().max(20000), selfPoints: z.number().int().min(0).max(100).optional() });
export const submitSimulator = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100), level: z.string().min(1).max(100), parts: z.array(z.array(answer).max(10)).length(3), seconds: z.array(z.number().int().min(0).max(10800)).length(3) }))
  .handler(async ({ data, context }) => {
    const { profile, tasks: available } = await eligibleTasks(context);
    if (!examSelections(profile.exams).some(e => e.subject === data.subject && e.level === data.level)) throw new Error('Eksāmens nav izvēlēts profilā.');
    const ids = data.parts.flat().map(a => a.taskId);
    const tasks = available.filter(t => ids.includes(t.id) && t.subject === data.subject && t.level === taskLevelFor(profile.grade ?? '', data.level));
    if (!ids.length || new Set(ids).size !== ids.length || tasks.length !== ids.length || data.parts.some((part, i) => part.some(a => tasks.find(t => t.id === a.taskId)?.exam_part !== i + 1))) throw new Error('Eksāmena uzdevumi neatbilst profilam vai CE daļai.');
    const r = gradeSimulator(data.parts, await withSolutions(tasks));
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const ins = await supabaseAdmin.from('simulator_sessions').insert({ user_id: context.userId, subject: data.subject, level: data.level, score: r.score, part_scores: r.partScores, part_seconds: data.seconds, mistakes: r.mistakes }).select('id, created_at').single();
    if (ins.error) throw new Error('Neizdevās saglabāt rezultātu.');
    return { ...r, seconds: data.seconds, createdAt: ins.data.created_at };
  });

export const getLastSimulator = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.from('simulator_sessions').select('subject, level, score, part_scores, created_at').eq('user_id', context.userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  return data ? { subject: data.subject, level: data.level, score: data.score, partScores: data.part_scores as number[], createdAt: data.created_at } : null;
});
