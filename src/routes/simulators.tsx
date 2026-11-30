import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Clock, Flag, X, Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { supabase } from "@/integrations/supabase/client";
import { loadProfile, type Exam } from "@/lib/profile";
import { catalogFor } from "@/lib/exam-catalog";
import { strings } from "@/lib/learning";
import { explainTask } from "@/lib/learning.functions";
import { getSimulatorTasks, submitSimulator } from "@/lib/simulator.functions";
import type { SimTask, SimAnswer } from "@/lib/simulator";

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
  const exams: Exam[] = profile?.exams?.length ? profile.exams : catalogFor(profile?.grade).subjects.map((s) => ({ subject: s, level: catalogFor(profile?.grade).levels[0] ?? "" }));
  const [exam, setExam] = useState<Exam | null>(null);
  const [tasks, setTasks] = useState<SimTask[][] | null>(null);
  const [answers, setAnswers] = useState<Record<string, SimAnswer>>({});
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(TOTAL);
  const [part, setPart] = useState(0);
  const [spent, setSpent] = useState([0, 0, 0]);
  const [result, setResult] = useState<Result | null>(null);
  const start = useMutation({ mutationFn: (subject: string) => loadTasks({ data: { subject } }), onSuccess: (t) => { setTasks(t); setAnswers({}); setLeft(TOTAL); setSpent([0, 0, 0]); setPart(0); setResult(null); document.documentElement.requestFullscreen?.().catch(() => {}); setRunning(true); } });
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
  useEffect(() => { if (running && left === 0) finish(); }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!profile) return <SignInToStudy />;
  const set = (t: SimTask, patch: Partial<SimAnswer>) => setAnswers((a) => ({ ...a, [t.id]: { taskId: t.id, answer: "", ...a[t.id], ...patch } }));

  if (result) return <Results result={result} exam={exam!} onAgain={() => setResult(null)} />;
  if (finishM.isPending) return <div className="grid min-h-screen place-items-center"><p className="text-muted-foreground">Vērtē atbildes…</p></div>;

  if (!running) {
    const empty = tasks && tasks.every((p) => !p.length);
    return (
      <div className="grid min-h-screen place-items-center bg-background p-6">
        <div className="card-surface w-full max-w-lg p-8 text-center">
          <Clock className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-4 text-2xl font-bold">CE simulators</h1>
          <p className="mt-2 text-muted-foreground">180 minūtes · 3 daļas pēc grūtības · līdz 10 uzdevumiem katrā. Izvēlies eksāmenu no sava profila.</p>
          <div className="mt-6 grid gap-2 text-left">
            {exams.map((e) => (
              <button key={e.subject} onClick={() => setExam(e)} className={`rounded-xl border p-3 text-sm ${exam?.subject === e.subject ? "border-primary bg-primary-soft" : "bg-card"}`}>
                <div className="font-semibold">{e.subject}</div><div className="text-xs text-muted-foreground">{e.level}</div>
              </button>
            ))}
          </div>
          {empty && <p className="mt-4 text-sm text-accent">Šim priekšmetam vēl nav apstiprinātu uzdevumu.</p>}
          {(start.error || finishM.error) && <p className="mt-4 text-sm text-destructive">{(start.error ?? finishM.error)!.message}</p>}
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline"><Link to="/">Atpakaļ</Link></Button>
            <Button variant="cta" disabled={!exam || start.isPending} onClick={() => exam && start.mutate(exam.subject)}>{start.isPending ? "Ielādē…" : "Sākt eksāmenu"}</Button>
          </div>
        </div>
      </div>
    );
  }

  const list = tasks?.[part] ?? [];
  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b bg-card px-6 py-3">
        <div className="text-sm font-semibold">{exam?.subject} CE · {exam?.level}</div>
        <div className={`font-display text-xl font-bold ${left < 900 ? "text-accent" : ""}`}>{fmt(left)}</div>
        <div className="flex gap-2">
          <Button variant="cta" size="sm" onClick={finish}><Flag /> Iesniegt</Button>
          <Button variant="ghost" size="icon" onClick={finish} aria-label="Iziet"><X /></Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-5xl gap-6 p-6 md:grid-cols-[200px_1fr]">
        <nav className="space-y-2">
          {PARTS.map((p, i) => (
            <button key={p.name} onClick={() => setPart(i)} className={`w-full rounded-xl border p-3 text-left text-sm ${i === part ? "border-primary bg-primary-soft" : "bg-card"}`}>
              <div className="font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.desc} · {tasks?.[i]?.length ?? 0} uzd.</div>
            </button>
          ))}
        </nav>
        <div className="space-y-4">
          {!list.length && <p className="card-surface p-5 text-muted-foreground">Šajā daļā uzdevumu nav.</p>}
          {list.map((t, i) => {
            const a = answers[t.id]; const opts = strings(t.options);
            return (
              <div key={t.id} className="card-surface p-5">
                <div className="text-xs font-semibold text-muted-foreground">{i + 1}. uzdevums · {t.topic} · {t.points} p.</div>
                <div className="mt-1 whitespace-pre-line font-medium">{t.question}</div>
                {t.type === "mc" && opts.length ? (
                  <div className="mt-3 grid gap-2">{opts.map((o) => (
                    <button key={o} onClick={() => set(t, { answer: o })} className={`rounded-lg border p-3 text-left text-sm ${a?.answer === o ? "border-primary bg-primary-soft" : "bg-background"}`}>{o}</button>
                  ))}</div>
                ) : (
                  <textarea rows={t.type === "open" ? 5 : 2} value={a?.answer ?? ""} onChange={(e) => set(t, { answer: e.target.value })} className="mt-3 w-full rounded-lg border bg-background p-3 outline-none focus:ring-2 focus:ring-ring" placeholder="Tava atbilde…" />
                )}
                {t.type === "open" && <label className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">Pašvērtējums:
                  <select value={a?.selfPoints ?? 0} onChange={(e) => set(t, { selfPoints: Number(e.target.value) })} className="rounded-lg border bg-background p-1">
                    {Array.from({ length: t.points + 1 }, (_, p) => <option key={p} value={p}>{p} no {t.points} p.</option>)}
                  </select></label>}
              </div>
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
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="card-surface p-8 text-center">
          <p className="text-sm font-semibold text-primary-strong">{exam.subject} · {exam.level}</p>
          <div className="mt-2 font-display text-6xl font-bold">{result.score}%</div>
          <p className="mt-1 text-muted-foreground">Kopējais rezultāts · {fmt(total)}</p>
        </div>
        <div className="card-surface p-6">
          <div className="flex items-center gap-2 font-semibold text-primary"><Bot className="h-5 w-5" /> Rezultāts pa daļām</div>
          <div className="mt-4 space-y-4">
            {PARTS.map((p, i) => (
              <div key={p.name} className="text-sm">
                <div className="mb-1 flex justify-between"><span>{p.name} · {fmt(result.seconds[i] ?? 0)}</span><b>{result.partScores[i] ?? 0}%</b></div>
                <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${result.partScores[i] ?? 0}%` }} /></div>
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
                {texts[x.taskId] ? <p className="mt-3 whitespace-pre-line rounded-lg bg-primary-soft p-3">{texts[x.taskId]}</p> :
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
    </div>
  );
}
