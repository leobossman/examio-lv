import { checkAnswer, earnedPoints, readableAnswer } from './answer-check';
export type SimTask = { id: string; topic: string; type: string; question: string; options: import("@/integrations/supabase/types").Json; points: number; difficulty: number; exam_part: number | null };
export type SimAnswer = { taskId: string; answer: string; selfPoints?: number | undefined };
export type GradeTask = { id: string; question: string; answer: string; type: string; points: number; options?: unknown };
/** answer and correct are readable text; partsCorrect/partsTotal say how much of a multi-part task was right. */
export type Mistake = { taskId: string; question: string; answer: string; correct: string; partsCorrect?: number; partsTotal?: number };

export { normAnswer, normalizeGradedAnswer } from './answer-check';

function shuffle<T>(a: T[]): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j]!, r[i]!]; } return r; }

/** CE parts are assigned independently of difficulty. */
export const pickParts = (tasks: SimTask[]): SimTask[][] => [1, 2, 3].map(d => shuffle(tasks.filter(t => t.exam_part === d)).slice(0, 10));

/** Auto-graded types go through checkAnswer (partial points included); open by self-assessment capped at task points. */
export function gradeSimulator(parts: SimAnswer[][], tasks: GradeTask[]) {
  const byId = new Map(tasks.map(t => [t.id, t]));
  const mistakes: Mistake[] = [];
  let earnedAll = 0, maxAll = 0;
  const partScores = parts.map(part => {
    let earned = 0, max = 0;
    for (const a of part) {
      const t = byId.get(a.taskId); if (!t) continue;
      max += t.points;
      const check = checkAnswer(t, a.answer);
      const got = t.type === 'open' ? Math.min(Math.max(a.selfPoints ?? 0, 0), t.points) : earnedPoints(t, check);
      earned += got;
      if (got < t.points || (t.type !== 'open' && !check.correct)) mistakes.push(t.type === 'open' ? { taskId: t.id, question: t.question, answer: a.answer, correct: t.answer }
        : { taskId: t.id, question: t.question, answer: readableAnswer(t, a.answer), correct: readableAnswer(t, t.answer), partsCorrect: check.partsCorrect, partsTotal: check.partsTotal });
    }
    earnedAll += earned; maxAll += max;
    return max ? Math.round(earned / max * 100) : 0;
  });
  return { score: maxAll ? Math.round(earnedAll / maxAll * 100) : 0, partScores, mistakes };
}
