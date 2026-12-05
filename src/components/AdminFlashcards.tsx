import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { TASK_LEVELS, catalogFor } from "@/lib/exam-catalog";
import { approveCardDraft, deleteCardDraft, listCardDrafts, updateCardDraft } from "@/lib/flashcards.functions";

const field = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";
type Draft = Awaited<ReturnType<typeof listCardDrafts>>[number];
type Level = (typeof TASK_LEVELS)[number];

/** Admin list of flashcard drafts: edit, approve, delete. */
export function AdminFlashcards() {
  const list = useServerFn(listCardDrafts);
  const q = useQuery({ queryKey: ["card-drafts"], queryFn: () => list() });
  if (q.isLoading) return <p className="text-muted-foreground">Ielādē kartīšu melnrakstus…</p>;
  if (q.isError) return <p className="text-destructive">{(q.error as Error).message}</p>;
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">Kartīšu melnraksti ({q.data?.length ?? 0})</h2>
      <p className="mb-4 text-sm text-muted-foreground">Skolēni redz tikai apstiprinātās kartītes, kas atbilst viņu eksāmenam un līmenim.</p>
      {!q.data?.length && <p className="text-muted-foreground">Kartīšu melnrakstu nav.</p>}
      <div className="space-y-4">{q.data?.map((d) => <CardDraft key={d.id} d={d} />)}</div>
    </section>
  );
}

function CardDraft({ d }: { d: Draft }) {
  const qc = useQueryClient();
  const save = useServerFn(updateCardDraft); const approve = useServerFn(approveCardDraft); const del = useServerFn(deleteCardDraft);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ subject: d.subject, level: d.level, topic: d.topic, front: d.front, back: d.back });
  const done = () => qc.invalidateQueries({ queryKey: ["card-drafts"] });
  const mSave = useMutation({ mutationFn: () => save({ data: { id: d.id, ...f, level: f.level as Level } }), onSuccess: () => { setEdit(false); done(); } });
  const mApprove = useMutation({ mutationFn: () => approve({ data: { id: d.id } }), onSuccess: done });
  const mDel = useMutation({ mutationFn: () => del({ data: { id: d.id } }), onSuccess: done });
  const err = mSave.error || mApprove.error || mDel.error;
  const subjects = catalogFor("12. klase").subjects;
  return (
    <article className="rounded-2xl border bg-card p-4">
      <p className="mb-2 text-xs text-muted-foreground">{d.subject} · {d.level} · {d.topic || "bez tēmas"} · {d.source}</p>
      {edit ? (
        <div className="space-y-2 text-sm">
          <div className="grid gap-2 sm:grid-cols-3">
            <label>Priekšmets<select className={field} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{[...new Set([f.subject, ...subjects])].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Līmenis<select className={field} value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{TASK_LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
            <label>Tēma<input className={field} value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} /></label>
          </div>
          <label className="block">Priekšpuse<textarea className={field} rows={2} value={f.front} onChange={(e) => setF({ ...f, front: e.target.value })} /></label>
          <label className="block">Aizmugure<textarea className={field} rows={3} value={f.back} onChange={(e) => setF({ ...f, back: e.target.value })} /></label>
        </div>
      ) : (
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p className="whitespace-pre-wrap rounded-md border p-3 font-medium">{d.front}</p>
          <p className="whitespace-pre-wrap rounded-md border p-3">{d.back}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {edit ? <><Button size="sm" onClick={() => mSave.mutate()} disabled={mSave.isPending || !f.front.trim() || !f.back.trim()}>Saglabāt</Button><Button size="sm" variant="outline" onClick={() => setEdit(false)}>Atcelt</Button></>
          : <><Button size="sm" variant="outline" onClick={() => setEdit(true)}>Rediģēt</Button><Button size="sm" onClick={() => mApprove.mutate()} disabled={mApprove.isPending}>Apstiprināt</Button>
            <Button size="sm" variant="destructive" onClick={() => confirm("Dzēst šo kartīti?") && mDel.mutate()} disabled={mDel.isPending}>Dzēst</Button></>}
      </div>
      {err && <p className="mt-2 text-sm text-destructive">{(err as Error).message}</p>}
    </article>
  );
}
