import { describe, expect, it } from "vitest";
import type { Attempt, LearningTask } from "@/lib/learning";
import { computePersona, PERSONA_MIN_ATTEMPTS } from "@/lib/persona";
import { attemptStats, earnedCodes, EMPTY_STATS, BADGES } from "@/lib/achievements";
import { groupFor, LEAGUE_SIZE, nextTier, publicName, tierFor } from "@/lib/league";
import { predictScores } from "@/lib/prediction";
import { rescueTasks, streakAtRisk } from "@/lib/streak";
import { SHORTS, feedFor } from "@/lib/shorts";

const at = (iso: string, task: string, correct: boolean, sec = 40): Attempt => ({
  task_id: task,
  correct,
  points_earned: correct ? 1 : 0,
  time_spent_sec: sec,
  created_at: iso,
});
const tasks = Array.from({ length: 10 }, (_, i) => ({
  id: `t${i}`,
  subject: i < 6 ? "Matemātika" : "Fizika",
  topic: `tēma ${i % 5}`,
}));

describe("mācību personība", () => {
  it("needs the minimum number of attempts", () => {
    const p = computePersona(
      [at("2026-12-01T20:00:00Z", "t1", true)],
      tasks,
      new Date("2026-12-05T12:00:00Z"),
    );
    expect(p.ready).toBe(false);
    if (!p.ready) expect(p.needed).toBe(PERSONA_MIN_ATTEMPTS - 1);
  });
  it("finds a night owl from late-evening answers (Riga time)", () => {
    // 21:30 UTC = 23:30 in Riga (winter)
    const rows = Array.from({ length: 20 }, (_, i) =>
      at(
        `2026-12-0${1 + (i % 4)}T21:${String(10 + i).padStart(2, "0")}:00Z`,
        `t${i % 10}`,
        i % 3 !== 0,
      ),
    );
    const p = computePersona(rows, tasks, new Date("2026-12-05T12:00:00Z"));
    expect(p.ready).toBe(true);
    if (p.ready) expect([p.primary.key, ...p.secondary.map((s) => s.key)]).toContain("owl");
  });
});

describe("nozītes", () => {
  it("first step and a 10-answer run", () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      at(`2026-12-01T10:${String(i).padStart(2, "0")}:00Z`, `t${i}`, true),
    );
    const s = { ...EMPTY_STATS, ...attemptStats(rows, tasks) };
    const codes = earnedCodes(s, ["attempts"]);
    expect(codes).toContain("first_step");
    expect(codes).toContain("run_10");
    expect(codes).not.toContain("tasks_100");
  });
  it("badge codes are unique", () => {
    expect(new Set(BADGES.map((b) => b.code)).size).toBe(BADGES.length);
  });
});

describe("līgas", () => {
  it("tiers by total XP", () => {
    expect(tierFor(0).name).toBe("Bronza");
    expect(tierFor(499).name).toBe("Bronza");
    expect(tierFor(500).name).toBe("Sudrabs");
    expect(tierFor(25000).name).toBe("Dimants");
    expect(nextTier(1400)?.name).toBe("Zelts");
    expect(nextTier(20000)).toBeNull();
  });
  it("groups of at most 20, stable for the week, always containing me", () => {
    const members = Array.from({ length: 57 }, (_, i) => ({ id: `u${i}` }));
    const g1 = groupFor(members, "u7", "2026-11-30");
    expect(g1.length).toBeLessThanOrEqual(LEAGUE_SIZE);
    expect(g1.some((m) => m.id === "u7")).toBe(true);
    expect(groupFor(members, "u7", "2026-11-30").map((m) => m.id)).toEqual(g1.map((m) => m.id));
  });
  it("public names never show a full surname", () => {
    expect(publicName("Edmunds Garjaklis")).toBe("Edmunds G.");
    expect(publicName("")).toBe("Skolēns");
    expect(publicName(null)).toBe("Skolēns");
  });
});

describe("CE prognoze", () => {
  it("scales accuracy by topic coverage and skips subjects with few answers", () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      at(`2026-12-01T10:${String(i).padStart(2, "0")}:00Z`, "t0", true),
    );
    const [p] = predictScores(rows, tasks);
    expect(p?.subject).toBe("Matemātika");
    // 100 % accuracy, 1 of 5 topics → 100 × (0.4 + 0.6 × 0.2) = 52
    expect(p?.score).toBe(52);
    expect(predictScores(rows.slice(0, 3), tasks)).toEqual([]);
  });
});

describe("sērijas glābšana", () => {
  it("is at risk only with a streak and no answer today", () => {
    const now = new Date("2026-12-05T18:00:00Z");
    expect(streakAtRisk(3, [at("2026-12-04T10:00:00Z", "t1", true)], now)).toBe(true);
    expect(streakAtRisk(3, [at("2026-12-05T10:00:00Z", "t1", true)], now)).toBe(false);
    expect(streakAtRisk(0, [], now)).toBe(false);
  });
  it("picks up to five quick tasks", () => {
    const full = Array.from({ length: 12 }, (_, i) => ({
      id: `q${i}`,
      subject: "Matemātika",
      grades: [],
      topic: `tēma ${i % 4}`,
      type: i % 3 ? "mc" : "open",
      question: "?",
      options: [],
      answer: "",
      explanation: "",
      steps: [],
      points: 1,
      difficulty: 1,
      exam_part: 1,
    })) as LearningTask[];
    const picked = rescueTasks(full, []);
    expect(picked.length).toBe(5);
    expect(picked.every((t) => t.type !== "open")).toBe(true);
  });
});

describe("īsie", () => {
  it("content is valid", () => {
    expect(new Set(SHORTS.map((s) => s.id)).size).toBe(SHORTS.length);
    for (const s of SHORTS) {
      expect(s.slides.length).toBeGreaterThanOrEqual(3);
      expect(s.quiz.options).toContain(s.quiz.answer);
    }
  });
  it("feed uses only the student's subjects and mixes them", () => {
    const feed = feedFor(["Fizika", "Ķīmija"], "2026-12-05");
    expect(feed.every((s) => ["Fizika", "Ķīmija"].includes(s.subject))).toBe(true);
    expect(feed[0]?.subject).not.toBe(feed[1]?.subject);
  });
});

import { codeRange, friendCode, isFriendCode, isTeamCode } from "@/lib/social";
describe("draugi", () => {
  it("friend code is the uuid prefix and maps back to a key range", () => {
    const id = "3f9a12bc-1111-4222-8333-444455556666";
    expect(friendCode(id)).toBe("3F9A12BC");
    expect(isFriendCode("3F9A12BC")).toBe(true);
    expect(isFriendCode("3F9A12BG")).toBe(false);
    const r = codeRange("3F9A12BC");
    expect(id >= r.from && id <= r.to).toBe(true);
    expect(isTeamCode("AB12CD")).toBe(true);
  });
});
