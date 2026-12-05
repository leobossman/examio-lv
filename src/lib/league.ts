/** Weekly leagues: tier comes from total XP, rank from this week's XP inside a group of up to 20 students of the same tier. */

export const LEAGUE_SIZE = 20;
export const PROMOTION_ZONE = 5;

export const TIERS = [
  { key: "bronza", name: "Bronza", emoji: "🥉", min: 0, color: "#C98A5B" },
  { key: "sudrabs", name: "Sudrabs", emoji: "🥈", min: 500, color: "#A8A9AD" },
  { key: "zelts", name: "Zelts", emoji: "🥇", min: 1500, color: "#E5B53A" },
  { key: "platins", name: "Platīns", emoji: "💠", min: 4000, color: "#5DCAA5" },
  { key: "dimants", name: "Dimants", emoji: "💎", min: 10000, color: "#85B7EB" },
] as const;
export type Tier = (typeof TIERS)[number];

export const tierFor = (xp: number): Tier =>
  [...TIERS].reverse().find((t) => xp >= t.min) ?? TIERS[0];
export const nextTier = (xp: number): Tier | null => TIERS.find((t) => t.min > xp) ?? null;

/** Stable 32-bit hash so the same students stay together for the whole week. */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type LeagueMember = { id: string; name: string; weekXp: number; totalXp: number };

/** Splits one tier's students into groups of up to LEAGUE_SIZE, shuffled by week; returns the group containing `me`. */
export function groupFor<T extends { id: string }>(members: T[], me: string, week: string): T[] {
  const sorted = [...members].sort(
    (a, b) => hash(a.id + week) - hash(b.id + week) || a.id.localeCompare(b.id),
  );
  const groups = Math.max(1, Math.ceil(sorted.length / LEAGUE_SIZE));
  // spread evenly so no group is tiny
  const out: T[][] = Array.from({ length: groups }, () => []);
  sorted.forEach((m, i) => out[i % groups]!.push(m));
  return out.find((g) => g.some((m) => m.id === me)) ?? out[0] ?? [];
}

/** Short public name: first name + initial, never the e-mail. */
export function publicName(name: string | null | undefined) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Skolēns";
  return parts.length > 1 ? `${parts[0]} ${parts[1]!.charAt(0)}.` : parts[0]!;
}
