import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { weeklyXpByUser } from "./weekly-xp.server";
import { groupFor, nextTier, publicName, tierFor, type LeagueMember } from "./league";

const DAY = 86400000;

/** The caller's weekly league. XP numbers come from the same rows compute_xp sums (10 per correct attempt, flashcard days, duel XP). */
export const getLeague = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { week, xp: weekXp } = await weeklyXpByUser(supabaseAdmin);
    const profiles: { id: string; display_name: string | null; xp: number; onboarded: boolean }[] =
      [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabaseAdmin
        .from("profiles")
        .select("id, display_name, xp, onboarded")
        .eq("onboarded", true)
        .order("id")
        .range(offset, offset + 999);
      if (error) throw new Error("Neizdevās ielādēt līgu.");
      profiles.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    const me = profiles.find((p) => p.id === context.userId);
    const myXp = me?.xp ?? 0;
    const tier = tierFor(myXp);
    const members: LeagueMember[] = profiles
      .filter((p) => tierFor(p.xp).key === tier.key || p.id === context.userId)
      .map((p) => ({
        id: p.id,
        name: publicName(p.display_name),
        weekXp: weekXp.get(p.id) ?? 0,
        totalXp: p.xp,
      }));
    const group = groupFor(members, context.userId, week).sort(
      (a, b) => b.weekXp - a.weekXp || b.totalXp - a.totalXp || a.id.localeCompare(b.id),
    );

    // the league resets on Monday 00:00 Riga time
    const endsAt = new Date(Date.parse(`${week}T00:00:00Z`) + 7 * DAY - 2 * 3600000).toISOString();
    const next = nextTier(myXp);
    return {
      week,
      endsAt,
      tier: { key: tier.key, name: tier.name, emoji: tier.emoji, color: tier.color },
      next: next ? { name: next.name, emoji: next.emoji, needed: next.min - myXp } : null,
      rows: group.map((m, i) => ({
        rank: i + 1,
        name: m.name,
        weekXp: m.weekXp,
        self: m.id === context.userId,
      })),
    };
  });
