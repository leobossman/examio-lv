import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { AppShell, PageTitle } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { LearningBoundary, SignInToStudy } from '@/components/LearningBoundary';
import { GRADES, catalogFor } from '@/lib/exam-catalog';
import { examSelections } from '@/lib/task-scope';
import { learningQuery } from '@/lib/learning-query';
import { saveProfileSettings } from '@/lib/profile.functions';

export const Route = createFileRoute('/profils')({
  head: () => ({ meta: [
    { title: 'Profila iestatījumi | Examio' }, { name: 'description', content: 'Tava klase, eksāmeni un līmeņi Examio mācību plānā.' },
    { property: 'og:title', content: 'Profila iestatījumi | Examio' }, { property: 'og:description', content: 'Pārvaldi savu klasi un izvēlētos eksāmenus.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: () => <AppShell><PageTitle title="Profila iestatījumi" /><LearningBoundary><Settings /></LearningBoundary></AppShell>,
});

function Settings() {
  const { data } = useSuspenseQuery(learningQuery);
  const [grade, setGrade] = useState(data?.profile.grade ?? '');
  const [exams, setExams] = useState(examSelections(data?.profile.exams));
  const year = examSelections(data?.profile.exams).find(e => e.year)?.year;
  const save = useServerFn(saveProfileSettings);
  const qc = useQueryClient();
  const mutation = useMutation({ mutationFn: () => save({ data: { grade, exams } }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['learning'] }); await qc.invalidateQueries({ queryKey: ['sim-profile'] }); } });
  if (!data) return <SignInToStudy />;
  const cat = catalogFor(grade);
  return <div className="max-w-xl space-y-6">
    <label className="block font-semibold">Klase<select aria-label="Klase" value={grade} onChange={e => { setGrade(e.target.value); setExams([]); mutation.reset(); }} className="mt-2 w-full rounded-xl border bg-card p-3">{GRADES.map(g => <option key={g}>{g}</option>)}</select></label>
    <fieldset className="space-y-3"><legend className="mb-3 font-semibold">Eksāmeni un līmeņi</legend>{cat.subjects.map(s => { const selected = exams.find(e => e.subject === s); return <div key={s} className="space-y-2 border-b pb-3"><label className="flex items-center gap-3"><input type="checkbox" checked={!!selected} onChange={() => { setExams(rows => selected ? rows.filter(e => e.subject !== s) : [...rows, { subject: s, level: cat.levels[0] ?? '', ...(year ? { year } : {}) }]); mutation.reset(); }} className="h-4 w-4 accent-primary" />{s}</label>{selected && <label className="block text-sm text-muted-foreground">Līmenis<select aria-label={`${s} līmenis`} value={selected.level} onChange={e => { setExams(rows => rows.map(x => x.subject === s ? { ...x, level: e.target.value } : x)); mutation.reset(); }} className="mt-1 w-full rounded-xl border bg-card p-2 text-foreground">{cat.levels.map(l => <option key={l}>{l}</option>)}</select></label>}</div>; })}</fieldset>
    <Button variant="cta" disabled={!exams.length || mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? 'Saglabā…' : 'Saglabāt iestatījumus'}</Button>
    {mutation.isSuccess && <p role="status" className="text-primary-strong">Profila iestatījumi saglabāti.</p>}{mutation.error && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
  </div>;
}