import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { startDiagnostic, finishDiagnostic } from '@/lib/profile.functions';
import type { Exam } from '@/lib/profile';
import { strings } from '@/lib/learning';
import { Button } from '@/components/ui/button';

export function DiagnosticTest({ grade, exams, onComplete }: { grade: string; exams: Exam[]; onComplete: (runId: string, result: { score: number; correct: number; difficulty: number }) => void }) {
  const [subject, setSubject] = useState(exams[0]?.subject ?? '');
  const [run, setRun] = useState<Awaited<ReturnType<typeof startDiagnostic>> | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const startFn = useServerFn(startDiagnostic);
  const finishFn = useServerFn(finishDiagnostic);
  const start = useMutation({ mutationFn: () => startFn({ data: { grade, exams, subject } }), onSuccess: r => { setRun(r); setAnswers({}); setIndex(0); } });
  const finish = useMutation({ mutationFn: () => {
    if (!run) throw new Error('Sāc diagnostikas testu.');
    return finishFn({ data: { runId: run.id, answers } });
  }, onSuccess: result => { if (run) onComplete(run.id, result); } });
  const question = run?.questions[index];
  if (finish.data) return <div className="space-y-3 py-4"><h2 className="text-xl font-bold">Diagnostika pabeigta!</h2><p>{finish.data.correct} no 10 pareizi · {finish.data.score}%</p><p className="font-semibold text-primary-strong">Tava sākuma grūtība: {finish.data.difficulty} no 3</p></div>;
  return <div className="space-y-4">
    {!run ? <><label className="block text-sm font-semibold">Diagnostikas priekšmets<select aria-label="Diagnostikas priekšmets" value={subject} onChange={e => setSubject(e.target.value)} className="mt-2 w-full rounded-xl border bg-background p-3">{exams.map(e => <option key={e.subject} value={e.subject}>{e.subject} · {e.level}</option>)}</select></label><Button disabled={!subject || start.isPending} onClick={() => start.mutate()}>{start.isPending ? 'Ielādē…' : 'Sākt diagnostikas testu'}</Button></> : question && <>
      <div className="flex justify-between text-sm text-muted-foreground"><span>{subject}</span><span>{index + 1} no 10</span></div>
      <progress aria-label="Diagnostikas progress" value={index + 1} max={10} className="h-2 w-full accent-primary" />
      <h2 className="whitespace-pre-line font-semibold">{question.question}</h2>
      {question.type === 'mc' ? <div className="grid gap-2">{strings(question.options).map(o => <Button key={o} variant={answers[question.id] === o ? 'default' : 'outline'} className="h-auto justify-start whitespace-normal p-3 text-left" disabled={finish.isPending} onClick={() => setAnswers(a => ({ ...a, [question.id]: o }))}>{o}</Button>)}</div> : <label className="block text-sm">Tava atbilde<input aria-label="Tava atbilde" disabled={finish.isPending} value={answers[question.id] ?? ''} onChange={e => setAnswers(a => ({ ...a, [question.id]: e.target.value }))} className="mt-2 w-full rounded-xl border bg-background p-3" /></label>}
      <div className="flex justify-between gap-3"><Button variant="outline" disabled={!index || finish.isPending} onClick={() => setIndex(i => i - 1)}>Iepriekšējais</Button>{index < 9 ? <Button disabled={!answers[question.id]?.trim()} onClick={() => setIndex(i => i + 1)}>Nākamais</Button> : <Button variant="cta" disabled={finish.isPending || run.questions.some(q => !answers[q.id]?.trim())} onClick={() => finish.mutate()}>{finish.isPending ? 'Vērtē…' : 'Pabeigt testu'}</Button>}</div>
    </>}
    {(start.error || finish.error) && <p role="alert" className="text-sm text-destructive">{(start.error ?? finish.error)?.message}</p>}
  </div>;
}