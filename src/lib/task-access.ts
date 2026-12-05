import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { examSelections, matchesExam } from './task-scope';
import { taskLevelFor } from './exam-catalog';

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
type TaskRow = Database['public']['Tables']['tasks']['Row'];

async function ownProfile(context: Ctx) {
  const { data: profile, error } = await context.supabase.from('profiles').select('*').eq('id', context.userId).single();
  if (error || !profile) throw new Error('Neizdevās ielādēt profilu.');
  return profile;
}

/** Approved tasks for the profile's grade and chosen exam levels; only those subjects and levels are queried. */
export async function eligibleTasks(context: Ctx) {
  const profile = await ownProfile(context);
  const tasks: TaskRow[] = [];
  const exams = examSelections(profile.exams);
  if (!profile.grade || !exams.length) return { profile, tasks };
  const subjects = [...new Set(exams.map(e => e.subject))];
  const levels = [...new Set(exams.map(e => taskLevelFor(profile.grade ?? '', e.level)))];
  for (let offset = 0; ; offset += 1000) {
    const { data, error: taskError } = await context.supabase.from('tasks').select('*').eq('status', 'approved').in('subject', subjects).in('level', levels).order('id').range(offset, offset + 999);
    if (taskError) throw new Error('Neizdevās ielādēt uzdevumus.');
    tasks.push(...(data ?? []).filter(t => matchesExam(t, profile)));
    if (!data || data.length < 1000) break;
  }
  return { profile, tasks };
}

/** One approved task, only when it matches the profile's grade and exam level. */
export async function eligibleTask(context: Ctx, id: string) {
  const profile = await ownProfile(context);
  const { data } = await context.supabase.from('tasks').select('*').eq('id', id).eq('status', 'approved').maybeSingle();
  return data && matchesExam(data, profile) ? data : null;
}
