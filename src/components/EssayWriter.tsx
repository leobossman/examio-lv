import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Squares } from "@/components/exam-ui";
import { gradeEssay } from "@/lib/essays.functions";
import { essaysQuery } from "@/lib/study-queries";
import { ESSAY_GRADINGS_PER_DAY, ESSAY_MAX_CHARS, ESSAY_MIN_WORDS_TO_GRADE, countWords, wordStatus, wordsLabel, type EssayPrompt, type EssayResult, type EssaySubmission, type GradeReply } from "@/lib/essays";

type Props = { prompts: EssayPrompt[]; history: EssaySubmission[]; usedToday: number; onGrade: (promptId: string, text: string) => Promise<GradeReply> };
const draftKey = (promptId: string) => `examio-essay-draft-${promptId}`;
const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

function Result({ result }: { result: EssayResult }) {
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-foreground p-4">
        <div className="text-xs font-semibold text-muted-foreground">Kopā</div>
        <div className="font-mono text-3xl font-bold tabular-nums">{result.total} / {result.max_total}</div>
      </div>
      {result.criteria.map((c) => (
        <div key={c.criterion} className="text-sm">
          <div className="mb-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2"><span className="font-semibold">{c.criterion}</span><b className="font-mono tabular-nums">{c.points}/{c.max_points}</b></div>
          <Squares pct={(c.points / c.max_points) * 100} cells={c.max_points} label={`${c.criterion}: ${c.points} no ${c.max_points}`} />
          {c.comment && <p className="mt-1 text-muted-foreground">{c.comment}</p>}
        </div>
      ))}
      {result.tips.length > 0 && <div className="rounded-sm border border-teal bg-teal-soft p-3 text-sm">
        <h4 className="font-semibold">Kā uzlabot</h4>
        <ol className="mt-1 list-decimal space-y-1 pl-5">{result.tips.map((t) => <li key={t}>{t}</li>)}</ol>
      </div>}
      <div className="text-sm">
        <h4 className="font-semibold">Valodas kļūdas</h4>
        {!result.mistakes.length ? <p className="mt-1 text-muted-foreground">Būtiskas valodas kļūdas netika atrastas.</p>
          : <ul className="mt-2 space-y-3">{result.mistakes.map((m) => (
              <li key={m.quote + m.correction} className="border-l-2 border-destructive pl-3">
                <p className="break-words text-destructive line-through decoration-1">{m.quote}</p>
                <p className="break-words font-semibold text-success">{m.correction}</p>
                {m.explanation && <p className="text-muted-foreground">{m.explanation}</p>}
              </li>))}</ul>}
      </div>
    </div>
  );
}

/** Essay writing for one subject: prompt, text with word counter and saved draft, AI grading and past submissions. */
export function EssayWorkspace({ prompts, history, usedToday, onGrade }: Props) {
  const [promptId, setPromptId] = useState(prompts[0]?.id ?? "");
  const prompt = prompts.find((p) => p.id === promptId) ?? prompts[0];
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<EssaySubmission | null>(null);
  const id = prompt?.id;

  // the draft lives in this browser, one per prompt
  useEffect(() => { if (id) setText(localStorage.getItem(draftKey(id)) ?? ""); setOpen(null); setError(null); }, [id]);

  if (!prompt) return <p className="card-surface p-6 text-muted-foreground">Šim priekšmetam un līmenim rakstu darbu tēmu vēl nav.</p>;

  const write = (value: string) => { setText(value); if (value) localStorage.setItem(draftKey(prompt.id), value); else localStorage.removeItem(draftKey(prompt.id)); };
  const words = countWords(text);
  const status = wordStatus(words, prompt.min_words, prompt.max_words);
  const left = Math.max(0, ESSAY_GRADINGS_PER_DAY - usedToday);
  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const reply = await onGrade(prompt.id, text);
      if (reply.ok) setOpen(reply.submission); else setError(reply.message);
    } catch { setError("Neizdevās iesniegt darbu. Tavs teksts ir saglabāts — mēģini vēlreiz."); }
    finally { setBusy(false); }
  };
  const past = history.filter((h) => h.prompt_id === prompt.id);
  const maxTotal = prompt.rubric.reduce((s, c) => s + c.max_points, 0);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="card-surface min-w-0 p-5 md:p-6">
        {prompts.length > 1 && <label className="mb-4 block text-sm font-semibold">Tēma
          <select className={`${field} mt-1 font-normal`} value={prompt.id} onChange={(e) => setPromptId(e.target.value)}>{prompts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        </label>}
        <h2 className="text-lg font-bold">{prompt.title}</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{prompt.prompt}</p>
        <p className="mt-2 font-mono text-xs text-muted-foreground">Apjoms: {prompt.min_words}–{prompt.max_words} vārdi · maks. {maxTotal} punkti</p>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-primary-strong">Vērtēšanas kritēriji</summary>
          <ul className="mt-2 space-y-1">{prompt.rubric.map((c) => <li key={c.criterion}><b>{c.criterion}</b> <span className="font-mono text-xs">({c.max_points} p.)</span>{c.description ? ` — ${c.description}` : ""}</li>)}</ul>
        </details>
        <textarea aria-label="Tavs teksts" value={text} onChange={(e) => write(e.target.value)} rows={14} maxLength={ESSAY_MAX_CHARS} disabled={busy}
          placeholder="Sāc rakstīt šeit…" className="mt-4 w-full resize-y rounded-md border bg-background p-4 text-[15px] leading-relaxed outline-hidden focus:border-foreground" />
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 text-sm">
            <span className="font-mono font-bold tabular-nums">{wordsLabel(words)}</span>
            <span role="status" className={`ml-2 ${status.tone === "ok" ? "text-success" : status.tone === "high" ? "text-destructive" : "text-muted-foreground"}`}>{words > 0 ? status.text : `Vajadzīgi ${prompt.min_words}–${prompt.max_words} vārdi`}</span>
            <p className="mt-1 text-xs text-muted-foreground">Melnraksts saglabājas šajā ierīcē. Šodien atlikušas {left} no {ESSAY_GRADINGS_PER_DAY} AI vērtēšanām.</p>
          </div>
          <Button variant="cta" disabled={busy || words < ESSAY_MIN_WORDS_TO_GRADE} onClick={submit}><Send /> {busy ? "Vērtē…" : "Iesniegt vērtēšanai"}</Button>
        </div>
        {error && <p role="alert" className="mt-3 rounded-sm border border-destructive px-3 py-2 text-sm text-destructive">{error}</p>}
      </div>

      <aside className="min-w-0 space-y-6">
        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm border border-teal bg-teal-soft"><Bot className="h-5 w-5" strokeWidth={1.5} /></span>
            <div className="min-w-0"><div className="font-semibold">AI vērtējums</div>
              <div className="truncate text-xs text-muted-foreground">{open ? `${new Date(open.created_at).toLocaleDateString("lv-LV", { day: "numeric", month: "long", timeZone: "Europe/Riga" })} · ${wordsLabel(open.word_count)}` : "pēc tēmas kritērijiem"}</div></div>
          </div>
          <div className="mt-4">
            {busy ? <p className="rounded-sm border border-teal bg-teal-soft p-4 text-sm">Lasu tavu darbu un vērtēju pēc kritērijiem… Tas var aizņemt līdz minūtei.</p>
              : open ? <>
                  <Result result={open.result} />
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => write(open.text)}>Ielikt šo tekstu redaktorā</Button>
                </>
              : <p className="rounded-sm border border-teal bg-teal-soft p-4 text-sm">Uzraksti darbu un iesniedz — novērtēšu katru kritēriju, došu 3 ieteikumus un parādīšu valodas kļūdas.</p>}
          </div>
        </div>
        <div className="card-surface p-5">
          <h3 className="font-semibold">Iepriekšējie darbi</h3>
          {!past.length ? <p className="mt-2 text-sm text-muted-foreground">Par šo tēmu vēl nav iesniegtu darbu.</p>
            : <ul className="mt-2 divide-y">{past.map((h) => (
                <li key={h.id}>
                  <button onClick={() => setOpen(h)} aria-pressed={open?.id === h.id} className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-left text-sm hover:bg-muted ${open?.id === h.id ? "font-semibold" : ""}`}>
                    <span className="min-w-0 truncate">{new Date(h.created_at).toLocaleString("lv-LV", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Riga" })} · {wordsLabel(h.word_count)}</span>
                    <span className="font-mono font-bold tabular-nums">{h.total}/{h.result.max_total}</span>
                  </button>
                </li>))}</ul>}
        </div>
      </aside>
    </div>
  );
}

/** Loads the subject's prompts and the student's submissions; grading runs on the server. */
export function Essays({ subject }: { subject: string }) {
  const client = useQueryClient();
  const q = useQuery(essaysQuery(subject));
  const grade = useServerFn(gradeEssay);
  if (q.isLoading) return <p className="card-surface p-6 text-muted-foreground">Ielādē rakstu darbus…</p>;
  if (q.isError || !q.data) return <p role="alert" className="card-surface p-6 text-destructive">Neizdevās ielādēt rakstu darbus. Pārlādē lapu un mēģini vēlreiz.</p>;
  return (
    <EssayWorkspace key={subject} prompts={q.data.prompts} history={q.data.history} usedToday={q.data.usedToday}
      onGrade={async (promptId, text) => { const reply = await grade({ data: { promptId, text } }); await client.invalidateQueries({ queryKey: ["essays", subject] }); return reply; }} />
  );
}
