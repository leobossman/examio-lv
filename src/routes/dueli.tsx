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
  const subjects = [...new Set((data?.tasks ?? []).filter((t) => (t.type === "mc" || t.type === "short")).map((t) => t.subject))].sort();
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
  const start = useMutation({ mutationFn: (v: { data: { subject: string } }) => startFn(v), onSuccess: (d) => { setDuel(d); setQi(0); setAnswers({}); setTime(DUEL_SECONDS); setResult(null); } });
  const finish = useMutation({ mutationFn: (v: { data: { duelId: string; answers: Record<string, string> } }) => finishFn(v), onSuccess: (r) => { setResult(r); setDuel(null); client.invalidateQueries({ queryKey: ["learning"] }); client.invalidateQueries({ queryKey: ["duel-history"] }); } });
  const submit = (a: Record<string, string>) => { if (duel && !finish.isPending) finish.mutate({ data: { duelId: duel.id, answers: a } }); };

  useEffect(() => {
    if (!duel || finish.isPending) return;
    const t = setInterval(() => setTime((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [duel, finish.isPending]);
  useEffect(() => { if (duel && time === 0) submit(answers); }); // eslint-disable-line react-hooks/exhaustive-deps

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
            <div className="flex items-center justify-center gap-6"><Avatar n="Tu" /><Swords className="h-10 w-10 text-accent" /><Avatar n="?" /></div>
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
              <span className="font-display text-xl font-bold text-accent">{mmss(time)}</span>
              <div className="text-right"><div className="text-xs text-muted-foreground">{duel.opponent.kind === "bot" ? "Pretinieks" : "Ēnas duelis"}</div><div className="font-semibold">{duel.opponent.name}{duel.opponent.kind === "bot" && <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs">🤖 Bots</span>}</div></div>
            </div>
            {finish.isPending ? <p className="py-16 text-center text-muted-foreground">Vērtē atbildes…</p> :
            <motion.div key={qi} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
              <div className="text-sm text-muted-foreground">Jautājums {qi + 1}/{duel.questions.length}</div>
              <h2 className="mt-2 whitespace-pre-line text-xl font-bold">{q.question}</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {q.type === "mc" ? q.options.map((o) => <Button key={o} variant="outline" onClick={() => pick(o)} className="h-auto whitespace-normal p-4 text-left">{o}</Button>) : <form className="col-span-full space-y-3" onSubmit={e => { e.preventDefault(); if (shortAnswer.trim()) pick(shortAnswer); }}><label htmlFor="duel-answer" className="text-sm font-semibold">Tava atbilde</label><input id="duel-answer" autoComplete="off" value={shortAnswer} onChange={e => setShortAnswer(e.target.value)} className="w-full rounded-xl border bg-background p-3" /><Button type="submit" variant="cta" disabled={!shortAnswer.trim()}>Iesniegt atbildi</Button></form>}
              </div>
            </motion.div>}
            {finish.error && <p className="mt-4 text-sm text-destructive">{finish.error.message}</p>}
          </div>
        )}
        {result && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-6 text-center">
            <div className="text-5xl">{result.outcome === "win" ? "🏆" : "💪"}</div>
            <h2 className="mt-4 text-2xl font-bold">{result.outcome === "win" ? "Uzvara!" : result.outcome === "draw" ? "Neizšķirts" : "Nākamreiz!"}</h2>
            <p className="mt-2 text-muted-foreground">Tu: {result.score}/5 · {mmss(result.seconds)} — {result.opponentName}{result.opponentKind === "bot" ? " (Bots)" : ""}: {result.opponentScore}/5 · {mmss(result.opponentSeconds)}</p>
            <p className="mt-1 font-semibold text-primary-strong">+{result.xpEarned} XP</p>
            {result.mistakes.length > 0 && <ul className="mx-auto mt-6 max-w-lg space-y-3 text-left text-sm">
              {result.mistakes.map((m) => <li key={m.taskId} className="rounded-xl border p-3"><div className="font-medium">{m.question}</div><div className="mt-1 text-muted-foreground">Tava atbilde: {m.answer || "(nav)"} · Pareizi: <b className="text-foreground">{m.correct}</b></div></li>)}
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

function Avatar({ n }: { n: string }) {
  return <div className="text-center"><div className="grid h-20 w-20 place-items-center rounded-full bg-brand font-display text-xl font-bold text-primary-foreground">{n[0]}</div><div className="mt-2 font-semibold">{n}</div></div>;
}
function Score({ n, s }: { n: string; s: number }) {
  return <div><div className="text-xs text-muted-foreground">{n}</div><div className="font-display text-2xl font-bold">{s}</div></div>;
}

function RealLeaders() {
  const { data } = useSuspenseQuery(learningQuery);
  const leaders = data?.leaders ?? [];
  if (leaders.length < 5) return null;
  return <aside className="card-surface h-fit p-5"><h3 className="font-bold">Līderu tabula</h3><ol className="mt-4 space-y-2 text-sm">{leaders.map((u, i) => <li key={i} className="flex justify-between"><span>{i + 1}. {u.name}</span><b>{u.xp} XP</b></li>)}</ol></aside>;
}
