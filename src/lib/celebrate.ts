import { toast } from "sonner";

export type NewBadge = { code: string; name: string; emoji: string; hint: string };

/** Toast + a small confetti burst for each newly earned badge. Browser only. */
export async function celebrateBadges(badges: NewBadge[]) {
  if (!badges.length || typeof window === "undefined") return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    const confetti = (await import("canvas-confetti")).default;
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.75 },
      colors: ["#F58A54", "#F5F0E7", "#5DCAA5", "#FAC775"],
      disableForReducedMotion: true,
    });
  }
  for (const b of badges)
    toast(`${b.emoji} Jauna nozīme: ${b.name}`, { description: b.hint, duration: 6000 });
}
