import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicName, tierFor } from "./league";
import {
  codeRange,
  friendCode,
  isFriendCode,
  isTeamCode,
  MAX_FRIENDS,
  MAX_TEAM,
  TEAM_CODE_CHARS,
} from "./social";
import { weeklyXpByUser } from "./weekly-xp.server";

const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;

export type Person = {
  id: string;
  name: string;
  streak: number;
  weekXp: number;
  tier: string;
  tierEmoji: string;
};

async function people(ids: string[]): Promise<Map<string, Person>> {
  const db = await admin();
  const out = new Map<string, Person>();
  if (!ids.length) return out;
  const [{ data }, { xp }] = await Promise.all([
    db.from("profiles").select("id, display_name, streak, xp").in("id", ids),
    weeklyXpByUser(db, ids),
  ]);
  for (const p of data ?? []) {
    const t = tierFor(p.xp);
    out.set(p.id, {
      id: p.id,
      name: publicName(p.display_name),
      streak: p.streak,
      weekXp: xp.get(p.id) ?? 0,
      tier: t.name,
      tierEmoji: t.emoji,
    });
  }
  return out;
}

export const getSocial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const me = context.userId;
    const { data: rows, error } = await context.supabase
      .from("friendships")
      .select("requester, addressee, status")
      .or(`requester.eq.${me},addressee.eq.${me}`);
    if (error) throw new Error("Neizdevās ielādēt draugus.");
    const friends = (rows ?? [])
      .filter((r) => r.status === "accepted")
      .map((r) => (r.requester === me ? r.addressee : r.requester));
    const incoming = (rows ?? [])
      .filter((r) => r.status === "pending" && r.addressee === me)
      .map((r) => r.requester);
    const outgoing = (rows ?? [])
      .filter((r) => r.status === "pending" && r.requester === me)
      .map((r) => r.addressee);

    const { data: membership } = await context.supabase
      .from("team_members")
      .select("team_id")
      .eq("user_id", me)
      .maybeSingle();
    let team: null | {
      id: string;
      name: string;
      code: string;
      owner: boolean;
      goal: number;
      memberIds: string[];
    } = null;
    if (membership) {
      const [{ data: t }, { data: members }] = await Promise.all([
        context.supabase
          .from("teams")
          .select("id, name, code, owner, weekly_goal_xp")
          .eq("id", membership.team_id)
          .single(),
        context.supabase.from("team_members").select("user_id").eq("team_id", membership.team_id),
      ]);
      if (t)
        team = {
          id: t.id,
          name: t.name,
          code: t.code,
          owner: t.owner === me,
          goal: t.weekly_goal_xp,
          memberIds: (members ?? []).map((m) => m.user_id),
        };
    }
    const all = await people([
      ...new Set([me, ...friends, ...incoming, ...outgoing, ...(team?.memberIds ?? [])]),
    ]);
    const pick = (ids: string[]) => ids.map((id) => all.get(id)).filter((p): p is Person => !!p);
    const teamPeople = team ? pick(team.memberIds).sort((a, b) => b.weekXp - a.weekXp) : [];
    return {
      myCode: friendCode(me),
      me: all.get(me) ?? null,
      friends: pick([me, ...friends])
        .sort((a, b) => b.weekXp - a.weekXp)
        .map((p) => ({ ...p, self: p.id === me })),
      incoming: pick(incoming),
      outgoing: pick(outgoing),
      team: team
        ? {
            name: team.name,
            code: team.code,
            owner: team.owner,
            goal: team.goal,
            total: teamPeople.reduce((s, p) => s + p.weekXp, 0),
            members: teamPeople.map((p) => ({ ...p, self: p.id === me })),
          }
        : null,
    };
  });

export const addFriend = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: z.string().trim().toUpperCase() }))
  .handler(async ({ context, data }): Promise<{ status: "sent" | "accepted" | "already" | "pending" }> => {
    if (!isFriendCode(data.code))
      throw new Error("Drauga kodam jābūt 8 simboliem (cipari un burti A–F).");
    if (data.code === friendCode(context.userId)) throw new Error("Tas ir tavs paša kods 🙂");
    const db = await admin();
    const r = codeRange(data.code);
    const { data: found } = await db
      .from("profiles")
      .select("id")
      .gte("id", r.from)
      .lte("id", r.to)
      .limit(2);
    if (!found?.length) throw new Error("Skolēns ar šādu kodu nav atrasts.");
    if (found.length > 1) throw new Error("Kods nav viennozīmīgs — palūdz draugam pievienot tevi.");
    const other = found[0]!.id;
    const { count } = await db
      .from("friendships")
      .select("*", { count: "exact", head: true })
      .or(`requester.eq.${context.userId},addressee.eq.${context.userId}`);
    if ((count ?? 0) >= MAX_FRIENDS) throw new Error(`Var būt līdz ${MAX_FRIENDS} draugiem.`);
    const { data: existing } = await db
      .from("friendships")
      .select("requester, status")
      .or(
        `and(requester.eq.${context.userId},addressee.eq.${other}),and(requester.eq.${other},addressee.eq.${context.userId})`,
      )
      .maybeSingle();
    if (existing?.status === "accepted") return { status: "already" };
    if (existing && existing.requester === other) {
      await db
        .from("friendships")
        .update({ status: "accepted" })
        .eq("requester", other)
        .eq("addressee", context.userId);
      return { status: "accepted" };
    }
    if (existing) return { status: "pending" };
    const { error } = await db
      .from("friendships")
      .insert({ requester: context.userId, addressee: other });
    if (error) throw new Error("Neizdevās nosūtīt uzaicinājumu.");
    return { status: "sent" };
  });

export const respondFriend = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), accept: z.boolean() }))
  .handler(async ({ context, data }) => {
    const db = await admin();
    const q = db.from("friendships");
    const { error } = data.accept
      ? await q
          .update({ status: "accepted" })
          .eq("requester", data.id)
          .eq("addressee", context.userId)
          .eq("status", "pending")
      : await q
          .delete()
          .eq("requester", data.id)
          .eq("addressee", context.userId)
          .eq("status", "pending");
    if (error) throw new Error("Neizdevās saglabāt.");
    return { ok: true };
  });

export const removeFriend = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const db = await admin();
    const { error } = await db
      .from("friendships")
      .delete()
      .or(
        `and(requester.eq.${context.userId},addressee.eq.${data.id}),and(requester.eq.${data.id},addressee.eq.${context.userId})`,
      );
    if (error) throw new Error("Neizdevās noņemt draugu.");
    return { ok: true };
  });

const teamCode = () =>
  Array.from(
    { length: 6 },
    () => TEAM_CODE_CHARS[Math.floor(Math.random() * TEAM_CODE_CHARS.length)],
  ).join("");

export const createTeam = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ name: z.string().trim().min(2).max(40) }))
  .handler(async ({ context, data }) => {
    const db = await admin();
    const { data: has } = await db
      .from("team_members")
      .select("team_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (has) throw new Error("Tu jau esi komandā. Vispirms izej no tās.");
    for (let i = 0; i < 5; i++) {
      const { data: t, error } = await db
        .from("teams")
        .insert({ name: data.name, code: teamCode(), owner: context.userId })
        .select("id, code")
        .single();
      if (error?.code === "23505") continue; // code taken, try another
      if (error || !t) throw new Error("Neizdevās izveidot komandu.");
      const m = await db.from("team_members").insert({ team_id: t.id, user_id: context.userId });
      if (m.error) {
        await db.from("teams").delete().eq("id", t.id);
        throw new Error("Neizdevās izveidot komandu.");
      }
      return { code: t.code };
    }
    throw new Error("Neizdevās izveidot komandu. Mēģini vēlreiz.");
  });

export const joinTeam = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: z.string().trim().toUpperCase() }))
  .handler(async ({ context, data }) => {
    if (!isTeamCode(data.code)) throw new Error("Komandas kodam jābūt 6 simboliem.");
    const db = await admin();
    const { data: t } = await db.from("teams").select("id").eq("code", data.code).maybeSingle();
    if (!t) throw new Error("Komanda ar šādu kodu nav atrasta.");
    const { count } = await db
      .from("team_members")
      .select("*", { count: "exact", head: true })
      .eq("team_id", t.id);
    if ((count ?? 0) >= MAX_TEAM) throw new Error(`Komandā var būt līdz ${MAX_TEAM} dalībniekiem.`);
    const { error } = await db
      .from("team_members")
      .insert({ team_id: t.id, user_id: context.userId });
    if (error)
      throw new Error(
        error.code === "23505"
          ? "Tu jau esi komandā. Vispirms izej no tās."
          : "Neizdevās pievienoties.",
      );
    return { ok: true };
  });

export const leaveTeam = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await admin();
    const { data: m } = await db
      .from("team_members")
      .select("team_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!m) return { ok: true };
    await db.from("team_members").delete().eq("user_id", context.userId);
    const { data: rest } = await db
      .from("team_members")
      .select("user_id")
      .eq("team_id", m.team_id)
      .order("joined_at")
      .limit(1);
    if (!rest?.length) await db.from("teams").delete().eq("id", m.team_id);
    else
      await db
        .from("teams")
        .update({ owner: rest[0]!.user_id })
        .eq("id", m.team_id)
        .eq("owner", context.userId);
    return { ok: true };
  });

export const setTeamGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ goal: z.number().int().min(100).max(100000) }))
  .handler(async ({ context, data }) => {
    const db = await admin();
    const { error } = await db
      .from("teams")
      .update({ weekly_goal_xp: data.goal })
      .eq("owner", context.userId);
    if (error) throw new Error("Neizdevās saglabāt mērķi.");
    return { ok: true };
  });
