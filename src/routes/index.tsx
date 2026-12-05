import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { computeGap, goals, loadProfile, type Exam } from "@/lib/profile";
import { useEffect, useState } from "react";
import { Trophy, ArrowRight, CalendarClock, ChevronDown, Flame, Zap, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { ExamCountdown } from "@/components/ExamCountdown";
import { getLastSimulator } from "@/lib/simulator.functions";
import { summarize, weeklyXp } from "@/lib/learning";
import { dailyTasks, reviewState, topicAccuracy } from "@/lib/plan";
import { examSelections } from "@/lib/task-scope";
import { learningQuery } from "@/lib/learning-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LearningBoundary } from "@/components/LearningBoundary";
import { catalogFor, nextExam } from "@/lib/exam-catalog";
import { Cover, Squares, levelLabel } from "@/components/exam-ui";
import { StreakRescue } from "@/components/StreakRescue";
import { PredictionCard } from "@/components/PredictionCard";
import { predictScores } from "@/lib/prediction";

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

function Dashboard() {
  const { profile } = Route.useRouteContext();
  const { data } = useSuspenseQuery(learningQuery);
  const [more, setMore] = useState(false);
  const { data: lastSim } = useSuspenseQuery({ queryKey: ["last-sim"], queryFn: () => getLastSimulator() });
  const tasks = data?.tasks ?? [];
  const attempts = data?.attempts ?? [];
  const stats = summarize(attempts, tasks);
  const leaderboard = data?.leaders ?? [];
  const cat = catalogFor(profile.grade ?? "12. klase");
  const g = computeGap(profile.baseline, profile.goal);
  const goalLabel = goals.find((x) => x.v === profile.goal)?.l ?? "";
  const days = useDaysToExam(profile.exams);
  const solved = new Set(attempts.filter((a) => a.correct).map((a) => a.task_id));
  const exams = examSelections(profile.exams);
  const mine = cat.subjects.filter((s) => exams.some((e) => e.subject === s));
  // the study plan's first task for today decides the topic to continue with
  const next = dailyTasks(tasks, attempts)[0];
  const nextLeft = next ? tasks.filter((t) => t.subject === next.subject && t.topic === next.topic && !solved.has(t.id)).length : 0;
  const taskIds = new Set(tasks.map((t) => t.id));
  const wrong = [...new Set(attempts.map((a) => a.task_id))].filter((id) => taskIds.has(id)).map((id) => reviewState(id, attempts)).filter((s) => s !== null);
  const dueNow = wrong.filter((s) => s === "due").length;

  return (
    <AppShell>
      <div className="mb-6">
        <p className="font-mono text-xs font-medium uppercase tracking-wide text-muted-foreground">{profile.grade} · {profile.exams.length} eksāmeni</p>
        <h1 className="mt-1 text-2xl font-semibold md:text-3xl">Sveiks, {profile.display_name || "skolēn"}!</h1>
        <p className="mt-1 text-sm text-muted-foreground">Šodien {g.dailyMin} minūtes, lai tuvotos mērķim: {goalLabel || `${g.target}%`}.</p>
      </div>

      <StreakRescue streak={data?.profile.streak ?? 0} attempts={attempts} />

      <div className="grid grid-cols-3 gap-3 md:gap-6">
        {([
          [Flame, data?.profile.streak ?? 0, "dienas sērija"],
          [Zap, weeklyXp(attempts), "XP šonedēļ"],
          [CalendarClock, days === undefined ? "…" : days ? days.days : "—", days?.estimate ? "dienas līdz CE (aptuvens datums)" : "dienas līdz CE"],
        ] as const).map(([Icon, value, label]) => (
          <div key={label} className="card-surface contour-corner min-w-0 p-4 md:p-6">
            <Icon className="h-5 w-5 text-primary-strong" strokeWidth={1.5} />
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums md:text-3xl">{value}</div>
            <div className="text-xs text-muted-foreground md:text-sm">{label}</div>
          </div>
        ))}
      </div>

      <section className="card-surface contour-card mt-6 grid grid-cols-[minmax(0,1fr)] items-center gap-5 border-primary p-6 md:grid-cols-[minmax(0,1fr)_auto] md:p-8">
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium uppercase tracking-wide text-primary-strong">Turpini mācīties</p>
          {next ? <>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">{next.topic}</h2>
            <p className="mt-2 text-muted-foreground">{next.subject} · {nextLeft} {nextLeft === 1 ? "neatrisināts uzdevums" : "neatrisināti uzdevumi"}</p>
          </> : <>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Šodien viss izdarīts</h2>
            <p className="mt-2 text-muted-foreground">Plānā šobrīd nav jaunu uzdevumu. Vari atkārtot tēmas Mācībās.</p>
          </>}
        </div>
        <Button asChild variant="cta" size="lg" className="h-12 px-8 text-base">
          {next
            ? <Link to="/macibas" search={{ prieksmets: next.subject, tema: next.topic }}>Sākt <ArrowRight /></Link>
            : <Link to="/macibas">Sākt <ArrowRight /></Link>}
        </Button>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold">Mani priekšmeti</h2>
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

      <Link to="/mans-plans" className="card-surface mt-6 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 p-5 transition-colors duration-150 hover:border-foreground">
        <RotateCcw className="h-5 w-5 text-destructive" strokeWidth={1.5} />
        <div className="min-w-0">
          <h2 className="font-bold">Atkārtot kļūdas</h2>
          <p className="text-sm text-muted-foreground">{!wrong.length ? "Kļūdu, ko atkārtot, nav." : dueNow ? `${dueNow} gatavi atkārtošanai šodien` : "Nākamā atkārtošana pēc 1, 3 vai 7 dienām"}</p>
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums">{wrong.length}</div>
      </Link>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {([
          ["/personiba", "🦉", "Mana personība", "Tavs mācību stils dabas tēlos"],
          ["/liga", "🏆", "Nedēļas līga", "Cīnies par vietu tabulā"],
          ["/isie", "🎬", "Īsie", "CE tēma minūtē"],
          ["/cinas", "⚔️", "Klases cīņa", "Viktorīna ar klasesbiedriem"],
          ["/draugi", "🤝", "Draugi un komanda", "Krājiet XP kopā"],
        ] as const).map(([to, emoji, title, sub]) => (
          <Link key={to} to={to} className="card-surface p-4 transition-colors duration-150 hover:border-foreground">
            <div className="text-3xl" aria-hidden>{emoji}</div>
            <div className="mt-2 font-bold">{title}</div>
            <div className="text-xs text-muted-foreground">{sub}</div>
          </Link>
        ))}
      </div>

      {predictScores(attempts, tasks).length > 0 && <div className="mt-6"><PredictionCard items={predictScores(attempts, tasks)} compact /></div>}

      <div className="mt-8 text-center">
        <Button variant="outline" className="rounded-md" onClick={() => setMore((m) => !m)}>
          {more ? "Rādīt mazāk" : "Skatīt vairāk"} <ChevronDown className={more ? "rotate-180 transition" : "transition"} />
        </Button>
      </div>

      {more && <div className="mt-6 space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <section className="card-surface p-6 md:p-7">
            <h2 className="text-lg font-bold">Tavs plāns</h2>
            <div className="mt-4 font-mono text-3xl font-bold tabular-nums">~{g.cur}% → {g.target}%</div>
            <p className="mt-1 text-sm text-muted-foreground">{g.gap === 0 ? "Mērķis sasniegts" : `+${g.gap}% plaisa · ${g.intensity} intensitāte`}</p>
            <p className="mt-4 text-sm">Fokuss: <b>{profile.struggle}</b></p>
            <Link to="/mans-plans" className="mt-4 inline-block text-sm font-semibold text-primary-strong">Atvērt manu plānu →</Link>
          </section>
          <section className="card-surface p-6 md:p-7">
            <h2 className="text-lg font-bold">Rezultāti</h2>
            {!stats.count ? <p className="mt-4 text-muted-foreground">Atrisini pirmos uzdevumus</p> : <div className="mt-4 space-y-3">
              <div className="font-mono text-3xl font-bold tabular-nums">{stats.average}% <span className="text-sm font-normal text-muted-foreground">vidēji</span></div>
              {stats.projected.slice(0, 3).map((p) => (
                <Cover key={p.subject} subject={p.subject} className="py-3 text-sm">
                  <div className="mb-2 flex justify-between gap-2"><span className="font-medium">{p.subject}</span><b className="font-mono">{p.score}%</b></div>
                  <Squares pct={p.score} label={`${p.subject}: ${p.score}%`} />
                </Cover>
              ))}
            </div>}
          </section>
        </div>
        {lastSim && <Link to="/simulators" className="card-surface flex items-center justify-between gap-4 p-6 transition duration-150 hover:border-foreground">
          <div>
            <h2 className="text-lg font-bold">Pēdējais simulators</h2>
            <p className="mt-1 text-sm text-muted-foreground">{lastSim.subject} · {lastSim.level} · {new Date(lastSim.createdAt).toLocaleDateString("lv")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{lastSim.partScores.map((p, i) => `${i + 1}. daļa ${p}%`).join(" · ")}</p>
          </div>
          <div className="font-mono text-3xl font-bold tabular-nums text-primary-strong">{lastSim.score}%</div>
        </Link>}
        <ExamCountdown exams={profile.exams} />
        {leaderboard.length >= 5 && <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Trophy className="h-5 w-5 text-primary-strong" /> Līderu tabula</h2>
          <ol className="mt-4 space-y-2">
            {leaderboard.map((u, i) => (
              <li key={i} className={`flex items-center gap-3 rounded-xl p-2 ${u.is_self ? "bg-primary-soft" : ""}`}>
                <span className="w-5 font-display font-bold text-muted-foreground">{i + 1}</span>
                <span className="flex-1 font-medium">{u.is_self ? "Tu" : u.name}</span>
                <span className="text-sm font-bold">{u.xp.toLocaleString("lv")} XP</span>
              </li>
            ))}
          </ol>
        </section>}
      </div>}
    </AppShell>
  );
}

/** undefined while loading, null when no chosen exam has a date ahead. */
function useDaysToExam(exams: Exam[]) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  if (now === null) return undefined;
  const next = nextExam(exams.length ? exams : [{ subject: "Matemātika" }], now);
  return next ? { days: Math.ceil((next.date.getTime() - now) / 86_400_000), estimate: next.estimate } : null;
}
