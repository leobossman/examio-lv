import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { matchesExam } from './task-scope';

export async function eligibleTasks(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data: profile, error } = await context.supabase.from('profiles').select('*').eq('id', context.userId).single();
  if (error || !profile) throw new Error('Neizdevās ielādēt profilu.');
  const tasks = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error: taskError } = await context.supabase.from('tasks').select('*').eq('status', 'approved').not('level', 'is', null).order('id').range(offset, offset + 999);
    if (taskError) throw new Error('Neizdevās ielādēt uzdevumus.');
    tasks.push(...(data ?? []).filter(t => matchesExam(t, profile)));
    if (!data || data.length < 1000) break;
  }
  return { profile, tasks };
}