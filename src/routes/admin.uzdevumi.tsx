import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { GRADES, TASK_LEVELS, catalogFor, taskLevelFor } from "@/lib/exam-catalog";
import { strings } from "@/lib/learning";
import { TASK_TYPES, TYPE_EXAMPLES, TYPE_LABELS, readableAnswer, typeLabel, type TaskType } from "@/lib/answer-check";
import { checkAdmin, listDrafts, generateDrafts, updateDraft, approveDraft, deleteDraft } from "@/lib/admin-tasks.functions";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { AdminFlashcards } from "@/components/AdminFlashcards";

export const Route = createFileRoute("/admin/uzdevumi")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Uzdevumu pārvaldība | Examio" }, { name: "robots", content: "noindex" },
    { name: "description", content: "Uzdevumu melnrakstu ģenerēšana un apstiprināšana." },
    { property: "og:title", content: "Uzdevumu pārvaldība | Examio" }, { property: "og:description", content: "Administratora rīki." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminTasks,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

function AdminTasks() {
  const check = useServerFn(checkAdmin);
  const admin = useQuery({ queryKey: ["is-admin"], queryFn: () => check(), retry: false });
  if (admin.isLoading) return <AppShell><p className="p-6 text-muted-foreground">Ielādē…</p></AppShell>;
  if (!admin.data?.isAdmin) return <AppShell><p className="p-6 text-muted-foreground">Lapa nav atrasta.</p></AppShell>;
  return <AppShell><PageTitle title="Uzdevumu pārvaldība" /><AdminTabs /></AppShell>;
}

function AdminTabs() {
  const [tab, setTab] = useState<"uzdevumi" | "kartites">("uzdevumi");
  return (
    <>
      <div className="mb-6 inline-flex rounded-md border bg-muted p-1 text-sm">
        {([["uzdevumi", "Uzdevumi"], ["kartites", "Kartītes"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`rounded-sm border px-5 py-2 font-semibold transition-colors duration-150 ${tab === k ? "border-border bg-card" : "border-transparent text-muted-foreground"}`}>{l}</button>
        ))}
      </div>
      {tab === "kartites" ? <AdminFlashcards /> : <><Generator /><Drafts /></>}
    </>
  );
}

function Generator() {
  const qc = useQueryClient(); const gen = useServerFn(generateDrafts);
  const [grade, setGrade] = useState<string>(GRADES[4] ?? "12. klase");
  const subjects = catalogFor(grade).subjects;
  const levels = catalogFor(grade).levels.map(l => taskLevelFor(grade, l));
  const [level, setLevel] = useState("");
  const [exam_part, setPart] = useState(1);
  const selectedLevel = levels.includes(level) ? level : levels[0] ?? "";
  const [subject, setSubject] = useState(""); const [topic, setTopic] = useState("");
  const [type, setType] = useState<TaskType>("mc"); const [difficulty, setDifficulty] = useState(2); const [count, setCount] = useState(5);
  const subj = subjects.includes(subject) ? subject : subjects[0] ?? "";
  const m = useMutation({ mutationFn: () => gen({ data: { subject: subj, grade, topic, type, difficulty, count, level: selectedLevel as (typeof TASK_LEVELS)[number], exam_part } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["drafts"] }) });
  return (
    <section className="mb-8 rounded-2xl border bg-card p-5">
      <h2 className="mb-4 text-lg font-bold">Ģenerēt ar AI</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Klase<select className={field} value={grade} onChange={e => setGrade(e.target.value)}>{GRADES.map(g => <option key={g}>{g}</option>)}</select></label>
        <label className="text-sm">Priekšmets<select className={field} value={subj} onChange={e => setSubject(e.target.value)}>{subjects.map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm">Līmenis<select className={field} value={selectedLevel} onChange={e => setLevel(e.target.value)}>{levels.map(l => <option key={l}>{l}</option>)}</select></label>
        <label className="text-sm">CE daļa<select className={field} value={exam_part} onChange={e => setPart(Number(e.target.value))}>{[1, 2, 3].map(p => <option key={p} value={p}>{p}. daļa</option>)}</select></label>
        <label className="text-sm">Tēma<input className={field} value={topic} onChange={e => setTopic(e.target.value)} placeholder="piem. Kvadrātvienādojumi" /></label>
        <label className="text-sm">Tips<select className={field} value={type} onChange={e => setType(e.target.value as TaskType)}>{TASK_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}</select></label>
        <label className="text-sm">Grūtība<select className={field} value={difficulty} onChange={e => setDifficulty(Number(e.target.value))}>{[1, 2, 3].map(d => <option key={d} value={d}>{d}</option>)}</select></label>
        <label className="text-sm">Skaits (5–20)<input type="number" min={5} max={20} className={field} value={count} onChange={e => setCount(Math.max(5, Math.min(20, Number(e.target.value) || 5)))} /></label>
      </div>
      <Button variant="cta" className="mt-4" disabled={!topic.trim() || !subj || m.isPending} onClick={() => m.mutate()}>{m.isPending ? "Ģenerē…" : "Ģenerēt"}</Button>
      <p className="mt-2 text-xs text-muted-foreground">Šī tipa formāts — varianti: <code className="font-mono">{TYPE_EXAMPLES[type].options}</code> · atbilde: <code className="font-mono">{TYPE_EXAMPLES[type].answer}</code></p>
      {m.isSuccess && <p className="mt-2 text-sm text-primary-strong">Izveidoti {m.data.created} melnraksti.</p>}
      {m.isError && <p className="mt-2 text-sm text-destructive">{(m.error as Error).message}</p>}
    </section>
  );
}

type Draft = Awaited<ReturnType<typeof listDrafts>>[number];

function Drafts() {
  const list = useServerFn(listDrafts);
  const q = useQuery({ queryKey: ["drafts"], queryFn: () => list() });
  if (q.isLoading) return <p className="text-muted-foreground">Ielādē melnrakstus…</p>;
  if (q.isError) return <p className="text-destructive">{(q.error as Error).message}</p>;
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold">Melnraksti un nemarķētie uzdevumi ({q.data?.length ?? 0})</h2>
      {!q.data?.length && <p className="text-muted-foreground">Melnrakstu nav.</p>}
      <div className="space-y-4">{q.data?.map(d => <DraftCard key={d.id} d={d} />)}</div>
    </section>
  );
}

function DraftCard({ d }: { d: Draft }) {
  const qc = useQueryClient(); const save = useServerFn(updateDraft); const approve = useServerFn(approveDraft); const del = useServerFn(deleteDraft);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ topic: d.topic, type: d.type as TaskType, question: d.question, options: JSON.stringify(d.options ?? [], null, 2), answer: d.answer, explanation: d.explanation, steps: strings(d.steps).join("\n"), points: d.points, difficulty: d.difficulty, level: d.level ?? "", exam_part: d.exam_part ?? 1 });
  const done = () => qc.invalidateQueries({ queryKey: ["drafts"] });
  const lines = (s: string) => s.split("\n").map(x => x.trim()).filter(Boolean);
  const mSave = useMutation({ mutationFn: () => {
    let options: unknown;
    try { options = JSON.parse(f.options.trim() || "[]"); } catch { throw new Error("Varianti nav derīgs JSON."); }
    return save({ data: { id: d.id, ...f, level: f.level as (typeof TASK_LEVELS)[number], options, steps: lines(f.steps) } });
  }, onSuccess: () => { setEdit(false); done(); } });
  const mApprove = useMutation({ mutationFn: () => approve({ data: { id: d.id } }), onSuccess: done });
  const mDel = useMutation({ mutationFn: () => del({ data: { id: d.id } }), onSuccess: done });
  const err = mSave.error || mApprove.error || mDel.error;
  return (
    <article className="rounded-2xl border bg-card p-4">
      <p className="mb-2 text-xs text-muted-foreground">{d.subject} · {d.grades.join(", ")} · {d.topic} · {typeLabel(d.type)} · grūtība {d.difficulty} · {d.points} p. · {d.source} · {d.level ?? "Līmenis nav norādīts"} · {d.exam_part ? `${d.exam_part}. daļa` : "CE daļa nav norādīta"}</p>
      {edit ? (
        <div className="space-y-2 text-sm">
          <label>Līmenis<select className={field} value={f.level} onChange={e => setF({ ...f, level: e.target.value })}><option value="">Izvēlies līmeni</option>{TASK_LEVELS.map(l => <option key={l}>{l}</option>)}</select></label>
          <label>CE daļa<select className={field} value={f.exam_part} onChange={e => setF({ ...f, exam_part: Number(e.target.value) })}>{[1, 2, 3].map(p => <option key={p} value={p}>{p}. daļa</option>)}</select></label>
          <input disabled={d.status !== "draft"} className={field} value={f.topic} onChange={e => setF({ ...f, topic: e.target.value })} />
          <textarea className={field} rows={3} value={f.question} onChange={e => setF({ ...f, question: e.target.value })} />
          <label>Tips<select disabled={d.status !== "draft"} className={field} value={f.type} onChange={e => setF({ ...f, type: e.target.value as TaskType })}>{TASK_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}</select></label>
          <label>Varianti (JSON)<textarea className={`${field} font-mono`} rows={5} value={f.options} onChange={e => setF({ ...f, options: e.target.value })} /></label>
          <p className="text-xs text-muted-foreground">Piemērs — varianti: <code className="font-mono">{TYPE_EXAMPLES[f.type]?.options ?? "[]"}</code> · atbilde: <code className="font-mono">{TYPE_EXAMPLES[f.type]?.answer ?? ""}</code></p>
          <textarea className={field} rows={2} placeholder="Atbilde" value={f.answer} onChange={e => setF({ ...f, answer: e.target.value })} />
          <textarea className={field} rows={3} placeholder="Skaidrojums" value={f.explanation} onChange={e => setF({ ...f, explanation: e.target.value })} />
          {f.type === "open" && <textarea className={field} rows={4} placeholder="Vērtēšanas soļi (katrs savā rindā)" value={f.steps} onChange={e => setF({ ...f, steps: e.target.value })} />}
          <div className="flex gap-2">
            <input type="number" min={1} max={20} className={field} value={f.points} onChange={e => setF({ ...f, points: Number(e.target.value) || 1 })} />
            <input type="number" min={1} max={3} className={field} value={f.difficulty} onChange={e => setF({ ...f, difficulty: Number(e.target.value) || 1 })} />
          </div>
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          <p className="whitespace-pre-wrap font-medium">{d.question}</p>
          {Array.isArray(d.options) && strings(d.options).length === d.options.length ? d.options.length > 0 && <ul className="list-disc pl-5">{strings(d.options).map(o => <li key={o}>{o}</li>)}</ul>
            : <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border p-2 font-mono text-xs">{JSON.stringify(d.options)}</pre>}
          <p><b>Atbilde:</b> <span className="whitespace-pre-wrap">{readableAnswer(d, d.answer)}</span>{d.type !== "mc" && d.type !== "short" && d.type !== "open" && <span className="ml-2 font-mono text-xs text-muted-foreground">({d.answer})</span>}</p>
          <p className="whitespace-pre-wrap text-muted-foreground"><b>Skaidrojums:</b> {d.explanation}</p>
          {strings(d.steps).length > 0 && <ol className="list-decimal pl-5">{strings(d.steps).map(s => <li key={s}>{s}</li>)}</ol>}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {edit ? <><Button size="sm" onClick={() => mSave.mutate()} disabled={mSave.isPending || !f.level}>Saglabāt</Button><Button size="sm" variant="outline" onClick={() => setEdit(false)}>Atcelt</Button></>
          : <><Button size="sm" variant="outline" onClick={() => setEdit(true)}>Rediģēt</Button><Button size="sm" onClick={() => mApprove.mutate()} disabled={mApprove.isPending || !d.level || !d.exam_part || d.status !== "draft"}>Apstiprināt</Button>
            <Button size="sm" variant="destructive" onClick={() => confirm("Dzēst šo melnrakstu?") && mDel.mutate()} disabled={mDel.isPending || d.status !== "draft"}>Dzēst</Button></>}
      </div>
      {err && <p className="mt-2 text-sm text-destructive">{(err as Error).message}</p>}
    </article>
  );
}
