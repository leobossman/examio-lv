import { describe, expect, it } from 'vitest';
import { FLASHCARD_XP_PER_DAY, NEW_CARDS_PER_DAY, XP_PER_CARD, nextReview, studyQueue } from '@/lib/flashcards';

const card = (id: string) => ({ id, subject: 'Fizika', topic: 'Mehānika', front: id, back: id });
const now = Date.parse('2027-01-10T10:00:00Z');
const review = (card_id: string, due_at: string) => ({ card_id, due_at, ease: 2.5, interval_days: 1, reps: 1 });

describe('kartīšu atkārtošana (SM-2)', () => {
  it('jauna kartīte: Neatcerējos — šodien vēlreiz, Grūti/Zināju — rīt, Viegli — pēc 4 dienām', () => {
    expect(nextReview(null, 'again')).toMatchObject({ interval_days: 0, reps: 0 });
    expect(nextReview(null, 'hard')).toMatchObject({ interval_days: 1, reps: 1 });
    expect(nextReview(null, 'good')).toEqual({ ease: 2.5, interval_days: 1, reps: 1 });
    expect(nextReview(null, 'easy')).toMatchObject({ interval_days: 4, reps: 1, ease: 2.65 });
  });
  it('Zināju audzē intervālu: 1 → 3 → intervāls × vieglums', () => {
    const second = nextReview({ ease: 2.5, interval_days: 1, reps: 1 }, 'good');
    expect(second.interval_days).toBe(3);
    expect(nextReview(second, 'good').interval_days).toBe(8);
  });
  it('Neatcerējos atiestata kartīti un samazina vieglumu, bet ne zem 1,3', () => {
    expect(nextReview({ ease: 2.5, interval_days: 20, reps: 4 }, 'again')).toEqual({ ease: 2.3, interval_days: 0, reps: 0 });
    expect(nextReview({ ease: 1.3, interval_days: 5, reps: 2 }, 'again').ease).toBe(1.3);
    expect(nextReview({ ease: 1.35, interval_days: 5, reps: 2 }, 'hard').ease).toBe(1.3);
  });
  it('Grūti aug lēnāk nekā Zināju, Viegli — ātrāk', () => {
    const s = { ease: 2.5, interval_days: 10, reps: 3 };
    expect(nextReview(s, 'hard').interval_days).toBe(12);
    expect(nextReview(s, 'good').interval_days).toBe(25);
    expect(nextReview(s, 'easy').interval_days).toBeGreaterThan(25);
  });
  it('vispirms atkārtojamās kartītes, tad jaunās — ne vairāk kā 20 jaunas dienā', () => {
    const cards = Array.from({ length: 30 }, (_, i) => card(`c${i}`));
    const reviews = [review('c1', '2027-01-09T22:00:00Z'), review('c0', '2027-01-08T22:00:00Z'), review('c2', '2027-01-12T22:00:00Z')];
    const q = studyQueue(cards, reviews, 0, now);
    expect(q.due.map((c) => c.id)).toEqual(['c0', 'c1']);
    expect(q.fresh).toHaveLength(NEW_CARDS_PER_DAY);
    expect(q.learned).toBe(3);
    expect(q.nextDue?.toISOString()).toBe('2027-01-12T22:00:00.000Z');
    expect(studyQueue(cards, reviews, 15, now).fresh).toHaveLength(5);
    expect(studyQueue(cards, reviews, 20, now).fresh).toHaveLength(0);
  });
  it('XP: 2 par kartīti, ne vairāk kā 40 dienā', () => {
    expect(XP_PER_CARD).toBe(2);
    expect(FLASHCARD_XP_PER_DAY).toBe(40);
    expect(NEW_CARDS_PER_DAY).toBe(20);
  });
});
