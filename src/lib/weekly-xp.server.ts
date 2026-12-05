// Server-only: weekly XP from the same rows compute_xp sums (10 per correct attempt, flashcard days, duel XP).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { rigaDay } from "./riga-day";
import { rigaWeek } from "./persona";

const DAY = 86400000;

/** XP earned this Riga week, per user. `ids` limits the query; omit it for everyone (leagues). */
export async function weeklyXpByUser(admin: SupabaseClient<Database>, ids?: string[]) {
  const week = rigaWeek();
  const since = new Date(Date.parse(`${week}T00:00:00Z`) - DAY).toISOString();
  const inWeek = (d: string) => rigaDay(d) >= week;
  const out = new Map<string, number>();
  if (ids && !ids.length) return { week, xp: out };
  const add = (id: string, xp: number) => out.set(id, (out.get(id) ?? 0) + xp);
  for (let offset = 0; ; offset += 1000) {
    let q = admin
      .from("attempts")
      .select("user_id, created_at")
      .eq("correct", true)
      .gte("created_at", since);
    if (ids) q = q.in("user_id", ids);
    const { data, error } = await q.order("id").range(offset, offset + 999);
    if (error) throw new Error("Neizdevās ielādēt XP.");
    for (const a of data ?? []) if (inWeek(a.created_at)) add(a.user_id, 10);
    if (!data || data.length < 1000) break;
  }
  let cards = admin.from("flashcard_days").select("user_id, xp").gte("day", week);
  let duels = admin
    .from("duels")
    .select("user_id, finished_at, xp_awarded")
    .eq("status", "finished")
    .gte("finished_at", since);
  if (ids) {
    cards = cards.in("user_id", ids);
    duels = duels.in("user_id", ids);
  }
  const [c, d] = await Promise.all([cards, duels]);
  for (const r of c.data ?? []) add(r.user_id, r.xp);
  for (const r of d.data ?? [])
    if (r.finished_at && inWeek(r.finished_at)) add(r.user_id, r.xp_awarded);
  return { week, xp: out };
}
