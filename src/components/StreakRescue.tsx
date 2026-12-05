import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Attempt } from "@/lib/learning";
import { isEvening, streakAtRisk } from "@/lib/streak";

/** Dashboard banner shown when today's study is still missing and a streak would be lost. */
export function StreakRescue({ streak, attempts }: { streak: number; attempts: Attempt[] }) {
  const [ready, setReady] = useState(false);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  useEffect(() => {
    setReady(true);
    setPerm("Notification" in window ? Notification.permission : "unsupported");
  }, []);
  if (!ready || !streakAtRisk(streak, attempts)) return null;
  const urgent = isEvening();
  return (
    <section
      className={`mb-6 flex flex-wrap items-center gap-4 rounded-xl border p-4 ${urgent ? "border-destructive/40 bg-destructive/10" : "border-primary/40 bg-primary-soft"}`}
    >
      <Flame
        className={`h-8 w-8 shrink-0 ${urgent ? "text-destructive" : "text-primary-strong"}`}
      />
      <div className="min-w-0 flex-1">
        <div className="font-bold">
          {urgent
            ? `Tava ${streak} dienu sērija ir apdraudēta!`
            : `Turpini savu ${streak} dienu sēriju`}
        </div>
        <div className="text-sm text-muted-foreground">
          Šodien vēl neesi mācījies. 5 ātri uzdevumi, 3 minūtes — un sērija ir glābta.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {perm === "default" && (
          <Button
            variant="outline"
            size="sm"
            onClick={async () => setPerm(await Notification.requestPermission())}
          >
            <Bell /> Atgādināt vakarā
          </Button>
        )}
        <Button asChild variant="cta">
          <Link to="/glab-seriju">Glābt sēriju</Link>
        </Button>
      </div>
    </section>
  );
}
