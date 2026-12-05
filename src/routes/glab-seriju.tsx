import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Flame, Timer } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { TaskCard } from "@/components/TaskCard";
import { learningQuery } from "@/lib/learning-query";
import { RESCUE_SECONDS, rescueTasks, studiedToday } from "@/lib/streak";

export const Route = createFileRoute("/glab-seriju")({
  head: () => ({
    meta: [
      { title: "Glāb sēriju — 3 minūtes | Examio" },
      {
        name: "description",
        content: "5 ātri uzdevumi 3 minūtēs, lai tava mācību sērija nepārtrūktu.",
      },
      { property: "og:title", content: "Glāb sēriju | Examio" },
      { property: "og:description", content: "5 ātri uzdevumi 3 minūtēs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LearningBoundary>
      <Rescue />
    </LearningBoundary>
  ),
});

function Rescue() {
  const { data } = useSuspenseQuery(learningQuery);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // fixed for the visit so new attempts do not reshuffle the list
  const tasks = useMemo(() => (data ? rescueTasks(data.tasks, data.attempts) : []), [data?.tasks]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!endsAt) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [endsAt]);
  if (!data)
    return (
      <AppShell>
        <SignInToStudy />
      </AppShell>
    );
  const saved = studiedToday(data.attempts);
  const left = endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : RESCUE_SECONDS;
  const mm = String(Math.floor(left / 60)),
    ss = String(left % 60).padStart(2, "0");
  return (
    <AppShell>
      <PageTitle
        title="Glāb sēriju"
        sub="5 ātri uzdevumi, 3 minūtes. Pietiek ar vienu atbildi, lai sērija būtu drošībā."
      />
      <section
        className={`card-surface sticky top-2 z-10 mb-6 flex flex-wrap items-center gap-4 p-4 ${saved ? "border-success" : ""}`}
      >
        <Flame className={`h-10 w-10 ${saved ? "text-success" : "text-primary-strong"}`} />
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold">
            {saved
              ? `Sērija izglābta! 🔥 ${data.profile.streak} dienas`
              : "Sērija vēl nav izglābta"}
          </div>
          <div className="text-sm text-muted-foreground">
            {saved
              ? "Turpini, ja gribi — katrs uzdevums dod XP līgā."
              : "Atbildi uz vismaz vienu uzdevumu."}
          </div>
        </div>
        <div
          className={`flex items-center gap-2 font-mono text-3xl font-bold tabular-nums ${left <= 30 && endsAt ? "text-destructive" : ""}`}
        >
          <Timer className="h-6 w-6" />
          {mm}:{ss}
        </div>
        {!endsAt && (
          <Button
            variant="cta"
            onClick={() => {
              setEndsAt(Date.now() + RESCUE_SECONDS * 1000);
              setNow(Date.now());
            }}
          >
            Sākt
          </Button>
        )}
      </section>
      {endsAt ? (
        left > 0 || saved ? (
          <div className="grid gap-4">
            {tasks.length ? (
              tasks.map((t, i) => <TaskCard key={t.id} t={t} n={i + 1} />)
            ) : (
              <p className="card-surface p-6 text-muted-foreground">
                Tavam līmenim vēl nav ātro uzdevumu.
              </p>
            )}
          </div>
        ) : (
          <div className="card-surface p-6 text-center">
            <p className="text-lg font-bold">Laiks beidzies ⏰</p>
            <p className="mt-1 text-muted-foreground">
              Nekas — sēriju var glābt līdz pusnaktij. Mēģini vēlreiz!
            </p>
            <Button
              className="mt-4"
              variant="cta"
              onClick={() => {
                setEndsAt(Date.now() + RESCUE_SECONDS * 1000);
                setNow(Date.now());
              }}
            >
              Vēl 3 minūtes
            </Button>
          </div>
        )
      ) : (
        <p className="text-muted-foreground">
          Spied „Sākt”, kad esi gatavs. Taimeris ir tikai izaicinājumam — atbildes skaitās arī pēc
          tā.
        </p>
      )}
      <Link to="/" className="mt-6 inline-block text-sm text-muted-foreground underline">
        Atpakaļ uz sākumu
      </Link>
    </AppShell>
  );
}
