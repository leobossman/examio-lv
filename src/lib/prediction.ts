import type { Attempt } from "./learning";

export type Prediction = {
  subject: string;
  /** estimated CE result, % */
  score: number;
  /** accuracy over the last 40 answers in the subject, % */
  accuracy: number;
  /** share of the subject's topics practised at least once, % */
  coverage: number;
  attempts: number;
  confidence: "zema" | "vidēja" | "augsta";
  /** the topic that would add the most if practised next */
  focus: string | null;
};

const RECENT = 40;
export const PREDICTION_MIN_ATTEMPTS = 5;

/**
 * Rough "if the CE were today" estimate per subject. Accuracy on recent answers is scaled by how much
 * of the subject has been practised at all: unpractised topics are assumed to be mostly lost points.
 */
export function predictScores(
  attempts: Attempt[],
  tasks: { id: string; subject: string; topic: string }[],
): Prediction[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const topics = new Map<string, Set<string>>();
  for (const t of tasks) {
    const s = topics.get(t.subject) ?? new Set();
    s.add(t.topic);
    topics.set(t.subject, s);
  }
  const rows = new Map<string, { a: Attempt; topic: string }[]>();
  for (const a of [...attempts].sort(
    (x, y) => Date.parse(x.created_at) - Date.parse(y.created_at),
  )) {
    const t = byId.get(a.task_id);
    if (!t) continue;
    const list = rows.get(t.subject) ?? [];
    list.push({ a, topic: t.topic });
    rows.set(t.subject, list);
  }
  const out: Prediction[] = [];
  for (const [subject, list] of rows) {
    if (list.length < PREDICTION_MIN_ATTEMPTS) continue;
    const all = topics.get(subject) ?? new Set<string>();
    const recent = list.slice(-RECENT);
    const accuracy = recent.filter((r) => r.a.correct).length / recent.length;
    const practised = new Set(list.map((r) => r.topic));
    const coverage = all.size ? Math.min(1, practised.size / all.size) : 1;
    const score = Math.round(100 * accuracy * (0.4 + 0.6 * coverage));
    // weakest practised topic, or the first unpractised one
    const perTopic = new Map<string, { n: number; ok: number }>();
    for (const r of list.slice(-120)) {
      const s = perTopic.get(r.topic) ?? { n: 0, ok: 0 };
      s.n += 1;
      if (r.a.correct) s.ok += 1;
      perTopic.set(r.topic, s);
    }
    const weak = [...perTopic]
      .filter(([, s]) => s.n >= 3)
      .sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n)[0];
    const untouched = [...all].find((t) => !practised.has(t));
    const focus = weak && weak[1].ok / weak[1].n < 0.6 ? weak[0] : (untouched ?? weak?.[0] ?? null);
    out.push({
      subject,
      score,
      accuracy: Math.round(accuracy * 100),
      coverage: Math.round(coverage * 100),
      attempts: list.length,
      confidence:
        list.length >= 60 && coverage >= 0.6 ? "augsta" : list.length >= 20 ? "vidēja" : "zema",
      focus,
    });
  }
  return out.sort((a, b) => b.attempts - a.attempts);
}
