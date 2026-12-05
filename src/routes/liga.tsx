import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronsUp, Clock } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { supabase } from "@/integrations/supabase/client";
import { getLeague } from "@/lib/league.functions";
import { PROMOTION_ZONE, TIERS } from "@/lib/league";

export const leagueQuery = {
  queryKey: ["league"],
  queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user ? getLeague() : null;
  },
  staleTime: 30_000,
};

export const Route = createFileRoute("/liga")({
  head: () => ({
    meta: [
      { title: "Nedēļas līga | Examio" },
      {
        name: "description",
        content: "Sacenties ar 20 skolēniem savā līgā un pacelies no Bronzas līdz Dimantam.",
      },
      { property: "og:title", content: "Nedēļas līga | Examio" },
      {
        property: "og:description",
        content: "Bronza, Sudrabs, Zelts, Platīns, Dimants — cik augstu tiksi?",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LearningBoundary>
      <League />
    </LearningBoundary>
  ),
});

function useCountdown(iso: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return "…";
  const ms = Math.max(0, Date.parse(iso) - now);
  const d = Math.floor(ms / 86400000),
    h = Math.floor(ms / 3600000) % 24,
    m = Math.floor(ms / 60000) % 60;
  return d ? `${d} d. ${h} h` : `${h} h ${m} min`;
}

const medal = ["🥇", "🥈", "🥉"];

function League() {
  const { data } = useSuspenseQuery(leagueQuery);
  const left = useCountdown(data?.endsAt ?? new Date().toISOString());
  if (!data)
    return (
      <AppShell>
        <SignInToStudy />
      </AppShell>
    );
  const me = data.rows.find((r) => r.self);
  return (
    <AppShell>
      <PageTitle title="Nedēļas līga" sub="Krāj XP šonedēļ un cīnies par vietu savā līgā" />
      <section className="card-surface flex flex-wrap items-center gap-5 p-6">
        <div className="text-6xl" aria-hidden>
          {data.tier.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-muted-foreground">Tava līga</div>
          <div className="text-3xl font-bold" style={{ color: data.tier.color }}>
            {data.tier.name}
          </div>
          {data.next ? (
            <p className="mt-1 text-sm">
              Līdz{" "}
              <b>
                {data.next.emoji} {data.next.name}
              </b>{" "}
              vēl <b className="font-mono">{data.next.needed}</b> XP
            </p>
          ) : (
            <p className="mt-1 text-sm">Augstākā līga — tu esi starp labākajiem!</p>
          )}
        </div>
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm">
          <Clock className="h-4 w-4" /> Beidzas pēc {left}
        </div>
      </section>

      <div className="mt-4 flex gap-1 overflow-x-auto pb-1" aria-label="Līgu kāpnes">
        {TIERS.map((t) => (
          <div
            key={t.key}
            className={`flex min-w-[88px] flex-1 flex-col items-center rounded-lg border p-2 text-xs ${t.key === data.tier.key ? "border-primary bg-primary-soft font-semibold" : "opacity-70"}`}
          >
            <span className="text-2xl" aria-hidden>
              {t.emoji}
            </span>
            {t.name}
            <span className="font-mono text-[11px] text-muted-foreground">{t.min}+ XP</span>
          </div>
        ))}
      </div>

      <section className="card-surface mt-6 overflow-hidden">
        <ol>
          {data.rows.map((r) => (
            <li
              key={r.rank}
              className={`flex items-center gap-3 border-b px-4 py-3 last:border-b-0 ${r.self ? "bg-primary-soft font-semibold" : ""}`}
            >
              <span className="w-8 text-center font-mono tabular-nums">
                {medal[r.rank - 1] ?? r.rank}
              </span>
              <span className="min-w-0 flex-1 truncate">
                {r.name}
                {r.self && " (tu)"}
              </span>
              {r.rank <= PROMOTION_ZONE && r.weekXp > 0 && (
                <ChevronsUp className="h-4 w-4 text-success" aria-label="Augšējā zona" />
              )}
              <span className="font-mono tabular-nums">{r.weekXp} XP</span>
            </li>
          ))}
        </ol>
        {data.rows.length < 2 && (
          <p className="p-4 text-sm text-muted-foreground">
            Tavā līgā vēl ir maz skolēnu — uzaicini klasesbiedrus!
          </p>
        )}
      </section>
      <p className="mt-3 text-sm text-muted-foreground">
        Augšējie {PROMOTION_ZONE} ir godā. XP: 10 par katru pareizu uzdevumu, kartītes un dueļi.
        Līga sākas no jauna pirmdienā.
        {me && me.weekXp === 0 && " Atrisini pirmo uzdevumu, lai parādītos tabulā!"}
      </p>
      <Button asChild variant="cta" className="mt-4">
        <Link to="/mans-plans">Krāt XP</Link>
      </Button>
    </AppShell>
  );
}
