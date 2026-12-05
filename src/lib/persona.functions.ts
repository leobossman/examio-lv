import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { eligibleTasks } from "./task-access";
import { computePersona, rigaWeek, type Persona } from "./persona";
import { attemptStats, BADGES, earnedCodes, EMPTY_STATS, type BadgeStats } from "./achievements";
import type { Attempt } from "./learning";
import { predictScores, type Prediction } from "./prediction";

type Ctx = Parameters<typeof eligibleTasks>[0];

async function ownAttempts(context: Ctx): Promise<Attempt[]> {
  const rows: Attempt[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await context.supabase
      .from("attempts")
      .select("task_id, correct, points_earned, time_spent_sec, created_at")
      .eq("user_id", context.userId)
      .order("created_at")
      .order("id")
      .range(offset, offset + 999);
    if (error) throw new Error("Neizdevās ielādēt mēģinājumus.");
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return rows;
}

/** Every number the badges need, from the student's own rows only. */
async function badgeStats(
  context: Ctx,
  attempts: Attempt[],
  tasks: { id: string; subject: string; topic: string }[],
  streak: number,
): Promise<BadgeStats> {
  const uid = context.userId;
  const [duels, sims, cards, essays] = await Promise.all([
    context.supabase.from("duels").select("outcome").eq("user_id", uid).eq("status", "finished"),
    context.supabase.from("simulator_sessions").select("score").eq("user_id", uid),
    context.supabase.from("flashcard_days").select("reviews").eq("user_id", uid),
    context.supabase
      .from("essay_submissions")
      .select("id, total")
      .eq("user_id", uid)
      .not("total", "is", null),
  ]);
  return {
    ...EMPTY_STATS,
    ...attemptStats(attempts, tasks, streak),
    duels: duels.data?.length ?? 0,
    duelWins: (duels.data ?? []).filter((d) => d.outcome === "win").length,
    simulators: sims.data?.length ?? 0,
    perfectSimulator: (sims.data ?? []).some((s) => s.score >= 100),
    cardReviews: (cards.data ?? []).reduce((s, d) => s + d.reviews, 0),
    essays: essays.data?.length ?? 0,
  };
}

/** Stores newly earned badges (service client, scoped to the caller) and returns all earned rows plus the new codes. */
async function syncBadges(context: Ctx, stats: BadgeStats) {
  const { data: have } = await context.supabase
    .from("user_achievements")
    .select("code, earned_at")
    .eq("user_id", context.userId);
  const owned = new Map((have ?? []).map((r) => [r.code, r.earned_at]));
  const fresh = earnedCodes(stats, ["attempts", "cards", "duels", "simulator", "essays"]).filter(
    (c) => !owned.has(c),
  );
  if (fresh.length) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin.from("user_achievements").upsert(
      fresh.map((code) => ({ user_id: context.userId, code, earned_at: now })),
      { onConflict: "user_id,code", ignoreDuplicates: true },
    );
    if (!error) fresh.forEach((c) => owned.set(c, now));
  }
  return { earned: Object.fromEntries(owned) as Record<string, string>, fresh };
}

export type PersonaPage = {
  name: string | null;
  persona: Persona;
  earned: Record<string, string>;
  fresh: string[];
  stats: BadgeStats;
  prediction: Prediction[];
};

export const getPersona = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PersonaPage> => {
    const [{ tasks, profile }, attempts] = await Promise.all([
      eligibleTasks(context),
      ownAttempts(context),
    ]);
    const refs = tasks.map((t) => ({ id: t.id, subject: t.subject, topic: t.topic }));
    const stats = await badgeStats(context, attempts, refs, profile.streak);
    const { earned, fresh } = await syncBadges(context, stats);
    return {
      name: profile.display_name,
      persona: computePersona(attempts, refs),
      earned,
      fresh,
      stats,
      prediction: predictScores(attempts, refs),
    };
  });

/** Light call after each answer: awards badges and returns only the new ones, for the toast. */
export const checkBadges = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ tasks, profile }, attempts] = await Promise.all([
      eligibleTasks(context),
      ownAttempts(context),
    ]);
    const stats = await badgeStats(
      context,
      attempts,
      tasks.map((t) => ({ id: t.id, subject: t.subject, topic: t.topic })),
      profile.streak,
    );
    const { fresh } = await syncBadges(context, stats);
    return BADGES.filter((b) => fresh.includes(b.code)).map((b) => ({
      code: b.code,
      name: b.name,
      emoji: b.emoji,
      hint: b.hint,
    }));
  });

/** Weekly AI summary: cached per user and Riga week; written from the computed numbers only. */
export const getPersonaSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const week = rigaWeek();
    const cached = await context.supabase
      .from("persona_summaries")
      .select("summary")
      .eq("user_id", context.userId)
      .eq("week", week)
      .maybeSingle();
    if (cached.data?.summary) return { summary: cached.data.summary };
    const [{ tasks }, attempts] = await Promise.all([eligibleTasks(context), ownAttempts(context)]);
    const persona = computePersona(
      attempts,
      tasks.map((t) => ({ id: t.id, subject: t.subject, topic: t.topic })),
    );
    if (!persona.ready) return { summary: null };
    const facts = [
      `Galvenā personība: ${persona.primary.name} (${persona.primary.stat})`,
      ...persona.secondary.map((t) => `Papildu iezīme: ${t.name} (${t.stat})`),
      persona.element ? `Stihija: ${persona.element.name} – ${persona.element.stat}` : "",
      `Kopā ${persona.count} uzdevumi, ${persona.accuracy} % pareizi`,
      persona.weekly ?? "",
    ]
      .filter(Boolean)
      .join("\n");
    const prompt = `Tu esi silts, enerģisks mācību treneris Latvijas vidusskolēnam, kas gatavojas centralizētajiem eksāmeniem.
Uzraksti 3–4 īsus teikumus latviešu valodā, uzrunājot skolēnu ar "tu". Apraksti viņa mācību stilu, izmantojot dabas tēlus no datiem, uzslavē vienu konkrētu lietu un iesaki VIENU konkrētu padomu nākamajai nedēļai. Bez virsrakstiem, bez saraksta, bez emocijzīmēm pārpilnībā (maksimums 1). Izmanto tikai šos faktus, neizdomā skaitļus:
${facts}`;
    try {
      const { generateResponse } = await import("@lovable.dev/ai-gateway");
      type Part = { type?: string; text?: string };
      type GatewayResult = { output?: { content?: Part[] }[] };
      const res = (await generateResponse({
        model: "openai/gpt-6-astra",
        input: prompt,
        reasoning: { effort: "low" },
      } as Parameters<typeof generateResponse>[0])) as unknown as GatewayResult;
      const text = (res.output ?? [])
        .flatMap((o) => o.content ?? [])
        .filter((c) => c.type === "output_text")
        .map((c) => c.text ?? "")
        .join("")
        .trim();
      if (!text) return { summary: null };
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin
        .from("persona_summaries")
        .upsert(
          { user_id: context.userId, week, summary: text.slice(0, 1500) },
          { onConflict: "user_id,week", ignoreDuplicates: true },
        );
      return { summary: text };
    } catch (e) {
      console.error("persona summary", e);
      return { summary: null };
    }
  });
