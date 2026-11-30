import { describe, it, expect } from 'vitest';
import { gradeSimulator, pickParts } from '@/lib/simulator';

const t = (id: string, type: string, answer: string, points = 1) => ({ id, question: id, answer, type, points });
describe('simulator', () => {
  it('splits into 3 parts by CE exam part, max 10 each', () => {
    const tasks = Array.from({ length: 25 }, (_, i) => ({ id: `${i}`, topic: '', type: 'mc', question: '', options: [], points: 1, difficulty: 1, exam_part: (i % 3) + 1 }));
    const p = pickParts([...tasks, ...tasks.map(x => ({ ...x, id: x.id + 'b' }))]);
    expect(p.map(x => x.length)).toEqual([10, 10, 10]);
    expect(p[2]?.every(x => x.exam_part === 3)).toBe(true);
  });
  it('grades per part and lists mistakes', () => {
    const r = gradeSimulator([[{ taskId: 'a', answer: ' 2,5 ' }], [{ taskId: 'b', answer: 'x' }], [{ taskId: 'c', answer: '...', selfPoints: 9 }]], [t('a', 'short', '2.5'), t('b', 'mc', 'y'), t('c', 'open', '', 4)]);
    expect(r.partScores).toEqual([100, 0, 100]);
    expect(r.score).toBe(83);
    expect(r.mistakes.map(m => m.taskId)).toEqual(['b']);
  });
});
