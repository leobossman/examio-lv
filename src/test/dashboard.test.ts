import { describe, expect, it } from "vitest";
import {
  ceRoad,
  continueTarget,
  dailyMission,
  greeting,
  plural,
  weekSquares,
} from "@/lib/dashboard";
import { markShortSeen, shortsSeenToday } from "@/lib/shorts";
import type { Attempt, LearningTask } from "@/lib/learning";

const mk = (id: string, topic: string, subject = "Matemātika"): LearningTask => ({
  id,
  subject,
  grades: [],
  topic,
  type: "short",
  question: "",
  options: [],
  answer: "",
  explanation: "",
  steps: [],
  points: 1,
  difficulty: 1,
});
const at = (task_id: string, correct: boolean, created_at: string, sec = 60): Attempt => ({
  task_id,
  correct,
  points_earned: correct ? 1 : 0,
  time_spent_sec: sec,
  created_at,
});

describe("Sākums", () => {
  it("Latvian plural keeps 11 plural and 21 singular", () => {
    expect([1, 2, 11, 21].map((n) => plural(n, "kļūdu", "kļūdas"))).toEqual([
      "kļūdu",
      "kļūdas",
      "kļūdas",
      "kļūdu",
    ]);
  });

  it("greets by Riga time of day and praises a finished goal", () => {
    expect(greeting(new Date("2026-12-07T06:00:00Z"), 40, 0, "").hello).toBe("Labrīt"); // 08:00 Riga
    expect(greeting(new Date("2026-12-07T17:30:00Z"), 40, 10, "").line).toContain("30 min"); // 19:30 Riga
    expect(greeting(new Date("2026-12-07T12:00:00Z"), 40, 45, "").line).toContain("izpildīts");
  });

  it("continues the topic of the latest attempt while it has unsolved tasks", () => {
    const tasks = [
      mk("a1", "Logaritmi"),
      mk("a2", "Logaritmi"),
      mk("a3", "Logaritmi"),
      mk("b1", "Funkcijas"),
    ];
    const t = continueTarget(tasks, [
      at("b1", true, "2026-12-01T10:00:00Z"),
      at("a1", true, "2026-12-02T10:00:00Z"),
    ]);
    expect(t).toMatchObject({ topic: "Logaritmi", done: 1, total: 3, resumed: true });
  });

  it("falls back to the study plan when the last topic is finished", () => {
    const tasks = [mk("a1", "Logaritmi"), mk("b1", "Funkcijas")];
    const t = continueTarget(tasks, [at("a1", true, "2026-12-02T10:00:00Z")]);
    expect(t).toMatchObject({ topic: "Funkcijas", resumed: false });
  });

  it("mission ticks off work done today instead of dropping it", () => {
    const now = new Date("2026-12-07T12:00:00Z");
    const tasks = Array.from({ length: 12 }, (_, i) => mk(`t${i}`, "A"));
    const attempts = Array.from({ length: 10 }, (_, i) =>
      at(`t${i}`, true, "2026-12-07T09:00:00Z", 300),
    );
    const items = dailyMission({ tasks, attempts, dailyMin: 40, cards: null, shortsToday: 1, now });
    expect(items.find((i) => i.key === "tasks")).toMatchObject({ done: true, meta: "10/10" });
    expect(items.find((i) => i.key === "short")?.done).toBe(true);
    expect(items.find((i) => i.key === "minutes")?.done).toBe(true);
    expect(items.some((i) => i.key === "review" || i.key === "cards")).toBe(false);
  });

  it("mission counts due mistakes and ones reviewed today", () => {
    const now = new Date("2026-12-07T12:00:00Z");
    const tasks = [mk("w1", "A"), mk("w2", "A")];
    const attempts = [
      at("w1", false, "2026-12-05T10:00:00Z"),
      at("w2", false, "2026-12-05T10:00:00Z"),
      at("w2", true, "2026-12-07T09:00:00Z"),
    ];
    const review = dailyMission({
      tasks,
      attempts,
      dailyMin: 20,
      cards: null,
      shortsToday: 0,
      now,
    }).find((i) => i.key === "review");
    expect(review).toMatchObject({ label: "Atkārto 2 kļūdas", meta: "1/2", done: false });
  });

  it("week squares run Monday to Sunday in Riga time", () => {
    const w = weekSquares(
      [at("x", true, "2026-12-07T08:00:00Z")],
      new Date("2026-12-08T12:00:00Z"),
    ); // Tuesday
    expect(w.map((d) => d.active)).toEqual([true, false, false, false, false, false, false]);
    expect(w[1]).toMatchObject({ today: true, future: false });
    expect(w[2]?.future).toBe(true);
  });

  it("road to CE places today between 1 September and the exam", () => {
    const road = ceRoad(
      new Date("2027-05-24T09:00:00+03:00"),
      null,
      new Date("2026-12-06T12:00:00Z"),
    );
    expect(road.here).toBeGreaterThan(0.3);
    expect(road.here).toBeLessThan(0.4);
    expect(road.stops.at(-1)).toMatchObject({ key: "goal", at: 1, showLabel: true });
    expect(road.stops.find((s) => s.key === "sim")?.state).toBe("upcoming");
  });

  it("counts shorts seen today and restarts on a new day", () => {
    let st = markShortSeen({ liked: [], seen: [] }, "a", "2026-12-06");
    st = markShortSeen(st, "b", "2026-12-06");
    expect(shortsSeenToday(st, "2026-12-06")).toBe(2);
    expect(shortsSeenToday(st, "2026-12-07")).toBe(0);
    expect(markShortSeen(st, "a", "2026-12-07")).toMatchObject({ today: 1, seen: ["a", "b"] });
  });
});
