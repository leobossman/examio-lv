/** Pure building blocks of the Sākums dashboard: greeting, "continue" target, today's mission, week squares and the road to CE. */
import type { Attempt, LearningTask } from "./learning";
import { dailyTasks, reviewState } from "./plan";
import { rigaDay } from "./riga-day";
import { examDate, examDateIsEstimate, nextExamYears } from "./exam-catalog";

const DAY = 86_400_000;

/** Latvian count agreement: 1, 21, 31… take the singular, 11 does not. */
export const plural = (n: number, one: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : many;

const rigaHour = (now: Date) =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Europe/Riga",
    }).format(now),
  );

/** Minutes spent on tasks today (Riga day). */
export const minutesToday = (attempts: Attempt[], now = new Date()) => {
  const today = rigaDay(now);
  return Math.round(
    attempts
      .filter((a) => rigaDay(a.created_at) === today)
      .reduce((s, a) => s + a.time_spent_sec, 0) / 60,
  );
};

/** Greeting and a short nudge that depend on the time of day and on how much of today's goal is left. */
export function greeting(now: Date, dailyMin: number, doneMin: number, goalLabel: string) {
  const h = rigaHour(now);
  const left = Math.max(0, dailyMin - doneMin);
  const part =
    h >= 5 && h < 11
      ? "morning"
      : h >= 11 && h < 17
        ? "day"
        : h >= 17 && h < 23
          ? "evening"
          : "night";
  const hello = { morning: "Labrīt", day: "Labdien", evening: "Labvakar", night: "Sveiks" }[part];
  const goal = goalLabel ? ` Mērķis: ${goalLabel}.` : "";
  const line = !left
    ? "Šodienas mērķis izpildīts. Lieliski!"
    : part === "morning"
      ? `Ātrs starts? Šodien vēl ${left} min līdz dienas mērķim.${goal}`
      : part === "day"
        ? `Šodien vēl ${left} min, lai tuvotos mērķim.${goal}`
        : part === "evening"
          ? `Vēl viena tēma pirms miega? Līdz dienas mērķim vēl ${left} min.`
          : "Vēls laiks. Varbūt viens Īsais un tad gulēt?";
  return { hello, line };
}

export type ContinueTarget = {
  subject: string;
  topic: string;
  done: number;
  total: number;
  resumed: boolean;
};

/** Where to pick up: the topic of the latest attempt while it still has unsolved tasks, otherwise the study plan's next topic. */
export function continueTarget(
  tasks: LearningTask[],
  attempts: Attempt[],
  now = new Date(),
): ContinueTarget | null {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const solved = new Set(attempts.filter((a) => a.correct).map((a) => a.task_id));
  const stats = (subject: string, topic: string) => {
    const list = tasks.filter((t) => t.subject === subject && t.topic === topic);
    return { done: list.filter((t) => solved.has(t.id)).length, total: list.length };
  };
  const last = [...attempts]
    .sort((x, y) => y.created_at.localeCompare(x.created_at))
    .map((a) => byId.get(a.task_id))
    .find(Boolean);
  if (last) {
    const s = stats(last.subject, last.topic);
    if (s.done < s.total) return { subject: last.subject, topic: last.topic, ...s, resumed: true };
  }
  const next = dailyTasks(tasks, attempts, now)[0];
  return next
    ? {
        subject: next.subject,
        topic: next.topic,
        ...stats(next.subject, next.topic),
        resumed: false,
      }
    : null;
}

export type MissionKey = "tasks" | "review" | "cards" | "short" | "minutes";
export type MissionItem = { key: MissionKey; label: string; meta: string; done: boolean };

/**
 * Today's mission. Each item is defined by what was done today plus what is still open, so finishing work
 * ticks items off instead of making them disappear. Items with nothing to do (no mistakes, no cards) are left out.
 */
export function dailyMission(p: {
  tasks: LearningTask[];
  attempts: Attempt[];
  dailyMin: number;
  /** cards reviewed today and cards still in today's queue; null while unknown */
  cards: { doneToday: number; open: number } | null;
  shortsToday: number;
  now?: Date;
}): MissionItem[] {
  const now = p.now ?? new Date();
  const today = rigaDay(now);
  const todayRows = p.attempts.filter((a) => rigaDay(a.created_at) === today);
  const earlier = p.attempts.filter((a) => rigaDay(a.created_at) < today);
  const triedToday = new Set(todayRows.map((a) => a.task_id));
  const triedBefore = new Set(earlier.map((a) => a.task_id));
  const items: MissionItem[] = [];

  const taskGoal = Math.min(10, triedToday.size + dailyTasks(p.tasks, p.attempts, now).length);
  if (taskGoal > 0) {
    const n = Math.min(triedToday.size, taskGoal);
    items.push({
      key: "tasks",
      label: `Atrisini ${taskGoal} ${plural(taskGoal, "uzdevumu", "uzdevumus")} no plāna`,
      meta: `${n}/${taskGoal}`,
      done: n >= taskGoal,
    });
  }

  const taskIds = new Set(p.tasks.map((t) => t.id));
  const reviewedToday = [...triedToday].filter(
    (id) => triedBefore.has(id) && !earlier.some((a) => a.task_id === id && a.correct),
  ).length;
  const dueNow = [...triedBefore].filter(
    (id) => taskIds.has(id) && reviewState(id, p.attempts, now) === "due",
  ).length;
  const reviewGoal = reviewedToday + dueNow;
  if (reviewGoal > 0)
    items.push({
      key: "review",
      label: `Atkārto ${reviewGoal} ${plural(reviewGoal, "kļūdu", "kļūdas")}`,
      meta: `${reviewedToday}/${reviewGoal}`,
      done: dueNow === 0,
    });

  if (p.cards) {
    const goal = Math.min(10, p.cards.doneToday + p.cards.open);
    if (goal > 0) {
      const n = Math.min(p.cards.doneToday, goal);
      items.push({
        key: "cards",
        label: `Atkārto ${goal} ${plural(goal, "kartīti", "kartītes")}`,
        meta: `${n}/${goal}`,
        done: n >= goal,
      });
    }
  }

  items.push({
    key: "short",
    label: "Noskaties vienu Īso",
    meta: "1 min",
    done: p.shortsToday > 0,
  });

  const mins = minutesToday(p.attempts, now);
  items.push({
    key: "minutes",
    label: `Mācies ${p.dailyMin} minūtes`,
    meta: `${Math.min(mins, p.dailyMin)}/${p.dailyMin} min`,
    done: mins >= p.dailyMin,
  });
  return items;
}

/** Monday-to-Sunday squares for the current Riga week: which days had at least one answered task. */
export function weekSquares(attempts: Attempt[], now = new Date()) {
  const weekday = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(
    new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Riga" }).format(now),
  );
  const active = new Set(attempts.map((a) => rigaDay(a.created_at)));
  return ["P", "O", "T", "C", "Pk", "S", "Sv"].map((label, i) => {
    const day = rigaDay(new Date(now.getTime() + (i - weekday) * DAY));
    return { label, active: active.has(day), today: i === weekday, future: i > weekday };
  });
}

/** All chosen exams with a centralized date, nearest first. */
export function examDates(
  exams: { subject: string; level?: string; year?: number }[],
  now = new Date(),
) {
  const fallbackYear = exams.find((e) => e.year)?.year ?? nextExamYears(now)[0]!;
  return exams
    .flatMap((e) => {
      const year = e.year ?? fallbackYear;
      const date = examDate(e.subject, year, e.level);
      return date && date.getTime() > now.getTime()
        ? [{ subject: e.subject, date, estimate: examDateIsEstimate(year) }]
        : [];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

export type RoadStop = {
  key: string;
  label: string;
  at: number;
  state: "passed" | "upcoming" | "goal";
  showLabel: boolean;
};

const shortDate = (d: Date) =>
  d.toLocaleDateString("lv-LV", { day: "numeric", month: "short", timeZone: "Europe/Riga" });

/**
 * The school year as a road from 1 September to the exam: where the student is today, the last (or a suggested)
 * simulator and the final revision weeks. Positions are 0…1 along the road.
 */
export function ceRoad(
  exam: Date,
  lastSim: { createdAt: string; score: number } | null,
  now = new Date(),
) {
  const examYear = Number(
    new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: "Europe/Riga" }).format(exam),
  );
  const start = Math.min(
    new Date(`${examYear - 1}-09-01T00:00:00+03:00`).getTime(),
    now.getTime() - DAY,
  );
  const end = exam.getTime();
  const pos = (t: number) => Math.min(1, Math.max(0, (t - start) / (end - start)));
  const here = pos(now.getTime());
  const stops: Omit<RoadStop, "showLabel">[] = [
    { key: "start", label: shortDate(new Date(start)), at: 0, state: "passed" },
  ];

  const simAt = lastSim ? Date.parse(lastSim.createdAt) : NaN;
  const suggested = end - 120 * DAY;
  if (lastSim && simAt >= start)
    stops.push({
      key: "sim",
      label: `Simulators · ${lastSim.score}%`,
      at: pos(simAt),
      state: "passed",
    });
  else if (suggested > now.getTime())
    stops.push({
      key: "sim",
      label: `Simulators · ${shortDate(new Date(suggested))}`,
      at: pos(suggested),
      state: "upcoming",
    });
  else
    stops.push({
      key: "sim",
      label: "Simulators · tagad",
      at: Math.min(0.92, here + 0.06),
      state: "upcoming",
    });

  const revision = end - 45 * DAY;
  stops.push({
    key: "revision",
    label: `Atkārtošana · ${new Date(revision).toLocaleDateString("lv-LV", { month: "long", timeZone: "Europe/Riga" })}`,
    at: pos(revision),
    state: revision <= now.getTime() ? "passed" : "upcoming",
  });
  stops.push({ key: "goal", label: `CE · ${shortDate(exam)}`, at: 1, state: "goal" });

  // labels that would sit on top of "Tu esi šeit" or of an earlier label are hidden; the end points always keep theirs
  const gap = 0.14;
  const shown: number[] = [0, 1, here];
  const withLabels = stops
    .sort((a, b) => a.at - b.at)
    .map((s) => {
      const showLabel =
        s.key === "goal" ||
        (s.key === "start" ? here >= gap : shown.every((x) => Math.abs(x - s.at) >= gap));
      if (showLabel) shown.push(s.at);
      return { ...s, showLabel };
    });
  return { here, stops: withLabels };
}
