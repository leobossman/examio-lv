import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { TASK_LEVELS } from './exam-catalog';
import { matchesContent } from './task-scope';
import { rigaDay } from './riga-day';
import { FLASHCARD_XP_PER_DAY, NEW_CARDS_PER_DAY, XP_PER_CARD, nextReview, type Flashcard, type FlashcardReview } from './flashcards';

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
async function assertAdmin(ctx: Ctx) {
  const { data, error } = await ctx.supabase.rpc('has_role', { _user_id: ctx.userId, _role: 'admin' });
  if (error || !data) throw new Error('Piekļuve liegta.');
}

/** Approved cards for the profile's exams and levels, the student's review state and today's flashcard totals. */
export const getFlashcards = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: profile, error: profileError } = await context.supabase.from('profiles').select('grade, exams').eq('id', context.userId).single();
  if (profileError || !profile) throw new Error('Neizdevās ielādēt profilu.');
  const cards: Flashcard[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await context.supabase.from('flashcards').select('id, subject, level, topic, front, back').eq('status', 'approved').order('topic').order('created_at').order('id').range(offset, offset + 999);
    if (error) throw new Error('Neizdevās ielādēt kartītes.');
    cards.push(...(data ?? []).filter(c => matchesContent(c, profile)).map(({ level: _level, ...card }) => card));
    if (!data || data.length < 1000) break;
  }
  const reviews: FlashcardReview[] = []; let newToday = 0; const today = rigaDay();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await context.supabase.from('flashcard_reviews').select('card_id, ease, interval_days, reps, due_at, created_at').eq('user_id', context.userId).order('card_id').range(offset, offset + 999);
    if (error) throw new Error('Neizdevās ielādēt atkārtošanas datus.');
    for (const { created_at, ease, ...r } of data ?? []) { reviews.push({ ...r, ease: Number(ease) }); if (rigaDay(created_at) === today) newToday += 1; }
    if (!data || data.length < 1000) break;
  }
  const { data: day } = await context.supabase.from('flashcard_days').select('xp').eq('user_id', context.userId).eq('day', today).maybeSingle();
  return { cards, reviews, newToday, xpToday: day?.xp ?? 0 };
});

export const reviewFlashcard = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ cardId: z.string().uuid(), grade: z.enum(['again', 'hard', 'good', 'easy']) }))
  .handler(async ({ data, context }) => {
    const { data: prev, error: prevError } = await context.supabase.from('flashcard_reviews').select('ease, interval_days, reps').eq('user_id', context.userId).eq('card_id', data.cardId).maybeSingle();
    if (prevError) throw new Error('Neizdevās saglabāt atkārtojumu.');
    const next = nextReview(prev ? { ...prev, ease: Number(prev.ease) } : null, data.grade);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const saved = await supabaseAdmin.rpc('record_flashcard_review', { p_user_id: context.userId, p_card_id: data.cardId, p_ease: next.ease, p_interval_days: next.interval_days, p_reps: next.reps,
      p_new_limit: NEW_CARDS_PER_DAY, p_xp: XP_PER_CARD, p_xp_cap: FLASHCARD_XP_PER_DAY });
    if (saved.error) {
      const m = saved.error.message;
      throw new Error(m.includes('New card limit') ? `Šodien jau apgūtas ${NEW_CARDS_PER_DAY} jaunas kartītes. Rīt varēsi turpināt ar jaunām.`
        : m.includes('Card not due') ? 'Šī kartīte šodien jau ir atkārtota.' : m.includes('Card not available') ? 'Kartīte nav pieejama.' : 'Neizdevās saglabāt atkārtojumu.');
    }
    const out = saved.data as { xpEarned?: number; xpToday?: number } | null;
    return { next, xpEarned: out?.xpEarned ?? 0, xpToday: out?.xpToday ?? 0 };
  });

export const listCardDrafts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context);
  const { data, error } = await context.supabase.from('flashcards').select('*').eq('status', 'draft').order('created_at', { ascending: false }).limit(500);
  if (error) throw new Error('Neizdevās ielādēt kartīšu melnrakstus.');
  return data ?? [];
});

export const updateCardDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), subject: z.string().trim().min(1).max(100), level: z.enum(TASK_LEVELS), topic: z.string().trim().max(200), front: z.string().trim().min(1).max(2000), back: z.string().trim().min(1).max(4000) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const { data: rows, error } = await context.supabase.from('flashcards').update(rest).eq('id', id).eq('status', 'draft').select('id');
    if (error || !rows?.length) throw new Error('Neizdevās saglabāt kartīti.');
    return { ok: true };
  });

export const approveCardDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: rows, error } = await context.supabase.from('flashcards').update({ status: 'approved' }).eq('id', data.id).eq('status', 'draft').select('id');
    if (error || !rows?.length) throw new Error('Neizdevās apstiprināt kartīti.');
    return { ok: true };
  });

export const deleteCardDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from('flashcards').delete().eq('id', data.id).eq('status', 'draft');
    if (error) throw new Error('Neizdevās dzēst kartīti.');
    return { ok: true };
  });
