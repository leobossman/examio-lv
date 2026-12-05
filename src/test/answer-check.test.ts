import { describe, it, expect } from 'vitest';
import { checkAnswer, earnedPoints, isComplete, readableAnswer, validateTask, TYPE_EXAMPLES, TASK_TYPES } from '@/lib/answer-check';
import { gradeSimulator } from '@/lib/simulator';

const ok = (partsCorrect: number, partsTotal: number) => ({ correct: partsCorrect === partsTotal, partsCorrect, partsTotal });

describe('checkAnswer', () => {
  it('mc and short: normalized match, all-or-nothing', () => {
    expect(checkAnswer({ type: 'mc', answer: 'Rīga', options: ['Rīga', 'Cēsis'] }, ' rīga ')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: '−1 000,5' }, '-1000.5')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: '2' }, '')).toEqual(ok(0, 1));
  });
  it('short: any alternative separated by "/" is correct', () => {
    expect(checkAnswer({ type: 'short', answer: 'tesla/T' }, 'T')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: 'tesla/T' }, ' Tesla ')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: '+7/7' }, '7')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: '+7/7' }, '+7')).toEqual(ok(1, 1));
    expect(checkAnswer({ type: 'short', answer: 'tesla/T' }, 'volts')).toEqual(ok(0, 1));
    expect(checkAnswer({ type: 'short', answer: 'tesla/T' }, '')).toEqual(ok(0, 1));
    expect(readableAnswer({ type: 'short' }, 'tesla/T')).toBe('tesla / T');
    expect(readableAnswer({ type: 'short' }, '7')).toBe('7');
  });
  it('open is never auto-correct', () => expect(checkAnswer({ type: 'open', answer: 'x' }, 'x').correct).toBe(false));
  it('multi: same set in any order, nothing extra or missing', () => {
    const t = { type: 'multi', answer: '2|3', options: ['2', '3', '4', '9'] };
    expect(checkAnswer(t, '3|2')).toEqual(ok(1, 1));
    expect(checkAnswer(t, '2')).toEqual(ok(0, 1));
    expect(checkAnswer(t, '2|3|4')).toEqual(ok(0, 1));
    expect(earnedPoints({ type: 'multi', points: 4 }, checkAnswer(t, '2'))).toBe(0);
  });
  it('tf: one part per statement, partial points', () => {
    const t = { type: 'tf', answer: 'P|A|P', points: 3 };
    expect(checkAnswer(t, 'P|A|P')).toEqual(ok(3, 3));
    expect(checkAnswer(t, 'p|P|')).toEqual(ok(1, 3));
    expect(earnedPoints(t, checkAnswer(t, 'P|A|A'))).toBe(2);
  });
  it('match: pairs by left number and right letter', () => {
    const t = { type: 'match', answer: '1-B|2-A|3-C', points: 2 };
    expect(checkAnswer(t, '3-C|1-B|2-A')).toEqual(ok(3, 3));
    expect(checkAnswer(t, '1-B|2-C|3-')).toEqual(ok(1, 3));
    expect(earnedPoints(t, checkAnswer(t, '1-B|2-C|3-'))).toBe(1);
  });
  it('order: counts items in the correct position', () => {
    const t = { type: 'order', answer: '1918|1940|1991|2004', points: 4 };
    expect(checkAnswer(t, '1918|1940|1991|2004')).toEqual(ok(4, 4));
    expect(checkAnswer(t, '1918|1991|1940|2004')).toEqual(ok(2, 4));
    expect(earnedPoints(t, checkAnswer(t, '1918|1991|1940|2004'))).toBe(2);
  });
  it('cloze: a blank accepts any of its "/" alternatives', () => {
    const t = { type: 'cloze', answer: 'kas/kurš|ir', points: 2 };
    expect(checkAnswer(t, 'Kurš|ir')).toEqual(ok(2, 2));
    expect(checkAnswer(t, 'kas|bija')).toEqual(ok(1, 2));
    expect(earnedPoints(t, checkAnswer(t, 'kas|bija'))).toBe(1);
  });
  it('numeric: within tolerance, "," or "." decimal, unit ignored', () => {
    const t = { type: 'numeric', answer: '12,5', options: { tolerance: 0.1, unit: 'cm' }, points: 2 };
    expect(checkAnswer(t, '12.6').correct).toBe(true);
    expect(checkAnswer(t, '12,4 cm').correct).toBe(true);
    expect(checkAnswer(t, '12.61').correct).toBe(false);
    expect(checkAnswer(t, 'divpadsmit').correct).toBe(false);
    expect(checkAnswer({ type: 'numeric', answer: '-3', options: { tolerance: 0, unit: '' } }, '−3').correct).toBe(true);
    expect(earnedPoints(t, checkAnswer(t, '12.61'))).toBe(0);
  });
  it('categorize: category index per item, partial points', () => {
    const t = { type: 'categorize', answer: '0|1|0|2', points: 2 };
    expect(checkAnswer(t, '0|1|0|2')).toEqual(ok(4, 4));
    expect(checkAnswer(t, '0|0|0|1')).toEqual(ok(2, 4));
    expect(earnedPoints(t, checkAnswer(t, '0|0|0|1'))).toBe(1);
  });
  it('error: the 1-based number of the wrong line, all-or-nothing', () => {
    const t = { type: 'error', answer: '2', options: ['a', 'b', 'c'], points: 2 };
    expect(checkAnswer(t, '2')).toEqual(ok(1, 1));
    expect(checkAnswer(t, '3')).toEqual(ok(0, 1));
    expect(earnedPoints(t, checkAnswer(t, '3'))).toBe(0);
  });
});

describe('task contract helpers', () => {
  it('shows answers as readable text, not raw codes', () => {
    expect(readableAnswer({ type: 'match', options: { left: ['H2O', 'NaCl'], right: ['sāls', 'ūdens'] } }, '1-B|2-A')).toBe('H2O → ūdens; NaCl → sāls');
    expect(readableAnswer({ type: 'categorize', options: { categories: ['Metāli', 'Nemetāli'], items: ['Fe', 'O'] } }, '0|1')).toBe('Fe → Metāli; O → Nemetāli');
    expect(readableAnswer({ type: 'tf' }, 'P|A')).toBe('1. Patiess; 2. Aplams');
    expect(readableAnswer({ type: 'error', options: ['2x = 6', 'x = 4'] }, '2')).toBe('2. rinda: x = 4');
  });
  it('knows when every part is filled in', () => {
    expect(isComplete({ type: 'tf', options: ['a', 'b'] }, 'P|')).toBe(false);
    expect(isComplete({ type: 'tf', options: ['a', 'b'] }, 'P|A')).toBe(true);
    expect(isComplete({ type: 'cloze', question: 'x [1] y [2]' }, 'a|')).toBe(false);
    expect(isComplete({ type: 'match', options: { left: ['a', 'b'], right: ['c', 'd'] } }, '1-A|2-')).toBe(false);
  });
  it('accepts a contract-shaped task of each type and rejects a broken one', () => {
    const question = (type: string) => (type === 'cloze' ? 'Tas, [1] nāk, [2] gaidīts.' : 'Jautājums');
    for (const type of TASK_TYPES) {
      const sample = TYPE_EXAMPLES[type];
      const options = JSON.parse(type === 'cloze' ? '[]' : sample.options) as unknown;
      expect(validateTask({ type, question: question(type), options, answer: sample.answer }), type).toBeNull();
    }
    expect(validateTask({ type: 'match', question: 'q', options: { left: ['a', 'b'], right: ['c', 'd'] }, answer: '1-C|2-A' })).not.toBeNull();
    expect(validateTask({ type: 'order', question: 'q', options: ['a', 'b'], answer: 'b|a' })).not.toBeNull();
  });
});

describe('simulator uses the shared checker', () => {
  it('gives partial points for multi-part types and readable mistakes', () => {
    const tasks = [{ id: 'a', question: 'q', type: 'tf', answer: 'P|A', points: 2, options: ['x', 'y'] }, { id: 'b', question: 'q', type: 'numeric', answer: '5', points: 2, options: { tolerance: 0.5, unit: 'm' } }];
    const r = gradeSimulator([[{ taskId: 'a', answer: 'P|P' }, { taskId: 'b', answer: '5,4' }]], tasks);
    expect(r.score).toBe(75);
    expect(r.mistakes).toEqual([{ taskId: 'a', question: 'q', answer: '1. Patiess; 2. Patiess', correct: '1. Patiess; 2. Aplams', partsCorrect: 1, partsTotal: 2 }]);
  });
});
