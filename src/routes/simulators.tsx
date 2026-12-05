import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Flag, X, Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { supabase } from "@/integrations/supabase/client";
import { loadProfile, type Exam } from "@/lib/profile";

import { strings } from "@/lib/learning";
import { explainTask } from "@/lib/learning.functions";
import { getSimulatorTasks, submitSimulator } from "@/lib/simulator.functions";
import type { SimTask, SimAnswer } from "@/lib/simulator";
import { Choices, GradeMark, Squares, TaskSheet, levelLabel } from "@/components/exam-ui";

export const Route = createFileRoute("/simulators")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "CE simulators — īsta eksāmena režīms | Examio" },
      { name: "description", content: "3 stundu CE simulācija ar īstiem uzdevumiem, vērtēšanu un laika analīzi." },
      { property: "og:title", content: "CE simulators | Examio" },
      { property: "og:description", content: "Pilnekrāna 3 stundu eksāmena režīms ar rezultātu pa daļām." },
    ],
  }),
  component: () => <LearningBoundary><Sim /></LearningBoundary>,
});

const TOTAL = 3 * 3600;
const PARTS = [{ name: "1. daļa", desc: "Zināšanas un pamatprasmes" }, { name: "2. daļa", desc: "Zināšanu lietošana" }, { name: "3. daļa", desc: "Problēmu risināšana" }];
const fmt = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
type Result = Awaited<ReturnType<typeof submitSimulator>>;

function Sim() {
  const { data: profile } = useSuspenseQuery({ queryKey: ["sim-profile"], queryFn: async () => {
    const { data } = await supabase.auth.getUser(); return data.user ? loadProfile(data.user.id) : null;
  } });
  const loadTasks = useServerFn(getSimulatorTasks);
  const submit = useServerFn(submitSimulator);
  const exams: Exam[] = profile?.exams ?? [];
  const [exam, setExam] = useState<Exam | null>(null);
  const [tasks, setTasks] = useState<SimTask[][] | null>(null);
  const [answers, setAnswers] = useState<Record<string, SimAnswer>>({});
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(TOTAL);
  const [part, setPart] = useState(0);
  const [spent, setSpent] = useState([0, 0, 0]);
  const [result, setResult] = useState<Result | null>(null);
  const start = useMutation({ mutationFn: (selected: Exam) => loadTasks({ data: { subject: selected.subject, level: selected.level } }), onSuccess: (t) => { setTasks(t); if (t.every((p) => !p.length)) return; setAnswers({}); setLeft(TOTAL); setSpent([0, 0, 0]); setPart(0); setResult(null); document.documentElement.requestFullscreen?.().catch(() => {}); setRunning(true); } });
  const finishM = useMutation({ mutationFn: submit, onSuccess: (r) => { setResult(r); document.fullscreenElement && document.exitFullscreen?.().catch(() => {}); } });

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => { setLeft((l) => Math.max(0, l - 1)); setSpent((s) => s.map((v, i) => (i === part ? v + 1 : v))); }, 1000);
    return () => clearInterval(t);
  }, [running, part]);

  const finish = () => {
    if (!tasks || !exam) return; setRunning(false);
    finishM.mutate({ data: { subject: exam.subject, level: exam.level, seconds: spent.map((s) => Math.min(10800, s)), parts: tasks.map((p) => p.map((t) => answers[t.id] ?? { taskId: t.id, answer: "" })) } });
  };
  const quit = () => {
    if (!window.confirm("Iziet no eksāmena? Atbildes netiks saglabātas.")) return;
    setRunning(false); setTasks(null); setAnswers({});
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  useEffect(() => { if (running && left === 0) finish(); }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!profile) return <SignInToStudy />;
  const set = (t: SimTask, patch: Partial<SimAnswer>) => setAnswers((a) => ({ ...a, [t.id]: { taskId: t.id, answer: "", ...a[t.id], ...patch } }));

  if (result && exam) return <Results result={result} exam={exam} onAgain={() => setResult(null)} />;
  if (finishM.isPending) return <div className="grid min-h-screen place-items-center"><p className="text-muted-foreground">Vērtē atbildes…</p></div>;

  if (!running) {
    const empty = tasks && tasks.every((p) => !p.length);
    return (
      <AppShell><div className="grid place-items-center md:py-8">
        <div className="card-surface w-full max-w-lg p-8 text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">Valsts pārbaudes darbs</p>
          <h1 className="mt-2 text-2xl font-semibold">CE simulators</h1>
          <p className="mt-2 text-muted-foreground">180 minūtes · 3 CE daļas · līdz 10 uzdevumiem katrā. Izvēlies eksāmenu no sava profila.</p>
          {!exams.length && <p className="mt-6 text-sm text-muted-foreground">Profilā vēl nav izvēlēts neviens eksāmens. <Link to="/profils" className="font-semibold underline underline-offset-4">Izvēlēties eksāmenus</Link></p>}
          <div className="mt-6 grid gap-2 text-left">
            {exams.map((e) => (
              <button key={e.subject} onClick={() => { setExam(e); setTasks(null); start.reset(); finishM.reset(); }} aria-pressed={exam?.subject === e.subject} className={`rounded-md border p-3 text-sm transition-colors duration-150 ${exam?.subject === e.subject ? "border-foreground bg-primary-soft" : "bg-card"}`}>
                <div className="font-semibold">{e.subject}</div><div className="text-xs text-muted-foreground">{e.level}</div>
              </button>
            ))}
          </div>
          {empty && <p className="mt-4 text-sm text-primary-strong">Šim priekšmetam vēl nav apstiprinātu uzdevumu.</p>}
          {(start.error || finishM.error) && <p role="alert" className="mt-4 text-sm text-destructive">{(start.error ?? finishM.error)?.message}</p>}
          {finishM.isError && tasks && !empty && <Button variant="outline" className="mt-3" onClick={finish}>Mēģināt iesniegt vēlreiz</Button>}
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline"><Link to="/">Atpakaļ</Link></Button>
            <Button variant="cta" disabled={!exam || start.isPending} onClick={() => exam && start.mutate(exam)}>{start.isPending ? "Ielādē…" : "Sākt eksāmenu"}</Button>
          </div>
        </div>
      </div></AppShell>
    );
  }

  const list = tasks?.[part] ?? [];
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b-2 border-foreground bg-card px-4 py-3 md:px-6">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Valsts pārbaudes darbs</div>
            <div className="truncate font-display font-semibold">{exam?.subject} · {exam ? levelLabel(exam.level) : ""}</div>
          </div>
          <div className="flex items-center gap-2">
            <span role="timer" className={`font-mono text-xl font-bold tabular-nums ${left < 900 ? "text-destructive" : ""}`}>{fmt(left)}</span>
            <Button variant="cta" size="sm" onClick={finish}><Flag /> Iesniegt</Button>
            <Button variant="ghost" size="icon" onClick={quit} aria-label="Iziet bez iesniegšanas"><X /></Button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-5xl gap-6 p-6 md:grid-cols-[200px_1fr]">
        <nav className="space-y-2">
          {PARTS.map((p, i) => (
            <button key={p.name} onClick={() => setPart(i)} aria-pressed={i === part} className={`w-full rounded-md border p-3 text-left text-sm transition-colors duration-150 ${i === part ? "border-foreground bg-primary-soft" : "bg-card"}`}>
              <div className="font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.desc} · {tasks?.[i]?.length ?? 0} uzd.</div>
            </button>
          ))}
        </nav>
        <div className="space-y-4">
          {!list.length && <p className="card-surface p-5 text-muted-foreground">Šajā daļā uzdevumu nav.</p>}
          {list.map((t, i) => {
            const a = answers[t.id]; const opts = strings(t.options);
            return (
              <TaskSheet key={t.id} n={i + 1} points={t.points} part={part + 1} extra={t.topic}>
                <div className="mt-2 whitespace-pre-line font-medium">{t.question}</div>
                {t.type === "mc" && opts.length ? (
                  <Choices className="mt-4" options={opts} value={a?.answer} onPick={(o) => set(t, { answer: o })} />
                ) : (
                  <textarea aria-label="Tava atbilde" rows={t.type === "open" ? 5 : 2} value={a?.answer ?? ""} onChange={(e) => set(t, { answer: e.target.value })} className="mt-4 w-full rounded-md border bg-card p-3 outline-hidden focus:border-foreground" placeholder="Tava atbilde…" />
                )}
                {t.type === "open" && <label className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">Pašvērtējums:
                  <select value={a?.selfPoints ?? 0} onChange={(e) => set(t, { selfPoints: Number(e.target.value) })} className="rounded-lg border bg-background p-1">
                    {Array.from({ length: t.points + 1 }, (_, p) => <option key={p} value={p}>{p} no {t.points} p.</option>)}
                  </select></label>}
              </TaskSheet>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Results({ result, exam, onAgain }: { result: Result; exam: Exam; onAgain: () => void }) {
  const explain = useServerFn(explainTask);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const m = useMutation({ mutationFn: (x: { taskId: string; answer: string }) => explain({ data: x }), onSuccess: (r, x) => setTexts((t) => ({ ...t, [x.taskId]: r.text })) });
  const total = result.seconds.reduce((a, b) => a + b, 0);
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="card-surface p-8 text-center">
          <p className="text-sm font-semibold text-primary-strong">{exam.subject} · {exam.level}</p>
          <GradeMark className="mt-4 h-28 w-28 text-3xl">{result.score}%</GradeMark>
          <p className="mt-1 text-muted-foreground">Kopējais rezultāts · {fmt(total)}</p>
        </div>
        <div className="card-surface p-6">
          <div className="flex items-center gap-2 font-semibold text-primary-strong"><Bot className="h-5 w-5" /> Rezultāts pa daļām</div>
          <div className="mt-4 space-y-4">
            {PARTS.map((p, i) => (
              <div key={p.name} className="text-sm">
                <div className="mb-2 flex justify-between font-mono"><span>{p.name} · {fmt(result.seconds[i] ?? 0)}</span><b>{result.partScores[i] ?? 0}%</b></div>
                <Squares pct={result.partScores[i] ?? 0} label={`${p.name}: ${result.partScores[i] ?? 0}%`} />
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface p-6">
          <h2 className="font-bold">Kļūdas ({result.mistakes.length})</h2>
          {!result.mistakes.length && <p className="mt-2 text-muted-foreground">Kļūdu nav. Lieliski!</p>}
          <ul className="mt-4 space-y-4">
            {result.mistakes.map((x) => (
              <li key={x.taskId} className="rounded-xl border p-4 text-sm">
                <div className="whitespace-pre-line font-medium">{x.question}</div>
                <div className="mt-2 text-muted-foreground">Tava atbilde: {x.answer || "(nav)"}</div>
                <div className="text-muted-foreground">Pareizā atbilde: <b className="text-foreground">{x.correct}</b></div>
                {texts[x.taskId] ? <p className="mt-3 whitespace-pre-line rounded-sm border border-teal bg-teal-soft p-3">{texts[x.taskId]}</p> :
                  <Button variant="outline" size="sm" className="mt-3" disabled={m.isPending && m.variables?.taskId === x.taskId} onClick={() => m.mutate({ taskId: x.taskId, answer: x.answer })}><Sparkles /> {m.isPending && m.variables?.taskId === x.taskId ? "Domā…" : "Paskaidro"}</Button>}
              </li>
            ))}
          </ul>
          {m.error && <p className="mt-3 text-sm text-destructive">{m.error.message}</p>}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onAgain}>Vēlreiz</Button>
          <Button asChild variant="cta" className="flex-1"><Link to="/">Uz paneli</Link></Button>
        </div>
      </div>
    </AppShell>
  );
}
