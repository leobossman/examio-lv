import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { startDiagnostic, finishDiagnostic } from '@/lib/profile.functions';
import type { Exam } from '@/lib/profile';
import { strings } from '@/lib/learning';
import { Button } from '@/components/ui/button';
import { Choices, Squares, TaskSheet } from '@/components/exam-ui';

export function DiagnosticTest({ grade, exams, onComplete, onUnavailable }: { grade: string; exams: Exam[]; onUnavailable: () => void; onComplete: (runId: string, result: { score: number; correct: number; difficulty: number }) => void }) {
  const [subject, setSubject] = useState(exams[0]?.subject ?? '');
  const [run, setRun] = useState<Awaited<ReturnType<typeof startDiagnostic>> | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const startFn = useServerFn(startDiagnostic);
  const finishFn = useServerFn(finishDiagnostic);
  const start = useMutation({ mutationFn: () => startFn({ data: { grade, exams, subject } }), onSuccess: r => { if (r.unavailable) { onUnavailable(); return; } setRun(r); setAnswers({}); setIndex(0); } });
  const finish = useMutation({ mutationFn: () => {
    if (!run?.id) throw new Error('Sāc diagnostikas testu.');
    return finishFn({ data: { runId: run.id, answers } });
  }, onSuccess: result => { if (run?.id) onComplete(run.id, result); } });
  const question = run?.questions[index];
  if (finish.data) return <div className="space-y-3 py-4"><h2 className="text-xl font-bold">Diagnostika pabeigta!</h2><p>{finish.data.correct} no 10 pareizi · {finish.data.score}%</p><p className="font-semibold text-primary-strong">Tava sākuma grūtība: {finish.data.difficulty} no 3</p></div>;
  return <div className="space-y-4">
    {!run ? <><label className="block text-sm font-semibold">Diagnostikas priekšmets<select aria-label="Diagnostikas priekšmets" value={subject} onChange={e => setSubject(e.target.value)} className="mt-2 w-full rounded-xl border bg-background p-3">{exams.map(e => <option key={e.subject} value={e.subject}>{e.subject} · {e.level}</option>)}</select></label><Button disabled={!subject || start.isPending} onClick={() => start.mutate()}>{start.isPending ? 'Ielādē…' : 'Sākt diagnostikas testu'}</Button></> : question && <>
      <div className="flex items-center justify-between gap-3 font-mono text-sm text-muted-foreground"><span>{subject}</span><span>{index + 1} no 10</span></div>
      <Squares pct={(index + 1) * 10} label="Diagnostikas progress" />
      <TaskSheet key={question.id} className="page-turn" n={index + 1}>
        <h2 className="mt-2 whitespace-pre-line font-sans font-semibold">{question.question}</h2>
        {question.type === 'mc' ? <Choices className="mt-4" options={strings(question.options)} value={answers[question.id]} disabled={finish.isPending} onPick={o => setAnswers(a => ({ ...a, [question.id]: o }))} /> : <label className="mt-4 block text-sm">Tava atbilde<input aria-label="Tava atbilde" disabled={finish.isPending} value={answers[question.id] ?? ''} onChange={e => setAnswers(a => ({ ...a, [question.id]: e.target.value }))} className="mt-2 w-full rounded-md border bg-card p-3 font-mono" /></label>}
      </TaskSheet>
      <div className="flex justify-between gap-3"><Button variant="outline" disabled={!index || finish.isPending} onClick={() => setIndex(i => i - 1)}>Iepriekšējais</Button>{index < 9 ? <Button disabled={!answers[question.id]?.trim()} onClick={() => setIndex(i => i + 1)}>Nākamais</Button> : <Button variant="cta" disabled={finish.isPending || run.questions.some(q => !answers[q.id]?.trim())} onClick={() => finish.mutate()}>{finish.isPending ? 'Vērtē…' : 'Pabeigt testu'}</Button>}</div>
    </>}
    {(start.error || finish.error) && <p role="alert" className="text-sm text-destructive">{(start.error ?? finish.error)?.message}</p>}
  </div>;
}