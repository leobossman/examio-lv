import type { Attempt } from './learning';
import { rigaDay } from './riga-day';
import { rigaHour, type TaskRef } from './persona';

export type BadgeSource = 'attempts' | 'cards' | 'duels' | 'simulator' | 'essays';
export type BadgeStats = {
  attempts: number; solved: number; bestRun: number; night: number; morning: number; dayStreak: number; comeback: boolean; fixed: number;
  subjects: number; fast: number; bestDay: number; subjectComplete: boolean;
  duels: number; duelWins: number; simulators: number; perfectSimulator: boolean; cardReviews: number; essays: number;
};
export const EMPTY_STATS: BadgeStats = { attempts: 0, solved: 0, bestRun: 0, night: 0, morning: 0, dayStreak: 0, comeback: false, fixed: 0, subjects: 0, fast: 0, bestDay: 0, subjectComplete: false,
  duels: 0, duelWins: 0, simulators: 0, perfectSimulator: false, cardReviews: 0, essays: 0 };
export type Badge = { code: string; name: string; emoji: string; /** what earns it; shown on locked badges and in the toast */ hint: string; source: BadgeSource; earned: (s: BadgeStats) => boolean };

/** Every badge and its rule. Codes are stored in user_achievements, so never rename one. */
export const BADGES: Badge[] = [
  { code: 'first_step', name: 'Pirmais solis', emoji: '🌱', hint: 'Pirmais atbildētais uzdevums', source: 'attempts', earned: s => s.attempts >= 1 },
  { code: 'tasks_25', name: '25 uzdevumi', emoji: '🌿', hint: '25 pareizi atrisināti uzdevumi', source: 'attempts', earned: s => s.solved >= 25 },
  { code: 'tasks_100', name: '100 uzdevumi', emoji: '🌳', hint: '100 pareizi atrisināti uzdevumi', source: 'attempts', earned: s => s.solved >= 100 },
  { code: 'run_10', name: '10 pēc kārtas', emoji: '🎯', hint: '10 pareizas atbildes pēc kārtas', source: 'attempts', earned: s => s.bestRun >= 10 },
  { code: 'night_owl', name: 'Nakts pūce', emoji: '🦉', hint: '10 uzdevumi pēc 23:00', source: 'attempts', earned: s => s.night >= 10 },
  { code: 'early_lark', name: 'Rīta cīrulis', emoji: '🐦', hint: '10 uzdevumi pirms 8:00', source: 'attempts', earned: s => s.morning >= 10 },
  { code: 'streak_7', name: '7 dienu sērija', emoji: '🔥', hint: 'Mācies 7 dienas pēc kārtas', source: 'attempts', earned: s => s.dayStreak >= 7 },
  { code: 'streak_30', name: '30 dienu sērija', emoji: '☄️', hint: 'Mācies 30 dienas pēc kārtas', source: 'attempts', earned: s => s.dayStreak >= 30 },
  { code: 'streak_100', name: '100 dienu sērija', emoji: '🌋', hint: 'Mācies 100 dienas pēc kārtas', source: 'attempts', earned: s => s.dayStreak >= 100 },
  { code: 'comeback', name: 'Atgriešanās', emoji: '🪃', hint: 'Atgriezies pēc 7 dienu pauzes', source: 'attempts', earned: s => s.comeback },
  { code: 'beaver', name: 'Bebrs', emoji: '🦫', hint: '20 izlabotas kļūdas', source: 'attempts', earned: s => s.fixed >= 20 },
  { code: 'subject_complete', name: 'Visas tēmas', emoji: '🏔️', hint: 'Visas tēmas vienā priekšmetā atrisinātas', source: 'attempts', earned: s => s.subjectComplete },
  { code: 'all_rounder', name: 'Daudzpusīgais', emoji: '🌈', hint: 'Atrisināti uzdevumi 3 priekšmetos', source: 'attempts', earned: s => s.subjects >= 3 },
  { code: 'quick_hand', name: 'Zibens', emoji: '⚡', hint: '10 pareizas atbildes ātrāk par 15 sekundēm', source: 'attempts', earned: s => s.fast >= 10 },
  { code: 'marathon', name: 'Maratonists', emoji: '🏃', hint: '30 uzdevumi vienā dienā', source: 'attempts', earned: s => s.bestDay >= 30 },
  { code: 'first_simulator', name: 'Ģenerālmēģinājums', emoji: '📝', hint: 'Pabeigts pirmais simulators', source: 'simulator', earned: s => s.simulators >= 1 },
  { code: 'perfect_simulator', name: 'Nevainojams tests', emoji: '💯', hint: '100 % rezultāts simulatorā', source: 'simulator', earned: s => s.perfectSimulator },
  { code: 'first_duel', name: 'Pirmais duelis', emoji: '⚔️', hint: 'Pabeigts pirmais duelis', source: 'duels', earned: s => s.duels >= 1 },
  { code: 'duel_king', name: 'Dueļu karalis', emoji: '👑', hint: '10 uzvaras dueļos', source: 'duels', earned: s => s.duelWins >= 10 },
  { code: 'card_master', name: 'Kartīšu meistars', emoji: '🃏', hint: '200 atkārtotas kartītes', source: 'cards', earned: s => s.cardReviews >= 200 },
  { code: 'essayist', name: 'Esejists', emoji: '✍️', hint: '5 novērtēti rakstu darbi', source: 'essays', earned: s => s.essays >= 5 },
];
export const badgeByCode = (code: string) => BADGES.find(b => b.code === code);

const DAY = 86400000;
const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY);

/** Badge numbers that come from saved attempts. `tasks` are the student's eligible tasks; `profileStreak` is the stored day streak. */
export function attemptStats(attempts: Attempt[], tasks: TaskRef[], profileStreak = 0): Pick<BadgeStats, 'attempts' | 'solved' | 'bestRun' | 'night' | 'morning' | 'dayStreak' | 'comeback' | 'fixed' | 'subjects' | 'fast' | 'bestDay' | 'subjectComplete'> {
  const rows = [...attempts].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const byId = new Map(tasks.map(t => [t.id, t]));
  const solved = new Set<string>(), wrong = new Set<string>(), fixed = new Set<string>();
  const perDay = new Map<number, number>();
  let run = 0, bestRun = 0, night = 0, morning = 0, fast = 0;
  for (const a of rows) {
    run = a.correct ? run + 1 : 0; bestRun = Math.max(bestRun, run);
    if (a.correct) { solved.add(a.task_id); if (wrong.has(a.task_id)) fixed.add(a.task_id); if (a.time_spent_sec > 0 && a.time_spent_sec < 15) fast += 1; } else wrong.add(a.task_id);
    const hour = rigaHour(a.created_at);
    if (hour >= 23 || hour < 4) night += 1;
    if (hour >= 4 && hour < 8) morning += 1;
    const day = dayNumber(rigaDay(a.created_at)); perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const days = [...perDay.keys()].sort((a, b) => a - b);
  let streak = 0, longest = 0, comeback = false;
  days.forEach((d, i) => {
    const gap = i ? d - (days[i - 1] ?? d) : 0;
    streak = gap === 1 ? streak + 1 : 1; longest = Math.max(longest, streak);
    if (gap > 7) comeback = true;
  });
  const subjects = new Map<string, { total: number; done: number }>();
  for (const t of tasks) { const s = subjects.get(t.subject) ?? { total: 0, done: 0 }; s.total += 1; if (solved.has(t.id)) s.done += 1; subjects.set(t.subject, s); }
  return { attempts: rows.length, solved: solved.size, bestRun, night, morning, dayStreak: Math.max(longest, profileStreak), comeback, fixed: fixed.size, fast,
    bestDay: Math.max(0, ...perDay.values()),
    subjects: new Set([...solved].map(id => byId.get(id)?.subject).filter(Boolean)).size,
    // a subject needs at least 5 tasks, so one lone task does not count as "all topics"
    subjectComplete: [...subjects.values()].some(s => s.total >= 5 && s.done === s.total) };
}

/** Codes of the badges these numbers earn, limited to the given sources. */
export const earnedCodes = (stats: BadgeStats, sources: readonly BadgeSource[]) => BADGES.filter(b => sources.includes(b.source) && b.earned(stats)).map(b => b.code);
