import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Swords, Zap } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { learningQuery } from "@/lib/learning-query";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { startDuel, finishDuel, duelHistory } from "@/lib/duels.functions";
import { DUEL_SECONDS, type DuelResult } from "@/lib/duels";
import { GradeMark, TaskSheet } from "@/components/exam-ui";
import { TaskInput } from "@/components/TaskInput";
import { isAutoGraded, isComplete } from "@/lib/answer-check";

export const Route = createFileRoute("/dueli")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "1v1 Dueļi — ēnas dueļi ar citiem skolēniem | Examio" },
      { name: "description", content: "Ātrās 5 minūšu viktorīnas pret klasesbiedriem. Nopelni XP un kāp līderu tabulā." },
      { property: "og:title", content: "1v1 Dueļi | Examio" },
      { property: "og:description", content: "5 minūšu viktorīnas pret klasesbiedriem." },
    ],
  }),
  component: Duels,
});

function Duels() {
  return (
    <AppShell>
      <PageTitle title="1v1 Dueļi" sub="5 jautājumi · 5 minūtes. Uzvarētājs saņem +20 XP." />
      <LearningBoundary><DuelArena /></LearningBoundary>
    </AppShell>
  );
}

type Started = Awaited<ReturnType<typeof startDuel>>;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function DuelArena() {
  const { data } = useSuspenseQuery(learningQuery);
  const client = useQueryClient();
  const subjects = [...new Set((data?.tasks ?? []).filter((t) => isAutoGraded(t.type)).map((t) => t.subject))].sort();
  const mine = ((data?.profile.exams as { subject?: string }[] | undefined) ?? []).map((e) => e.subject).filter((s): s is string => !!s && subjects.includes(s));
  const [subject, setSubject] = useState(mine[0] ?? subjects[0] ?? "");
  const [duel, setDuel] = useState<Started | null>(null);
  const [qi, setQi] = useState(0);
  const [shortAnswer, setShortAnswer] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [time, setTime] = useState(DUEL_SECONDS);
  const [result, setResult] = useState<DuelResult | null>(null);
  const startFn = useServerFn(startDuel);
  const finishFn = useServerFn(finishDuel);
  const start = useMutation({ mutationFn: (v: { data: { subject: string } }) => startFn(v), onSuccess: (d) => { finish.reset(); setDuel(d); setQi(0); setShortAnswer(""); setAnswers({}); setTime(DUEL_SECONDS); setResult(null); } });
  const finish = useMutation({ mutationFn: (v: { data: { duelId: string; answers: Record<string, string> } }) => finishFn(v), onSuccess: (r) => { setResult(r); setDuel(null); client.invalidateQueries({ queryKey: ["learning"] }); client.invalidateQueries({ queryKey: ["duel-history"] }); } });
  const submit = (a: Record<string, string>) => { if (duel && !finish.isPending) finish.mutate({ data: { duelId: duel.id, answers: a } }); };

  useEffect(() => {
    if (!duel || finish.isPending) return;
    const t = setInterval(() => setTime((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [duel, finish.isPending]);
  useEffect(() => { if (duel && time === 0 && !finish.isError) submit(answers); }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <SignInToStudy />;
  const q = duel?.questions[qi];
  const pick = (o: string) => {
    if (!duel || !q) return;
    const next = { ...answers, [q.id]: o }; setAnswers(next); setShortAnswer("");
    if (qi + 1 >= duel.questions.length) submit(next); else setQi(qi + 1);
  };
  const subjectSelect = (
    <div className="mx-auto mt-6 max-w-xs">
      <label htmlFor="duel-subject" className="text-sm font-semibold">Priekšmets</label>
      <select id="duel-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-xl border bg-background p-3">
        {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="card-surface p-6">
        {!duel && !result && (
          <div className="py-8 text-center">
            <div className="mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"><Page name="Tu" mark="?" /><Swords className="h-8 w-8 text-muted-foreground" /><Page name="Pretinieks" mark="?" /></div>
            <p className="mt-4 text-sm text-muted-foreground">Pretinieks ir cita skolēna iepriekšējais rezultāts šajā priekšmetā. Ja tāda vēl nav, spēlēsi pret botu.</p>
            {subjects.length ? subjectSelect : <p className="mt-6 text-muted-foreground">Vēl nav testa jautājumu.</p>}
            {start.error && <p className="mt-4 text-sm text-destructive">{start.error.message}</p>}
            <Button variant="cta" size="lg" className="mt-8" disabled={!subject || start.isPending} onClick={() => start.mutate({ data: { subject } })}><Zap /> {start.isPending ? "Meklē pretinieku…" : "Sākt dueli"}</Button>
          </div>
        )}
        {duel && q && (
          <div>
            <div className="flex items-center justify-between">
              <div><div className="text-xs text-muted-foreground">Tu</div><div className="font-semibold">{subject}</div></div>
              <span role="timer" className="font-mono text-xl font-bold tabular-nums">{mmss(time)}</span>
              <div className="text-right"><div className="text-xs text-muted-foreground">{duel.opponent.kind === "bot" ? "Pretinieks" : "Ēnas duelis"}</div><div className="font-semibold">{duel.opponent.name}{duel.opponent.kind === "bot" && <span className="ml-1 rounded-sm border px-1.5 py-0.5 font-mono text-xs">Bots</span>}</div></div>
            </div>
            {finish.isPending ? <p className="py-16 text-center text-muted-foreground">Vērtē atbildes…</p> :
            <TaskSheet key={qi} className="page-turn mt-6" n={qi + 1} extra={`no ${duel.questions.length}`} type={q.type}>
              {q.type !== "cloze" && <h2 className="mt-3 whitespace-pre-line font-sans text-lg font-medium">{q.question}</h2>}
              {q.type === "mc" ? <TaskInput className="mt-5" preshuffled task={q} value="" onChange={pick} /> :
                <form className="mt-5 space-y-3" onSubmit={e => { e.preventDefault(); if (isComplete(q, shortAnswer)) pick(shortAnswer); }}>
                  <TaskInput preshuffled autoFocus task={q} value={shortAnswer} onChange={setShortAnswer} />
                  <Button type="submit" variant="cta" disabled={!isComplete(q, shortAnswer)}>Iesniegt atbildi</Button>
                </form>}
            </TaskSheet>}
            {finish.error && <p className="mt-4 text-sm text-destructive">{finish.error.message}</p>}
          </div>
        )}
        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="py-6 text-center">
            <h2 className="text-2xl font-semibold">{result.outcome === "win" ? "Uzvara!" : result.outcome === "draw" ? "Neizšķirts" : "Nākamreiz!"}</h2>
            <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
              <Page name="Tu" mark={`${result.score}/5`} note={mmss(result.seconds)} />
              <Page name={`${result.opponentName}${result.opponentKind === "bot" ? " (Bots)" : ""}`} mark={`${result.opponentScore}/5`} note={mmss(result.opponentSeconds)} />
            </div>
            <p className="mt-4 font-mono font-bold text-primary-strong">+{result.xpEarned} XP</p>
            {result.mistakes.length > 0 && <ul className="mx-auto mt-6 max-w-lg space-y-3 text-left text-sm">
              {result.mistakes.map((m) => <li key={m.taskId} className="rounded-xl border p-3"><div className="font-medium">{m.question}</div><div className="mt-1 text-muted-foreground">Tava atbilde: {m.answer || "(nav)"} · Pareizi: <b className="text-foreground">{m.correct}</b>{(m.partsTotal ?? 1) > 1 && <span className="font-mono text-xs"> · pareizi {m.partsCorrect ?? 0} no {m.partsTotal}</span>}</div></li>)}
            </ul>}
            <Button variant="cta" className="mt-6" onClick={() => setResult(null)}>Revanšs</Button>
          </motion.div>
        )}
      </section>
      <div className="space-y-6"><History /><RealLeaders /></div>
    </div>
  );
}

function History() {
  const { data } = useSuspenseQuery({ queryKey: ["duel-history"], queryFn: () => duelHistory() });
  const label = { win: "Uzvara", loss: "Zaudējums", draw: "Neizšķirts" } as Record<string, string>;
  return <aside className="card-surface h-fit p-5"><h3 className="font-bold">Pēdējie dueļi</h3>
    {!data.length ? <p className="mt-3 text-sm text-muted-foreground">Vēl nav neviena dueļa.</p> :
    <ol className="mt-4 space-y-3 text-sm">{data.map((d) => (
      <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0"><div className="truncate font-medium">{d.subject} · pret {d.opponent_name}{d.opponent_kind === "bot" ? " (Bots)" : ""}</div><div className="text-xs text-muted-foreground">{d.score}:{d.opponent_score} · {d.finished_at ? new Date(d.finished_at).toLocaleDateString("lv") : ""}</div></div>
        <div className={`shrink-0 text-right font-semibold ${d.outcome === "win" ? "text-primary-strong" : "text-muted-foreground"}`}>{label[d.outcome ?? ""] ?? ""}{d.xp_awarded ? ` +${d.xp_awarded}` : ""}</div>
      </li>))}</ol>}
  </aside>;
}

// one player's "exam page" with the teacher's grade in a red circle
function Page({ name, mark, note }: { name: string; mark: string; note?: string }) {
  return (
    <div className="paper-grid min-w-0 rounded-md border bg-card p-4 text-center">
      <div className="truncate font-display font-semibold">{name}</div>
      <GradeMark className="mt-2">{mark}</GradeMark>
      {note && <div className="mt-1 font-mono text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}

function RealLeaders() {
  const { data } = useSuspenseQuery(learningQuery);
  const leaders = data?.leaders ?? [];
  if (leaders.length < 5) return null;
  return <aside className="card-surface h-fit p-5"><h3 className="font-bold">Līderu tabula</h3><ol className="mt-4 space-y-2 text-sm">{leaders.map((u, i) => <li key={i} className="flex justify-between"><span>{i + 1}. {u.name}</span><b>{u.xp} XP</b></li>)}</ol></aside>;
}
