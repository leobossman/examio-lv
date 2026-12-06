import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { examSelections, matchesExam } from "./task-scope";
import { taskLevelFor } from "./exam-catalog";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

/**
 * Columns a signed-in student may read. answer, explanation and steps are not granted to the signed-in role:
 * they are read with the service client only after a server-side check (withSolutions).
 */
export const PUBLIC_TASK_COLUMNS =
  "id, subject, grades, topic, type, question, options, points, difficulty, level, exam_part" as const;
export type PublicTask = {
  id: string;
  subject: string;
  grades: string[];
  topic: string;
  type: string;
  question: string;
  options: Json;
  points: number;
  difficulty: number;
  level: string | null;
  exam_part: number | null;
};
export type TaskSolution = { answer: string; explanation: string; steps: Json };

async function ownProfile(context: Ctx) {
  const { data: profile, error } = await context.supabase
    .from("profiles")
    .select("*")
    .eq("id", context.userId)
    .single();
  if (error || !profile) throw new Error("Neizdevās ielādēt profilu.");
  return profile;
}

/** Approved tasks for the profile's grade and chosen exam levels, without solutions; only those subjects and levels are queried. */
export async function eligibleTasks(context: Ctx) {
  const profile = await ownProfile(context);
  const tasks: PublicTask[] = [];
  const exams = examSelections(profile.exams);
  if (!profile.grade || !exams.length) return { profile, tasks };
  const subjects = [...new Set(exams.map((e) => e.subject))];
  const levels = [...new Set(exams.map((e) => taskLevelFor(profile.grade ?? "", e.level)))];
  for (let offset = 0; ; offset += 1000) {
    const { data, error: taskError } = await context.supabase
      .from("tasks")
      .select(PUBLIC_TASK_COLUMNS)
      .eq("status", "approved")
      .in("subject", subjects)
      .in("level", levels)
      .order("id")
      .range(offset, offset + 999);
    if (taskError) throw new Error("Neizdevās ielādēt uzdevumus.");
    tasks.push(...(data ?? []).filter((t) => matchesExam(t, profile)));
    if (!data || data.length < 1000) break;
  }
  return { profile, tasks };
}

/** One approved task without its solution, only when it matches the profile's grade and exam level. */
export async function eligibleTask(context: Ctx, id: string) {
  const profile = await ownProfile(context);
  const { data } = await context.supabase
    .from("tasks")
    .select(PUBLIC_TASK_COLUMNS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  return data && matchesExam(data, profile) ? (data as PublicTask) : null;
}

/** Adds answer, explanation and steps to tasks the caller already passed an access check for (service client, server only). */
export async function withSolutions<T extends { id: string }>(
  tasks: T[],
): Promise<(T & TaskSolution)[]> {
  if (!tasks.length) return [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ids = [...new Set(tasks.map((t) => t.id))];
  const found = new Map<string, TaskSolution>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabaseAdmin
      .from("tasks")
      .select("id, answer, explanation, steps")
      .in("id", ids.slice(i, i + 200));
    if (error) throw new Error("Neizdevās ielādēt uzdevumus.");
    for (const row of data ?? [])
      found.set(row.id, { answer: row.answer, explanation: row.explanation, steps: row.steps });
  }
  return tasks.flatMap((t) => {
    const s = found.get(t.id);
    return s ? [{ ...t, ...s }] : [];
  });
}

/** eligibleTask plus its solution, for grading and explanation endpoints. */
export async function eligibleTaskWithSolution(context: Ctx, id: string) {
  const task = await eligibleTask(context, id);
  return task ? ((await withSolutions([task]))[0] ?? null) : null;
}
