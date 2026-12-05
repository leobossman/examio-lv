import type { Attempt, LearningTask } from "./learning";
import { rigaDay } from "./riga-day";
import { rigaHour } from "./persona";

export const RESCUE_SECONDS = 180;
export const RESCUE_TASKS = 5;
const QUICK = new Set(["mc", "tf", "short", "numeric", "multi", "error"]);

export const studiedToday = (attempts: Attempt[], now: Date = new Date()) =>
  attempts.some((a) => rigaDay(a.created_at) === rigaDay(now));

/** Streak is in danger when there is one to lose and nothing was answered today (Riga day). */
export function streakAtRisk(streak: number, attempts: Attempt[], now: Date = new Date()) {
  return streak > 0 && !studiedToday(attempts, now);
}

/** Evening = the reminder window (from 18:00 Riga time). */
export const isEvening = (now: Date = new Date()) => rigaHour(now) >= 18;

/** Five quick, auto-graded tasks — unsolved first, varied topics. */
export function rescueTasks(
  tasks: LearningTask[],
  attempts: Attempt[],
  seed = rigaDay(),
): LearningTask[] {
  const solved = new Set(attempts.filter((a) => a.correct).map((a) => a.task_id));
  const quick = tasks.filter((t) => QUICK.has(t.type) && (t.exam_part ?? 1) === 1);
  const score = (t: LearningTask) => {
    let h = 0;
    for (const c of t.id + seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return (solved.has(t.id) ? 1e10 : 0) + h;
  };
  const picked: LearningTask[] = [],
    topics = new Set<string>();
  for (const t of [...quick].sort((a, b) => score(a) - score(b))) {
    if (picked.length >= RESCUE_TASKS) break;
    if (topics.has(t.topic) && picked.length < RESCUE_TASKS - 1) continue;
    picked.push(t);
    topics.add(t.topic);
  }
  return picked;
}

const NOTIFIED_KEY = "examio-streak-notified";

/** Shows one browser notification per day in the evening when the streak is at risk. */
export function maybeNotify(streak: number, attempts: Attempt[]) {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  )
    return;
  if (!streakAtRisk(streak, attempts) || !isEvening()) return;
  const today = rigaDay();
  try {
    if (localStorage.getItem(NOTIFIED_KEY) === today) return;
    localStorage.setItem(NOTIFIED_KEY, today);
  } catch {
    return;
  }
  const n = new Notification(`🔥 Tava ${streak} dienu sērija ir apdraudēta!`, {
    body: "Glāb to 3 minūtēs — 5 ātri uzdevumi.",
    icon: "/icon-192.png",
    tag: "examio-streak",
  });
  n.onclick = () => {
    window.focus();
    window.location.assign("/glab-seriju");
  };
}
