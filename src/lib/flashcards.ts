/** Flashcard rules: the SM-2 schedule, the daily new-card limit and flashcard XP. */
export const NEW_CARDS_PER_DAY = 20;
export const XP_PER_CARD = 2;
export const FLASHCARD_XP_PER_DAY = 40;

export const REVIEW_GRADES = [
  { v: 'again', label: 'Neatcerējos' },
  { v: 'hard', label: 'Grūti' },
  { v: 'good', label: 'Zināju' },
  { v: 'easy', label: 'Viegli' },
] as const;
export type ReviewGrade = (typeof REVIEW_GRADES)[number]['v'];

export type ReviewState = { ease: number; interval_days: number; reps: number };
export type Flashcard = { id: string; subject: string; topic: string; front: string; back: string };
export type FlashcardReview = ReviewState & { card_id: string; due_at: string };

const START: ReviewState = { ease: 2.5, interval_days: 0, reps: 0 };
const ease = (e: number) => Math.min(5, Math.max(1.3, Math.round(e * 100) / 100));
const days = (d: number) => Math.min(365, Math.max(1, Math.round(d)));

/** Simplified SM-2. "Neatcerējos" restarts the card (due again today); the others grow the interval by the card's ease. */
export function nextReview(prev: ReviewState | null, grade: ReviewGrade): ReviewState {
  const s = prev ?? START;
  switch (grade) {
    case 'again': return { ease: ease(s.ease - 0.2), interval_days: 0, reps: 0 };
    case 'hard': return { ease: ease(s.ease - 0.15), interval_days: s.reps === 0 ? 1 : days(s.interval_days * 1.2), reps: s.reps + 1 };
    case 'good': return { ease: s.ease, interval_days: s.reps === 0 ? 1 : days(Math.max(s.reps === 1 ? 3 : 1, s.interval_days * s.ease)), reps: s.reps + 1 };
    case 'easy': { const e = ease(s.ease + 0.15); return { ease: e, interval_days: s.reps === 0 ? 4 : days(Math.max(4, s.interval_days * e * 1.3)), reps: s.reps + 1 }; }
  }
}

/** Today's study order: cards that are due first (oldest first), then new cards up to what is left of the daily new-card limit. */
export function studyQueue(cards: Flashcard[], reviews: FlashcardReview[], newToday: number, now = Date.now()) {
  const byCard = new Map(reviews.map((r) => [r.card_id, r]));
  const seen = cards.filter((c) => byCard.has(c.id));
  const dueAt = (c: Flashcard) => Date.parse(byCard.get(c.id)?.due_at ?? '');
  const due = seen.filter((c) => dueAt(c) <= now).sort((a, b) => dueAt(a) - dueAt(b));
  const fresh = cards.filter((c) => !byCard.has(c.id)).slice(0, Math.max(0, NEW_CARDS_PER_DAY - newToday));
  const later = seen.map(dueAt).filter((t) => t > now).sort((a, b) => a - b)[0];
  return { due, fresh, learned: seen.length, total: cards.length, nextDue: later === undefined ? null : new Date(later) };
}

export const intervalLabel = (d: number) => (d === 0 ? 'šodien' : d < 30 ? `${d} d.` : `${Math.round(d / 30)} mēn.`);
