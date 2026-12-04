import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { computeGap, goals, loadProfile, type Exam } from "@/lib/profile";
import { useEffect, useState } from "react";
import { Trophy, ArrowRight, CalendarClock, ChevronDown } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { ExamCountdown } from "@/components/ExamCountdown";
import { getLastSimulator } from "@/lib/simulator.functions";
import { summarize } from "@/lib/learning";
import { learningQuery } from "@/lib/learning-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LearningBoundary } from "@/components/LearningBoundary";
import { catalogFor, examDate, nextExamYears } from "@/lib/exam-catalog";
import { Cover, Squares, Stamp } from "@/components/exam-ui";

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
  const stats = summarize(data?.attempts ?? [], data?.tasks ?? []);
  const leaderboard = data?.leaders ?? [];
  const cat = catalogFor(profile.grade ?? "12. klase");
  const g = computeGap(profile.baseline, profile.goal);
  const goalLabel = goals.find((x) => x.v === profile.goal)?.l ?? "";
  const days = useDaysToExam(profile.exams);
  const solved = new Set((data?.attempts ?? []).filter((a) => a.correct).map((a) => a.task_id));
  const subjectPct = (s: string) => {
    const list = (data?.tasks ?? []).filter((t) => t.subject === s);
    return list.length ? Math.round((list.filter((t) => solved.has(t.id)).length / list.length) * 100) : 0;
  };

  return (
    <AppShell>
      <section className="card-surface p-7 md:p-10">
        <p className="font-mono text-xs font-medium uppercase tracking-wide text-muted-foreground">{profile.grade} · {profile.exams.length} eksāmeni</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-5xl">Sveiks, {profile.display_name || "skolēn"}!</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Šodien {g.dailyMin} minūtes, lai tuvotos mērķim: {goalLabel || `${g.target}%`}.</p>
        <Button asChild variant="cta" size="lg" className="mt-7 h-12 px-7 text-base">
          <Link to="/macibas">Turpināt mācīties <ArrowRight /></Link>
        </Button>
      </section>

      <div className="mt-6 grid grid-cols-3 gap-3 md:gap-6">
        <div className="card-surface grid place-items-center px-2 py-5"><Stamp value={data?.profile.streak ?? 0} label="sērija" /></div>
        <div className="card-surface grid place-items-center px-2 py-5"><Stamp value={data?.profile.xp ?? 0} label="XP" /></div>
        <div className="card-surface p-4 md:p-6">
          <CalendarClock className="h-5 w-5 text-primary-strong" />
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums md:text-3xl">{days ?? "…"}</div>
          <div className="text-xs text-muted-foreground md:text-sm">dienas līdz CE</div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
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

      {lastSim && <Link to="/simulators" className="card-surface mt-6 flex items-center justify-between gap-4 p-6 transition duration-150 hover:border-foreground">
        <div>
          <h2 className="text-lg font-bold">Pēdējais simulators</h2>
          <p className="mt-1 text-sm text-muted-foreground">{lastSim.subject} · {lastSim.level} · {new Date(lastSim.createdAt).toLocaleDateString("lv")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{lastSim.partScores.map((p, i) => `${i + 1}. daļa ${p}%`).join(" · ")}</p>
        </div>
        <div className="font-mono text-3xl font-bold tabular-nums text-primary-strong">{lastSim.score}%</div>
      </Link>}

      <div className="mt-8 text-center">
        <Button variant="outline" className="rounded-md" onClick={() => setMore((m) => !m)}>
          {more ? "Rādīt mazāk" : "Skatīt vairāk"} <ChevronDown className={more ? "rotate-180 transition" : "transition"} />
        </Button>
      </div>

      {more && <div className="mt-6 space-y-6">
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
        <section>
          <h2 className="mb-4 text-lg font-bold">Eksāmeni · {cat.label}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cat.subjects.map((s) => (
              <Link key={s} to="/macibas" className="block">
                <Cover subject={s} className="transition-colors duration-150 hover:border-foreground">
                  <div className="font-display font-semibold">{s}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{profile.exams.find((e) => e.subject === s)?.level ?? cat.levels.join(" · ")}</div>
                  <Squares pct={subjectPct(s)} label={`${s}: ${subjectPct(s)}% apgūts`} className="mt-3" />
                </Cover>
              </Link>
            ))}
          </div>
        </section>
      </div>}
    </AppShell>
  );
}

function useDaysToExam(exams: Exam[]) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  if (now === null) return null;
  const year = exams.find((e) => e.year)?.year ?? nextExamYears()[0]!;
  const dates = (exams.length ? exams : [{ subject: "Matemātika" } as Exam])
    .map((e) => examDate(e.subject, e.year ?? year).getTime()).filter((t) => t > now).sort((a, b) => a - b);
  return dates[0] ? Math.ceil((dates[0] - now) / 86_400_000) : 0;
}
