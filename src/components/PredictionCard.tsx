import { Gauge } from "lucide-react";
import type { Prediction } from "@/lib/prediction";

const tone = (score: number) =>
  score >= 70 ? "text-success" : score >= 45 ? "text-primary-strong" : "text-destructive";

/** "If the CE were today" estimate per subject. */
export function PredictionCard({
  items,
  compact = false,
}: {
  items: Prediction[];
  compact?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section className="card-surface p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary-strong">
        <Gauge className="h-4 w-4" /> Ja CE būtu šodien…
      </div>
      <div className={`mt-4 grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        {items.slice(0, compact ? 2 : 6).map((p) => (
          <div key={p.subject} className="rounded-xl border p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">{p.subject}</span>
              <span className={`font-mono text-3xl font-bold tabular-nums ${tone(p.score)}`}>
                ~{p.score}%
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${p.score}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Precizitāte {p.accuracy}% · apgūtas {p.coverage}% tēmu · ticamība: {p.confidence}
            </p>
            {p.focus && !compact && (
              <p className="mt-2 text-sm">
                Lielākais pieaugums: <b>{p.focus}</b>
              </p>
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Aptuvena prognoze pēc tavām pēdējām atbildēm un apgūto tēmu daļas — jo vairāk tēmu izmēģini,
        jo precīzāka tā kļūst.
      </p>
    </section>
  );
}
