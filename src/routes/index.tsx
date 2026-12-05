import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { computeGap, goals, loadProfile } from "@/lib/profile";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { getLastSimulator } from "@/lib/simulator.functions";
import { weeklyXp } from "@/lib/learning";
import { topicAccuracy } from "@/lib/plan";
import { examSelections } from "@/lib/task-scope";
import { learningQuery } from "@/lib/learning-query";
import { flashcardsQuery } from "@/lib/study-queries";
import { getLeague } from "@/lib/league.functions";
import { PROMOTION_ZONE } from "@/lib/league";
import { studyQueue, XP_PER_CARD } from "@/lib/flashcards";
import { loadShortsState, shortsSeenToday } from "@/lib/shorts";
import { rigaDay } from "@/lib/riga-day";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { LearningBoundary } from "@/components/LearningBoundary";
import { catalogFor, nextExam, subjectLocative } from "@/lib/exam-catalog";
import { Cover, Squares, levelLabel } from "@/components/exam-ui";
import { StreakRescue } from "@/components/StreakRescue";
import { predictScores } from "@/lib/prediction";
import { ceRoad, continueTarget, dailyMission, examDates, greeting, minutesToday, weekSquares } from "@/lib/dashboard";
import {
  CeRoadCard,
  ContinueCard,
  DailyMissionCard,
  ExamDatesCard,
  LeagueMini,
  PredictionMini,
  StatPair,
  TryAlso,
  WeekCard,
} from "@/components/DashboardParts";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/pieslegties" });
    const profile = await loadProfile(data.user.id);
    if (!profile?.onboarded) throw redirect({ to: "/onboarding" });
    return { profile };
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Examio — gatavojies valsts eksāmeniem gudri" },
      { name: "description", content: "Examio palīdz 9.–12. klases skolēniem sagatavoties CE ar AI pasniedzēju, dueļiem un simulatoru." },
      { property: "og:title", content: "Examio — gatavojies valsts eksāmeniem gudri" },
      { property: "og:description", content: "AI pasniedzējs, dueļi, kartītes un CE simulators latviešu skolēniem." },
    ],
  }),
  component: () => <LearningBoundary><Dashboard /></LearningBoundary>,
});

const leagueQuery = {
  queryKey: ["league"],
  queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user ? getLeague() : null;
  },
};

function Dashboard() {
  const { profile } = Route.useRouteContext();
  const { data } = useSuspenseQuery(learningQuery);
  const { data: lastSim } = useSuspenseQuery({ queryKey: ["last-sim"], queryFn: () => getLastSimulator() });
  // the rail and the mission fill in as these arrive; the page does not wait for them
  const leagueQ = useQuery(leagueQuery);
  const { data: flashcards } = useQuery(flashcardsQuery);
  const [now] = useState(() => new Date());
  const [shortsToday, setShortsToday] = useState(0);
  useEffect(() => setShortsToday(shortsSeenToday(loadShortsState(), rigaDay())), []);

  const tasks = data?.tasks ?? [];
  const attempts = data?.attempts ?? [];
  const cat = catalogFor(profile.grade ?? "12. klase");
  const g = computeGap(profile.baseline, profile.goal);
  const goalLabel = goals.find((x) => x.v === profile.goal)?.l ?? "";
  const solved = new Set(attempts.filter((a) => a.correct).map((a) => a.task_id));
  const exams = examSelections(profile.exams);
  const mine = cat.subjects.filter((s) => exams.some((e) => e.subject === s));

  const hello = greeting(now, g.dailyMin, minutesToday(attempts, now), goalLabel);
  const exam = nextExam(profile.exams.length ? profile.exams : [{ subject: "Matemātika" }], now.getTime());
  const days = exam ? Math.ceil((exam.date.getTime() - now.getTime()) / 86_400_000) : null;
  const road = exam ? ceRoad(exam.date, lastSim, now) : null;
  const study = continueTarget(tasks, attempts, now);
  const queue = flashcards ? studyQueue(flashcards.cards, flashcards.reviews, flashcards.newToday, now.getTime()) : null;
  const mission = dailyMission({
    tasks,
    attempts,
    dailyMin: g.dailyMin,
    cards: flashcards && queue ? { doneToday: Math.round(flashcards.xpToday / XP_PER_CARD), open: queue.due.length + queue.fresh.length } : null,
    shortsToday,
    now,
  });

  return (
    <AppShell>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium uppercase tracking-wide text-muted-foreground">{profile.grade} · {profile.exams.length} eksāmeni</p>
          <h1 className="mt-1 text-2xl font-semibold md:text-3xl">{hello.hello}, {profile.display_name || "skolēn"}!</h1>
          <p className="mt-1 text-sm text-muted-foreground">{hello.line}</p>
        </div>
        {days !== null && (
          <div className="shrink-0 text-right">
            <div className="font-mono text-3xl font-bold leading-none tabular-nums text-primary-strong md:text-4xl">{days}</div>
            <div className="mt-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {exam?.estimate ? "dienas līdz CE (aptuveni)" : "dienas līdz CE"}
            </div>
          </div>
        )}
      </div>

      <StreakRescue streak={data?.profile.streak ?? 0} attempts={attempts} />

      {exam && road && <div className="mb-6"><CeRoadCard title={`Ceļš līdz CE ${subjectLocative(exam.subject)}`} here={road.here} stops={road.stops} /></div>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <ContinueCard target={study} />
          <DailyMissionCard items={mission} study={study} />

          <section>
            <h2 className="mb-3 text-lg font-semibold">Mani priekšmeti</h2>
            {!mine.length ? <div className="card-surface p-6"><p className="text-muted-foreground">Profilā vēl nav izvēlēts neviens eksāmens.</p><Button asChild className="mt-4"><Link to="/profils">Izvēlēties eksāmenus</Link></Button></div> :
            <div className="grid gap-4 md:grid-cols-2">
              {mine.map((s) => {
                const list = tasks.filter((t) => t.subject === s);
                const topics = [...new Set(list.map((t) => t.topic))];
                const done = topics.filter((topic) => list.filter((t) => t.topic === topic).every((t) => solved.has(t.id))).length;
                const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
                const weak = topicAccuracy(attempts, list).filter((t) => t.accuracy < 60).sort((x, y) => x.accuracy - y.accuracy)[0];
                const level = exams.find((e) => e.subject === s)?.level;
                const card = (
                  <Cover subject={s} className="h-full transition-colors duration-150 group-hover:border-foreground">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                      <span className="truncate font-display text-lg font-semibold">{s}</span>
                      {topics.length > 0 && <span className="font-mono text-sm font-bold tabular-nums">{pct}%</span>}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{level ? levelLabel(level) : cat.label}</div>
                    {topics.length ? <>
                      <Squares pct={pct} label={`${s}: apgūtas ${done} no ${topics.length} tēmām`} className="mt-3" />
                      <p className="mt-3 truncate text-sm text-muted-foreground">
                        {weak ? <>Vājākā tēma: <b className="text-foreground">{weak.topic}</b> ({weak.accuracy}%)</> : `Apgūtas ${done} no ${topics.length} tēmām`}
                      </p>
                    </> : <p className="mt-3 text-sm text-muted-foreground">Drīz būs</p>}
                  </Cover>
                );
                return topics.length
                  ? <Link key={s} to="/macibas" search={{ prieksmets: s }} className="group block">{card}</Link>
                  : <div key={s}>{card}</div>;
              })}
            </div>}
          </section>

          <TryAlso />
        </div>

        <aside aria-label="Tavs progress" className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <div className="md:col-span-2 xl:col-span-1"><StatPair streak={data?.profile.streak ?? 0} weekXp={weeklyXp(attempts, now)} /></div>
          <WeekCard days={weekSquares(attempts, now)} />
          {!leagueQ.isError && <LeagueMini league={leagueQ.data} promotion={PROMOTION_ZONE} />}
          <PredictionMini items={predictScores(attempts, tasks)} />
          <ExamDatesCard dates={examDates(profile.exams, now)} />
        </aside>
      </div>
    </AppShell>
  );
}
