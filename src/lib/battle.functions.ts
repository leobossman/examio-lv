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
  /** Signed by the server for the host who started the battle; battleCheck grades only tasks with a valid ticket. */
  ticket: string;
};

const TICKET_HOURS = 3;

async function sign(text: string) {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!secret) throw new Error("Serveris nav konfigurēts.");
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`battle:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}
const ticketText = (userId: string, taskId: string, expires: number) =>
  `${userId}|${taskId}|${expires}`;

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
    const expires = Date.now() + TICKET_HOURS * 3600_000;
    return Promise.all(
      pickRandom(pool, data.count).map(async (t) => ({
        id: t.id,
        subject: t.subject,
        topic: t.topic,
        type: t.type,
        question: t.question,
        options: clientOptions(t),
        ticket: `${expires}.${await sign(ticketText(context.userId, t.id, expires))}`,
      })),
    );
  });

/**
 * The host grades every player's answer here (players may be in other grades). Only a task this host got from
 * battleQuestions, with its unexpired ticket, can be checked, so no one can read answers for arbitrary tasks.
 */
export const battleCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      taskId: z.string().min(1).max(100),
      ticket: z.string().min(1).max(200),
      answers: z
        .array(z.object({ player: z.string().max(100), answer: z.string().max(5000) }))
        .max(60),
    }),
  )
  .handler(async ({ data, context }) => {
    const [exp, sig] = data.ticket.split(".");
    const expires = Number(exp);
    if (
      !sig ||
      !Number.isFinite(expires) ||
      expires < Date.now() ||
      sig !== (await sign(ticketText(context.userId, data.taskId, expires)))
    )
      throw new Error("Uzdevums nav pieejams.");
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
