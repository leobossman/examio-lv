import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { botOpponent, pickRandom, type DuelResult } from './duels';
import { eligibleTasks } from './task-access';
import { checkAnswer, clientOptions, isAutoGraded, readableAnswer } from './answer-check';

export const startDuel = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const { tasks: available } = await eligibleTasks(context);
    const rows = available.filter(t => t.subject === data.subject && isAutoGraded(t.type));
    if (rows.length < 5) throw new Error('Šim priekšmetam un līmenim vēl nav 5 automātiski vērtējamu uzdevumu.');
    const tasks = pickRandom(rows, 5);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: shadows } = await supabaseAdmin.from('duels').select('user_id, score, seconds').eq('subject', data.subject).eq('status', 'finished').neq('user_id', context.userId).order('finished_at', { ascending: false }).limit(50);
    const shadow = shadows?.length ? pickRandom(shadows, 1)[0] : null;
    let opp: { kind: 'shadow' | 'bot'; name: string; score: number; seconds: number };
    if (shadow) {
      const { data: p } = await supabaseAdmin.from('profiles').select('display_name').eq('id', shadow.user_id).maybeSingle();
      opp = { kind: 'shadow', name: p?.display_name?.trim().split(/\s+/)[0] || 'Skolēns', score: shadow.score ?? 0, seconds: shadow.seconds ?? 300 };
    } else opp = { kind: 'bot', name: 'Bots', ...botOpponent() };
    const ins = await supabaseAdmin.from('duels').insert({ user_id: context.userId, subject: data.subject, task_ids: tasks.map(t => t.id), opponent_kind: opp.kind, opponent_name: opp.name, opponent_score: opp.score, opponent_seconds: opp.seconds }).select('id').single();
    if (ins.error) throw new Error('Neizdevās sākt dueli.');
    return { id: ins.data.id, opponent: { kind: opp.kind, name: opp.name }, questions: tasks.map(t => ({ id: t.id, question: t.question, type: t.type, options: clientOptions(t) })) };
  });

export const finishDuel = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ duelId: z.string().uuid(), answers: z.record(z.string().max(100), z.string().max(2000)) }))
  .handler(async ({ data, context }) => {
    const { data: duel } = await context.supabase.from('duels').select('task_ids, status').eq('id', data.duelId).eq('user_id', context.userId).maybeSingle();
    if (!duel || duel.status !== 'pending') throw new Error('Duelis vairs nav pieejams.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: tasks, error } = await supabaseAdmin.from('tasks').select('id, type, question, options, answer').in('id', duel.task_ids);
    if (error) throw new Error('Neizdevās novērtēt dueli.');
    const graded = Object.fromEntries((tasks ?? []).map(t => {
      const given = data.answers[t.id] ?? '';
      const check = checkAnswer(t, given);
      return [t.id, { correct: check.correct, answer: readableAnswer(t, given), solution: readableAnswer(t, t.answer), partsCorrect: check.partsCorrect, partsTotal: check.partsTotal }];
    }));
    const r = await supabaseAdmin.rpc('finish_graded_duel', { p_user_id: context.userId, p_duel_id: data.duelId, p_graded: graded });
    if (r.error) throw new Error('Neizdevās novērtēt dueli.');
    return r.data as unknown as DuelResult;
  });

export const duelHistory = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('duels').select('id, subject, score, seconds, opponent_kind, opponent_name, opponent_score, outcome, xp_awarded, finished_at').eq('user_id', context.userId).eq('status', 'finished').order('finished_at', { ascending: false }).limit(10);
  if (error) throw new Error('Neizdevās ielādēt vēsturi.');
  return data ?? [];
});
