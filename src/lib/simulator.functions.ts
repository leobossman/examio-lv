import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { gradeSimulator, pickParts, type SimTask } from './simulator';

export const getSimulatorTasks = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const { data: profile } = await context.supabase.from('profiles').select('grade').eq('id', context.userId).single();
    const { data: rows, error } = await context.supabase.from('tasks').select('id, subject, grades, topic, type, question, options, points, difficulty')
      .eq('status', 'approved').eq('subject', data.subject).order('id').limit(1000);
    if (error) throw new Error('Neizdevās ielādēt uzdevumus.');
    const grade = profile?.grade;
    const forGrade = (rows ?? []).filter(t => !grade || t.grades.includes(grade));
    return pickParts((forGrade.length ? forGrade : rows ?? []) as SimTask[]);
  });

const answer = z.object({ taskId: z.string().min(1), answer: z.string().max(20000), selfPoints: z.number().int().min(0).max(100).optional() });
export const submitSimulator = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100), level: z.string().min(1).max(100), parts: z.array(z.array(answer).max(10)).length(3), seconds: z.array(z.number().int().min(0).max(10800)).length(3) }))
  .handler(async ({ data, context }) => {
    const ids = data.parts.flat().map(a => a.taskId);
    const { data: tasks, error } = await context.supabase.from('tasks').select('id, question, answer, type, points, explanation').eq('status', 'approved').eq('subject', data.subject).in('id', ids.length ? ids : ['-']);
    if (error) throw new Error('Neizdevās novērtēt atbildes.');
    const r = gradeSimulator(data.parts, tasks ?? []);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const ins = await supabaseAdmin.from('simulator_sessions').insert({ user_id: context.userId, subject: data.subject, level: data.level, score: r.score, part_scores: r.partScores, part_seconds: data.seconds, mistakes: r.mistakes }).select('id, created_at').single();
    if (ins.error) throw new Error('Neizdevās saglabāt rezultātu.');
    return { ...r, seconds: data.seconds, createdAt: ins.data.created_at };
  });

export const getLastSimulator = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.from('simulator_sessions').select('subject, level, score, part_scores, created_at').eq('user_id', context.userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  return data ? { subject: data.subject, level: data.level, score: data.score, partScores: data.part_scores as number[], createdAt: data.created_at } : null;
});
