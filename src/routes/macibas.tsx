import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { catalogFor } from "@/lib/exam-catalog";
import { saveAttempt, explainTask } from "@/lib/learning.functions";
import { strings, type LearningTask, type AttemptResult } from "@/lib/learning";
import { learningQuery } from "@/lib/learning-query";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { motion, useMotionValue, useTransform, AnimatePresence, type PanInfo } from "framer-motion";
import { Bot, Send, Check, X, RotateCcw, Mic, Sparkles, ChevronLeft, BookOpen, Calculator, Languages, Atom, FlaskConical, Leaf, Landmark, Users, Globe, Palette, PenTool, Code, type LucideIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { flashcards } from "@/lib/data";
import { FocusTimer } from "@/components/HeaderTools";
import { examSelections } from "@/lib/task-scope";
import { checkAnswer, earnedPoints, isComplete, readableAnswer } from "@/lib/answer-check";
import { TaskInput } from "@/components/TaskInput";
import { openTutor } from "@/lib/tutor-store";
import { Cover, DrawCheck, Squares, TaskSheet } from "@/components/exam-ui";

type StudySearch = { prieksmets?: string; skats?: "eseja" | "kartites"; tema?: string };

export const Route = createFileRoute("/macibas")({
  validateSearch: (s: Record<string, unknown>): StudySearch => {
    const out: StudySearch = {};
    const subject = s["prieksmets"], view = s["skats"], topic = s["tema"];
    if (typeof subject === "string" && subject) out.prieksmets = subject;
    if (view === "eseja" || view === "kartites") out.skats = view;
    if (typeof topic === "string" && topic) out.tema = topic;
    return out;
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Mācības — eksāmenu uzdevumi | Examio" },
      { name: "description", content: "Risina eksāmenu uzdevumus un seko savam mācību progresam." },
      { property: "og:title", content: "Mācības | Examio" },
      { property: "og:description", content: "Eksāmenu uzdevumi, saglabāti mēģinājumi un mācību progress." },
    ],
  }),
  component: () => <LearningBoundary><Study /></LearningBoundary>,
});

type Score = { label: string; got: number; max: number }[];

function gradeEssay(text: string): { scores: Score; note: string } {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const paras = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const c = Math.min(10, Math.round(words / 25));
  const s = Math.min(8, paras * 2);
  const errors = (text.match(/ ,|\s{2,}|\bi\b/g) || []).length;
  const p = Math.max(0, 7 - errors);
  return {
    scores: [
      { label: "Satura atklāsme", got: c, max: 10 },
      { label: "Teksta uzbūve", got: s, max: 8 },
      { label: "Pareizrakstība", got: p, max: 7 },
    ],
    note: words < 150
      ? `Teksts ir ${words} vārdus garš — CE prasa vismaz 200. Izvērs argumentus ar piemēriem.`
      : `Labs apjoms (${words} vārdi). Strukturē ievadu, ${paras < 3 ? "sadali tekstu vismaz 3 rindkopās" : "argumentus un nobeigumu skaidrāk"}.`,
  };
}

const ESSAY_SUBJECTS = ["Latviešu valoda", "Angļu valoda", "Vēsture", "Sociālās zinības"];

const ICONS: Record<string, LucideIcon> = {
  "Matemātika": Calculator, "Latviešu valoda": BookOpen, "Angļu valoda": Languages, "Fizika": Atom, "Ķīmija": FlaskConical,
  "Bioloģija": Leaf, "Vēsture": Landmark, "Sociālās zinības": Users, "Ģeogrāfija": Globe, "Kultūra un māksla": Palette,
  "Dizains un tehnoloģijas": PenTool, "Programmēšana": Code,
};


function Study() {
  const { data: learning } = useSuspenseQuery(learningQuery);
  const grade = learning?.profile?.grade ?? "";
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const cat = catalogFor(grade);
  const mine = learning ? cat.subjects.filter(s => examSelections(learning.profile.exams).some(e => e.subject === s)) : [];
  const subject = search.prieksmets && mine.includes(search.prieksmets) ? search.prieksmets : null;
  const cardsMode = search.skats === "kartites";
  const setSubject = (next: string | null) => navigate({ to: ".", search: next ? { prieksmets: next, ...(search.skats ? { skats: search.skats } : {}) } : cardsMode ? { skats: "kartites" } : {} });
  const setTab = (tab: "uzdevumi" | "eseja" | "kartites") => navigate({ to: ".", replace: true, search: { ...(subject ? { prieksmets: subject } : {}), ...(tab === "uzdevumi" ? {} : { skats: tab }) } });
  const tasks = (learning?.tasks ?? []).filter((t) => t.grades.includes(grade));
  const solved = new Set((learning?.attempts ?? []).filter((a) => a.correct).map((a) => a.task_id));
  const pct = (list: LearningTask[]) => list.length ? Math.round(list.filter((t) => solved.has(t.id)).length / list.length * 100) : 0;
  const build = (topic: string) => {
    const level = learning?.profile.starting_difficulty ?? 1;
    const pool = tasks.filter((t) => t.subject === subject && t.topic === topic).sort((a, b) => Math.abs(a.difficulty - level) - Math.abs(b.difficulty - level));
    const open = pool.filter((t) => !solved.has(t.id));
    // every task in the topic is solved: repeat them as practice, checked here without saving a second attempt
    return pool.length ? { topic, tasks: (open.length ? open : pool).slice(0, 10), practice: !open.length } : null;
  };
  // a "tema" in the URL (the dashboard's "Sākt") opens that topic's session straight away
  const [session, setSession] = useState<{ topic: string; tasks: LearningTask[]; practice: boolean } | null>(() => search.tema ? build(search.tema) : null);
  if (!learning) return <AppShell><SignInToStudy /></AppShell>;
  const start = (topic: string) => setSession(build(topic));
  const close = () => { setSession(null); if (search.tema) navigate({ to: ".", replace: true, search: subject ? { prieksmets: subject } : {} }); };
  if (session && subject) return <Session subject={subject} topic={session.topic} tasks={session.tasks} practice={session.practice}
    onClose={close} onAgain={() => start(session.topic)} />;

  return (
    <AppShell>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {subject ? <button onClick={() => setSubject(null)} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-strong"><ChevronLeft className="h-4 w-4" /> Visi priekšmeti</button> : null}
          <h1 className="text-2xl font-bold md:text-3xl">{subject ?? (cardsMode ? "Kartītes" : "Mācības")}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>{cat.label}</span>
          </div>
        </div>
        <FocusTimer />
      </div>
      {subject ? <SubjectView tab={search.skats ?? "uzdevumi"} setTab={setTab} subject={subject} tasks={tasks.filter((t) => t.subject === subject)} pct={pct} onStart={start} />
        : !mine.length ? <div className="card-surface p-6"><p className="text-muted-foreground">Profilā vēl nav izvēlēts neviens eksāmens.</p><Button asChild className="mt-4"><Link to="/profils">Izvēlēties eksāmenus</Link></Button></div>
        : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mine.map((s) => {
            const list = tasks.filter((t) => t.subject === s);
            const Icon = ICONS[s] ?? BookOpen;
            const topics = new Set(list.map((t) => t.topic)).size;
            const cards = flashcards.filter((c) => c.subject === s).length;
            return (
              <button key={s} disabled={cardsMode ? !cards : !list.length} onClick={() => setSubject(s)} className="group block text-left">
                <Cover subject={s} className="h-full transition-colors duration-150 group-enabled:group-hover:border-foreground">
                  <div className="flex items-center gap-3">
                    <Icon className="h-6 w-6 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-lg font-semibold">{s}</span>
                      <span className="text-sm text-muted-foreground">{cardsMode ? (cards ? `${cards} ${cards === 1 ? "kartīte" : "kartītes"}` : "Drīz būs") : list.length ? `${topics} ${topics === 1 ? "tēma" : "tēmas"}` : "Drīz būs"}</span>
                    </span>
                    {list.length > 0 && <span className="font-mono text-sm font-bold">{pct(list)}%</span>}
                  </div>
                  {list.length > 0 && <Squares pct={pct(list)} label={`${pct(list)}% apgūts`} className="mt-4" />}
                </Cover>
              </button>
            );
          })}
        </div>}
    </AppShell>
  );
}

function SubjectView({ subject, tasks, pct, onStart, tab, setTab }: { tab: "uzdevumi" | "eseja" | "kartites"; setTab: (t: "uzdevumi" | "eseja" | "kartites") => void; subject: string; tasks: LearningTask[]; pct: (l: LearningTask[]) => number; onStart: (topic: string) => void }) {
  const essay = ESSAY_SUBJECTS.includes(subject);
  const tabs: [typeof tab, string][] = [["uzdevumi", "Uzdevumi"], ...(essay ? [["eseja", "Eseja"] as [typeof tab, string]] : []), ["kartites", "Kartītes"]];
  const topics = [...new Set(tasks.map((t) => t.topic))];
  return (
    <>
      <div className="mb-6 inline-flex rounded-md border bg-muted p-1 text-sm">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`rounded-sm border px-5 py-2 font-semibold transition-colors duration-150 ${tab === k ? "border-border bg-card" : "border-transparent text-muted-foreground"}`}>{l}</button>
        ))}
      </div>
      {tab === "eseja" && essay ? <Essay subject={subject} /> : tab === "kartites" ? <Cards subject={subject} /> : (
        !topics.length ? <p className="card-surface p-6 text-muted-foreground">Šim priekšmetam un līmenim uzdevumu vēl nav.</p> :
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const list = tasks.filter((t) => t.topic === topic);
            const p = pct(list);
            return (
              <button key={topic} onClick={() => onStart(topic)} className="card-surface p-5 text-left transition-colors duration-150 hover:border-foreground">
                <div className="font-display font-semibold">{topic}</div>
                <div className="mt-1 font-mono text-xs text-muted-foreground">{list.length} uzdevumi · {p}% apgūts</div>
                <Squares pct={p} label={`${p}% apgūts`} className="mt-4" />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

function Session({ subject, topic, tasks, practice, onClose, onAgain }: { subject: string; topic: string; tasks: LearningTask[]; practice: boolean; onClose: () => void; onAgain: () => void }) {
  const [i, setI] = useState(0);
  const [xp, setXp] = useState(0);
  const [right, setRight] = useState(0);
  const done = i >= tasks.length;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 py-4">
        <button onClick={onClose} aria-label="Aizvērt sesiju" className="grid h-10 w-10 shrink-0 place-items-center rounded-md hover:bg-muted"><X /></button>
        <Squares pct={(Math.min(i, tasks.length) / tasks.length) * 100} cells={tasks.length} label="Sesijas progress" className="flex-1" />
        <span className="shrink-0 font-mono text-sm font-bold tabular-nums">{Math.min(i + 1, tasks.length)} no {tasks.length}</span>
      </div>
      {done ? (
        <div className="mx-auto grid w-full max-w-md flex-1 place-items-center px-4 text-center">
          <div>
            <h2 className="mt-4 text-2xl font-bold">Sesija pabeigta!</h2>
            <p className="mt-2 text-muted-foreground">{topic} · {right} no {tasks.length} pareizi</p>
            <div className="mt-6 font-mono text-5xl font-bold tabular-nums text-primary-strong">+{xp} XP</div>
            {practice && <p className="mt-2 text-sm text-muted-foreground">Atkārtošana — šie uzdevumi jau bija atrisināti, tāpēc XP netiek piešķirts.</p>}
            <div className="mt-8 grid gap-3">
              <Button variant="cta" size="lg" className="h-12 rounded-md" onClick={onAgain}><RotateCcw /> Vēlreiz</Button>
              <Button variant="outline" size="lg" className="h-12 rounded-md" onClick={onClose}>Uz tēmām</Button>
            </div>
          </div>
        </div>
      ) : (
        <SessionTask key={tasks[i]!.id} t={tasks[i]!} n={i + 1} subject={subject} practice={practice}
          onNext={(r) => { if (r?.correct) setRight((n) => n + 1); setXp((x) => x + (r?.xpEarned ?? 0)); setI((n) => n + 1); }} />
      )}
    </div>
  );
}

function SessionTask({ t, n, subject, practice, onNext }: { t: LearningTask; n: number; subject: string; practice: boolean; onNext: (r: AttemptResult | null) => void }) {
  const [val, setVal] = useState("");
  const [reveal, setReveal] = useState(false);
  const [selfPoints, setSelfPoints] = useState(0);
  const [started] = useState(() => Date.now());
  const [result, setResult] = useState<AttemptResult | null>(null);
  const client = useQueryClient();
  const submit = useServerFn(saveAttempt);
  const save = useMutation({ mutationFn: submit, onSuccess: (r) => { setResult(r); client.invalidateQueries({ queryKey: ["learning"] }); } });
  const explain = useMutation({ mutationFn: useServerFn(explainTask) });
  const send = () => {
    if (practice) {
      const check = checkAnswer(t, val);
      const correct = t.type === "open" ? selfPoints === t.points : check.correct;
      setResult({ id: "", correct, pointsEarned: t.type === "open" ? selfPoints : earnedPoints(t, check), xpEarned: 0 });
      return;
    }
    save.mutate({ data: { taskId: t.id, answer: val, seconds: Math.min(10800, Math.round((Date.now() - started) / 1000)), ...(t.type === "open" ? { selfPoints } : {}) } });
  };
  const ok = result?.correct;
  const askAi = () => openTutor({ id: t.id, subject: t.subject, topic: t.topic, question: t.question, answer: readableAnswer(t, val), checked: !!result });
  return (
    <>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-4 pb-72 pt-4">
          <TaskSheet className="page-turn" n={n} points={t.points} part={t.exam_part} extra={subject} type={t.type}>
            {t.type !== "cloze" && <p className="mt-3 whitespace-pre-line text-lg font-medium leading-relaxed">{t.question}</p>}
            {t.type !== "open" && <TaskInput className="mt-5" autoFocus task={t} value={val} onChange={setVal} disabled={!!result || save.isPending} solution={result ? t.answer : null} />}
            {t.type === "open" && <textarea aria-label="Risinājums" value={val} disabled={reveal} onChange={(e) => setVal(e.target.value)} rows={6} placeholder="Pieraksti risinājumu…"
              className="mt-5 w-full resize-none rounded-md border bg-card p-3 outline-hidden focus:border-foreground" />}
          </TaskSheet>
          {reveal && !result && <div className="card-surface mt-4 p-4 text-sm">
            <p>{t.explanation}</p>
            {strings(t.steps).length > 0 && <ol className="mt-2 list-decimal space-y-1 pl-5">{strings(t.steps).map((s) => <li key={s}>{s}</li>)}</ol>}
            {t.answer && <p className="mt-2 font-semibold">Atbilde: {t.answer}</p>}
            <label className="mt-3 flex items-center gap-2">Pašnovērtējums:
              <select aria-label="Pašnovērtējums" value={selfPoints} onChange={(e) => setSelfPoints(Number(e.target.value))} className="rounded-lg border bg-background p-2">
                {Array.from({ length: t.points + 1 }, (_, k) => <option key={k} value={k}>{k}/{t.points} p.</option>)}
              </select></label>
          </div>}
        </div>
      </div>
      {!result ? (
        <div className="border-t bg-card">
          <div className="mx-auto max-w-2xl px-4 py-4">
            {save.isError && <p role="alert" className="mb-2 text-sm text-destructive">{save.error.message}</p>}
            <div className="flex gap-3">
              <Button variant="outline" size="lg" className="h-12 shrink-0 rounded-md px-4 text-base" onClick={askAi}><Bot /> Jautāt AI</Button>
              <Button variant="cta" size="lg" className="h-12 min-w-0 flex-1 rounded-md text-base" disabled={!isComplete(t, val) || save.isPending}
                onClick={() => t.type === "open" && !reveal ? setReveal(true) : send()}>
                {save.isPending ? "Saglabā…" : t.type === "open" && !reveal ? "Rādīt risinājumu" : "Pārbaudīt"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}
          className={`fixed inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-md border-t-2 bg-card ${ok ? "border-success" : "border-destructive"}`}>
          <div className="mx-auto max-w-2xl px-4 py-5">
            <div className={`flex items-center gap-2 text-lg font-bold ${ok ? "text-success" : "text-destructive"}`}>
              {ok ? <DrawCheck /> : <X />} {ok ? (result.xpEarned ? `Pareizi! +${result.xpEarned} XP` : "Pareizi!") : t.type === "open" ? `${result.pointsEarned}/${t.points} p.` : result.pointsEarned ? `Daļēji pareizi · ${result.pointsEarned}/${t.points} p.` : "Nepareizi"}
            </div>
            {!ok && t.type !== "open" && <p className="mt-1 text-sm">Pareizā atbilde: <b>{readableAnswer(t, t.answer)}</b></p>}
            <p className="mt-3 text-sm">{t.explanation}</p>
            {t.type !== "open" && strings(t.steps).length > 0 && <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{strings(t.steps).map((s) => <li key={s}>{s}</li>)}</ol>}
            {!ok && <Button variant="outline" size="sm" className="mr-2 mt-3 rounded-md" disabled={explain.isPending} onClick={() => explain.mutate({ data: { taskId: t.id, answer: readableAnswer(t, val) } })}>
              <Sparkles /> {explain.isPending ? "Domā…" : "Paskaidro vēlreiz"}</Button>}
            <Button variant="outline" size="sm" className="mt-3 rounded-md" onClick={askAi}><Bot /> Jautāt AI</Button>
            {explain.data && <div className="mt-3 whitespace-pre-line rounded-sm border border-teal bg-teal-soft p-3 text-sm">{explain.data.text}</div>}
            {explain.isError && <p role="alert" className="mt-2 text-sm text-destructive">{explain.error.message}</p>}
            <Button variant="cta" size="lg" className="mt-5 h-12 w-full rounded-md text-base" onClick={() => onNext(result)}>Tālāk</Button>
          </div>
        </motion.div>
      )}
    </>
  );
}

function Essay({ subject }: { subject: string }) {
  const english = subject === "Angļu valoda";
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof gradeEssay> | null>(null);
  const total = result?.scores.reduce((a, s) => a + s.got, 0) ?? 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="card-surface p-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary-strong">{subject}</div>
        <h2 className="mt-2 text-lg font-bold">{english ? "“Does technology bring people closer together or push them apart?”" : "„Vai tehnoloģijas tuvina vai attālina cilvēkus?”"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{english ? "Uzraksti argumentētu eseju angļu valodā (200–250 vārdi)." : "Uzraksti argumentētu eseju (200–250 vārdi)."}</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={14}
          placeholder="Sāc rakstīt savu eseju šeit…"
          className="mt-4 w-full resize-none rounded-xl border bg-background p-4 text-[15px] leading-relaxed outline-none focus:ring-2 focus:ring-ring" />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{text.trim().split(/\s+/).filter(Boolean).length} vārdi</span>
          <Button variant="cta" disabled={!text.trim()} onClick={() => setResult(gradeEssay(text))}><Send /> Iesniegt vērtēšanai</Button>
        </div>
      </div>

      <aside className="card-surface h-fit p-5 lg:sticky lg:top-24">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-brand text-primary-foreground"><Bot className="h-5 w-5" /></span>
          <div><div className="font-semibold">AI pasniedzējs</div><div className="text-xs text-muted-foreground">VISC kritēriji</div></div>
        </div>
        {!result ? (
          <p className="mt-4 rounded-sm border border-teal bg-teal-soft p-4 text-sm">Uzraksti eseju un iesniedz — es novērtēšu to pēc oficiālajiem VISC kritērijiem.</p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-brand p-4 text-primary-foreground">
              <div className="text-xs font-semibold">Kopā</div>
              <div className="font-mono text-3xl font-bold tabular-nums">{total} / 25</div>
            </div>
            {result.scores.map((s) => (
              <div key={s.label} className="text-sm">
                <div className="mb-1 flex justify-between"><span>{s.label}</span><b className="font-mono">{s.got}/{s.max}</b></div>
                <Squares pct={(s.got / s.max) * 100} cells={s.max} label={`${s.label}: ${s.got} no ${s.max}`} />
              </div>
            ))}
            <p className="rounded-xl bg-muted p-3 text-sm">{result.note}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Cards({ subject }: { subject: string }) {
  const [i, setI] = useState(0);
  const [known, setKnown] = useState(0);
  const cards = flashcards.filter((c) => c.subject === subject);
  const done = i >= cards.length;
  if (!cards.length) return <p className="card-surface p-6 text-muted-foreground">Šim priekšmetam kartīšu vēl nav.</p>;

  const swipe = (right: boolean) => { if (right) setKnown((k) => k + 1); setI((n) => n + 1); };

  return (
    <div className="mx-auto max-w-sm">
      <VoiceAnswer />
      <div className="mb-4 flex justify-between text-sm text-muted-foreground">
        <span>{Math.min(i + 1, cards.length)} / {cards.length}</span><span className="font-semibold text-success">Zinu: {known}</span>
      </div>
      <div className="relative h-96">
        <AnimatePresence>
          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card-surface grid h-full place-items-center p-6 text-center">
              <div>
                <div className="font-mono text-4xl font-bold tabular-nums">{known}/{cards.length}</div>
                <p className="mt-2 text-muted-foreground">kartītes zināji</p>
                <Button variant="cta" className="mt-6" onClick={() => { setI(0); setKnown(0); }}><RotateCcw /> Vēlreiz</Button>
              </div>
            </motion.div>
          ) : (
            cards.slice(i, i + 2).reverse().map((c, idx, arr) => (
              <SwipeCard key={i + (arr.length - 1 - idx)} card={c} top={idx === arr.length - 1} onSwipe={swipe} />
            ))
          )}
        </AnimatePresence>
      </div>
      {!done && (
        <div className="mt-6 flex justify-center gap-6">
          <button onClick={() => swipe(false)} className="grid h-14 w-14 place-items-center rounded-md border-2 border-destructive text-destructive"><X /></button>
          <button onClick={() => swipe(true)} className="grid h-14 w-14 place-items-center rounded-md border-2 border-success text-success"><Check /></button>
        </div>
      )}
    </div>
  );
}

function SwipeCard({ card, top, onSwipe }: { card: (typeof flashcards)[0]; top: boolean; onSwipe: (r: boolean) => void }) {
  const [flip, setFlip] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const yes = useTransform(x, [20, 120], [0, 1]);
  const no = useTransform(x, [-120, -20], [1, 0]);
  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) onSwipe(true);
    else if (info.offset.x < -110) onSwipe(false);
  };
  return (
    <motion.div
      className="card-surface absolute inset-0 flex cursor-grab touch-none select-none flex-col items-center justify-center p-8 text-center active:cursor-grabbing"
      style={{ x, rotate, zIndex: top ? 2 : 1 }}
      drag={top ? "x" : false} dragConstraints={{ left: 0, right: 0 }} onDragEnd={end}
      initial={{ scale: top ? 1 : 0.95, y: top ? 0 : 12 }} animate={{ scale: top ? 1 : 0.95, y: top ? 0 : 12 }}
      exit={{ x: x.get() >= 0 ? 400 : -400, opacity: 0, transition: { duration: 0.25 } }}
      onClick={() => setFlip((f) => !f)}>
      <motion.span style={{ opacity: yes }} className="absolute left-5 top-5 rounded-lg border-2 border-success px-2 font-bold text-success">ZINU</motion.span>
      <motion.span style={{ opacity: no }} className="absolute right-5 top-5 rounded-lg border-2 border-destructive px-2 font-bold text-destructive">NEZINU</motion.span>
      <span className="text-xs font-semibold uppercase tracking-wider text-primary-strong">{card.subject}</span>
      <div className="mt-4 font-mono text-2xl font-bold tabular-nums">{flip ? card.back : card.front}</div>
      <span className="mt-6 text-xs text-muted-foreground">{flip ? "Atbilde" : "Pieskaries, lai apgrieztu"}</span>
    </motion.div>
  );
}

function VoiceAnswer() {
  const [text, setText] = useState("");
  const [on, setOn] = useState(false);
  const start = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { setText("Tava pārlūkprogramma neatbalsta runas atpazīšanu."); return; }
    const r = new SR();
    r.lang = "lv-LV";
    r.interimResults = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.onresult = (e: any) => setText(Array.from(e.results).map((x: any) => x[0].transcript).join(" "));
    r.onend = () => setOn(false);
    setOn(true);
    r.start();
  };
  return (
    <div className="card-surface mb-4 p-4">
      <Button variant={on ? "cta" : "outline"} className="w-full" onClick={start} disabled={on}>
        <Mic /> {on ? "Klausos..." : "Atbildēt mutiski"}
      </Button>
      {text && <p className="mt-3 text-sm">{text}</p>}
    </div>
  );
}
