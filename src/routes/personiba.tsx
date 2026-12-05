import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Share2, Sparkles, Lock, TrendingUp } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { supabase } from "@/integrations/supabase/client";
import { getPersona, getPersonaSummary } from "@/lib/persona.functions";
import { BADGES } from "@/lib/achievements";
import { PERSONA_MIN_ATTEMPTS } from "@/lib/persona";
import { badgeImage, personaStory, shareOrDownload } from "@/lib/share-image";
import { celebrateBadges } from "@/lib/celebrate";
import { PredictionCard } from "@/components/PredictionCard";

export const personaQuery = {
  queryKey: ["persona"],
  queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user ? getPersona() : null;
  },
  staleTime: 60_000,
};

export const Route = createFileRoute("/personiba")({
  head: () => ({
    meta: [
      { title: "Mana mācību personība | Examio" },
      {
        name: "description",
        content: "Uzzini, kāds dabas tēls ir tavs mācību stils, un krāj nozītes.",
      },
      { property: "og:title", content: "Mana mācību personība | Examio" },
      {
        property: "og:description",
        content: "Nakts pūce, Zibens vai Ozols? Tava mācību personība un nozītes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LearningBoundary>
      <PersonaPage />
    </LearningBoundary>
  ),
});

function PersonaPage() {
  const { data } = useSuspenseQuery(personaQuery);
  const shown = useRef(false);
  useEffect(() => {
    if (!data || shown.current) return;
    shown.current = true;
    celebrateBadges(BADGES.filter((b) => data.fresh.includes(b.code)));
  }, [data]);
  if (!data)
    return (
      <AppShell>
        <SignInToStudy />
      </AppShell>
    );
  const p = data.persona;
  const earnedCount = Object.keys(data.earned).length;
  return (
    <AppShell>
      <PageTitle
        title="Mana mācību personība"
        sub="Tavs mācību stils dabas tēlos — no tā, kā un kad tu tiešām mācies"
      />
      {p.ready ? (
        <Ready data={data} />
      ) : (
        <section className="card-surface p-6 text-center">
          <div className="text-6xl" aria-hidden>
            🥚
          </div>
          <h2 className="mt-3 text-xl font-bold">
            Turpini mācīties – tava personība atklāsies pēc {PERSONA_MIN_ATTEMPTS} uzdevumiem
          </h2>
          <Progress
            className="mx-auto mt-4 max-w-sm"
            value={(p.count / PERSONA_MIN_ATTEMPTS) * 100}
          />
          <p className="mt-2 text-sm text-muted-foreground">
            {p.count} / {PERSONA_MIN_ATTEMPTS} uzdevumi
          </p>
          <Button asChild variant="cta" className="mt-4">
            <Link to="/macibas">Risināt uzdevumus</Link>
          </Button>
        </section>
      )}
      {data.prediction.length > 0 && (
        <div className="mt-6">
          <PredictionCard items={data.prediction} />
        </div>
      )}
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Nozītes</h2>
          <span className="font-mono text-sm text-muted-foreground">
            {earnedCount} / {BADGES.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.map((b) => {
            const at = data.earned[b.code];
            return (
              <div
                key={b.code}
                className={`card-surface flex flex-col items-center p-4 text-center ${at ? "" : "opacity-50 grayscale"}`}
              >
                <div className="text-4xl" aria-hidden>
                  {at ? b.emoji : <Lock className="h-9 w-9 text-muted-foreground" />}
                </div>
                <div className="mt-2 text-sm font-semibold">{b.name}</div>
                <div className="mt-1 text-xs text-muted-foreground">{b.hint}</div>
                {at && (
                  <button
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-strong hover:underline"
                    onClick={async () =>
                      shareOrDownload(
                        await badgeImage(b),
                        `examio-${b.code}.png`,
                        `Ieguvu nozīmi „${b.name}” Examio! ${b.emoji}`,
                      )
                    }
                  >
                    <Share2 className="h-3 w-3" /> Dalīties
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}

function Ready({ data }: { data: NonNullable<Awaited<ReturnType<typeof getPersona>>> }) {
  const p = data.persona;
  const [hideName, setHideName] = useState(false);
  const [busy, setBusy] = useState(false);
  const summaryFn = useServerFn(getPersonaSummary);
  const summary = useQuery({
    queryKey: ["persona-summary"],
    queryFn: () => summaryFn(),
    staleTime: Infinity,
    enabled: p.ready,
  });
  if (!p.ready) return null;
  const share = async () => {
    setBusy(true);
    try {
      const blob = await personaStory({
        name: hideName ? null : data.name,
        emoji: p.primary.emoji,
        title: p.primary.name,
        description: p.primary.description,
        stats: p.highlights,
        element: p.element ? `Tava stihija: ${p.element.emoji} ${p.element.name}` : null,
      });
      await shareOrDownload(
        blob,
        "examio-personiba.png",
        `Mana mācību personība ir ${p.primary.name} ${p.primary.emoji}`,
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <section className="persona-card relative overflow-hidden rounded-2xl border bg-card p-6 sm:p-10">
        <div aria-hidden className="persona-glow" />
        <div className="relative flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-8 sm:text-left">
          <div className="persona-emoji text-8xl sm:text-9xl" aria-hidden>
            {p.primary.emoji}
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Tu esi
            </div>
            <h2 className="mt-1 text-4xl font-bold text-primary-strong sm:text-5xl">
              {p.primary.name}
            </h2>
            <p className="mt-3 max-w-xl text-lg">{p.primary.description}</p>
            <p className="mt-2 font-mono text-sm text-muted-foreground">{p.primary.stat}</p>
            {p.weekly && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary-strong">
                <TrendingUp className="h-4 w-4" />
                {p.weekly}
              </p>
            )}
          </div>
        </div>
        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
          <Button variant="cta" onClick={share} disabled={busy}>
            <Share2 /> {busy ? "Gatavo…" : "Dalīties stāstā"}
          </Button>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Switch checked={hideName} onCheckedChange={setHideName} /> Slēpt vārdu
          </label>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {p.secondary.map((t) => (
          <div key={t.key} className="card-surface p-5">
            <div className="text-4xl" aria-hidden>
              {t.emoji}
            </div>
            <div className="mt-2 text-lg font-bold">{t.name}</div>
            <p className="mt-1 text-sm">{t.description}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">{t.stat}</p>
            <p className="mt-3 rounded-lg bg-muted p-3 text-xs">
              <b>Padoms:</b> {t.tip}
            </p>
          </div>
        ))}
        {p.element && (
          <div className="card-surface p-5">
            <div className="text-4xl" aria-hidden>
              {p.element.emoji}
            </div>
            <div className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tava stihija
            </div>
            <div className="text-lg font-bold">{p.element.name}</div>
            <p className="mt-1 text-sm">{p.element.description}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">{p.element.stat}</p>
          </div>
        )}
      </div>

      <section className="mt-6 rounded-xl border border-teal bg-teal-soft p-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4" /> Tavas nedēļas apraksts
        </div>
        <p className="mt-2 whitespace-pre-line">
          {summary.isPending ? "Rakstu tavu aprakstu…" : (summary.data?.summary ?? p.primary.tip)}
        </p>
        <p className="mt-3 text-sm">
          <b>Galvenais padoms:</b> {p.primary.tip}
        </p>
      </section>
    </>
  );
}
