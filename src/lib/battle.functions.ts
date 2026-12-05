import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { eligibleTasks } from "./task-access";
import { checkAnswer, clientOptions, isAutoGraded } from "./answer-check";
import { pickRandom } from "./duels";
import type { Json } from "@/integrations/supabase/types";

export type BattleTask = {
  id: string;
  subject: string;
  topic: string;
  type: string;
  question: string;
  options: Json;
};

/** Host picks the questions from their own eligible, auto-graded tasks; answers never leave the server here. */
export const battleQuestions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ subject: z.string().min(1).max(100), count: z.number().int().min(3).max(20) }),
  )
  .handler(async ({ context, data }): Promise<BattleTask[]> => {
    const { tasks } = await eligibleTasks(context);
    const pool = tasks.filter(
      (t) => t.subject === data.subject && isAutoGraded(t.type) && (t.exam_part ?? 1) === 1,
    );
    if (pool.length < data.count)
      throw new Error("Šim priekšmetam vēl nav pietiekami daudz ātro uzdevumu.");
    return pickRandom(pool, data.count).map((t) => ({
      id: t.id,
      subject: t.subject,
      topic: t.topic,
      type: t.type,
      question: t.question,
      options: clientOptions(t),
    }));
  });

/**
 * The host grades every player's answer here. Any approved auto-graded task can be checked (players may be in
 * other grades); the battle gives no XP, so this only reveals what a solved attempt would reveal anyway.
 */
export const battleCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      taskId: z.string().min(1).max(100),
      answers: z
        .array(z.object({ player: z.string().max(100), answer: z.string().max(5000) }))
        .max(60),
    }),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: t } = await supabaseAdmin
      .from("tasks")
      .select("type, answer, options, question, points")
      .eq("id", data.taskId)
      .eq("status", "approved")
      .maybeSingle();
    if (!t || !isAutoGraded(t.type)) throw new Error("Uzdevums nav pieejams.");
    return {
      solution: t.answer,
      results: data.answers.map((a) => ({
        player: a.player,
        correct: !!a.answer.trim() && checkAnswer(t, a.answer).correct,
      })),
    };
  });
