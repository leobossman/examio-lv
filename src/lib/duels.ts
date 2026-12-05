export type DuelMistake = { taskId: string; question: string; answer: string; correct: string; partsCorrect?: number; partsTotal?: number };
export type DuelResult = { score: number; seconds: number; outcome: 'win' | 'loss' | 'draw'; xpEarned: number; mistakes: DuelMistake[]; opponentName: string; opponentKind: 'shadow' | 'bot'; opponentScore: number; opponentSeconds: number };
export const DUEL_SECONDS = 300;
export function pickRandom<T>(a: T[], n: number): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j]!, r[i]!]; } return r.slice(0, n); }
/** Bot: 2–4 correct of 5, 60–180 s. */
export const botOpponent = (rand = Math.random) => ({ score: 2 + Math.floor(rand() * 3), seconds: 60 + Math.floor(rand() * 121) });
