import { describe, it, expect } from 'vitest';
import { botOpponent, pickRandom } from '@/lib/duels';
describe('duels', () => {
  it('bot scores stay within 2–4 and 60–180 s', () => {
    expect(botOpponent(() => 0)).toEqual({ score: 2, seconds: 60 });
    expect(botOpponent(() => 0.999)).toEqual({ score: 4, seconds: 180 });
  });
  it('picks 5 distinct questions', () => {
    const p = pickRandom(Array.from({ length: 12 }, (_, i) => i), 5);
    expect(new Set(p).size).toBe(5);
  });
});
