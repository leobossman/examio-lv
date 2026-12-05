import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Flame, UserPlus, Users, X, LogOut, Target } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { LearningBoundary, SignInToStudy } from "@/components/LearningBoundary";
import { supabase } from "@/integrations/supabase/client";
import {
  addFriend,
  createTeam,
  getSocial,
  joinTeam,
  leaveTeam,
  removeFriend,
  respondFriend,
  setTeamGoal,
} from "@/lib/social.functions";

export const socialQuery = {
  queryKey: ["social"],
  queryFn: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user ? getSocial() : null;
  },
  staleTime: 15_000,
};

export const Route = createFileRoute("/draugi")({
  head: () => ({
    meta: [
      { title: "Draugi un komanda | Examio" },
      {
        name: "description",
        content: "Pievieno draugus ar kodu, salīdzini sērijas un XP un krājiet XP kopā komandā.",
      },
      { property: "og:title", content: "Draugi un komanda | Examio" },
      { property: "og:description", content: "Mācīties kopā ir jautrāk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LearningBoundary>
      <Social />
    </LearningBoundary>
  ),
});

const input = "rounded-lg border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring";

function Social() {
  const { data } = useSuspenseQuery(socialQuery);
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ["social"] });
  const [tab, setTab] = useState<"draugi" | "komanda">("draugi");
  if (!data)
    return (
      <AppShell>
        <SignInToStudy />
      </AppShell>
    );
  return (
    <AppShell>
      <PageTitle
        title="Draugi un komanda"
        sub="Mācīties kopā ir jautrāk — salīdziniet sērijas un krājiet XP kopā"
      />
      <div className="mb-6 inline-flex rounded-lg border p-1" role="tablist">
        {(["draugi", "komanda"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-semibold ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {t === "draugi" ? `Draugi (${data.friends.length - 1})` : "Komanda"}
          </button>
        ))}
      </div>
      {tab === "draugi" ? (
        <Friends data={data} refresh={refresh} />
      ) : (
        <Team data={data} refresh={refresh} />
      )}
    </AppShell>
  );
}

type Data = NonNullable<Awaited<ReturnType<typeof getSocial>>>;

function Friends({ data, refresh }: { data: Data; refresh: () => void }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const add = useMutation({
    mutationFn: useServerFn(addFriend) as (v: {
      data: { code: string };
    }) => Promise<{ status: "sent" | "accepted" | "already" | "pending" }>,
    onSuccess: (r) => {
      setCode("");
      setMsg(
        {
          sent: "Uzaicinājums nosūtīts! 📨",
          accepted: "Jūs tagad esat draugi! 🎉",
          already: "Jūs jau esat draugi.",
          pending: "Uzaicinājums jau gaida atbildi.",
        }[r.status],
      );
      refresh();
    },
    onError: (e) => setMsg((e as Error).message),
  });
  const respond = useMutation({ mutationFn: useServerFn(respondFriend), onSuccess: refresh });
  const remove = useMutation({ mutationFn: useServerFn(removeFriend), onSuccess: refresh });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="card-surface overflow-hidden">
        <div className="border-b px-4 py-3 text-sm font-semibold">Šīs nedēļas XP</div>
        <ol>
          {data.friends.map((f, i) => (
            <li
              key={f.id}
              className={`flex items-center gap-3 border-b px-4 py-3 last:border-b-0 ${f.self ? "bg-primary-soft font-semibold" : ""}`}
            >
              <span className="w-6 text-center font-mono">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
              <span className="min-w-0 flex-1 truncate">
                {f.name}
                {f.self && " (tu)"}{" "}
                <span className="text-xs text-muted-foreground" title={f.tier}>
                  {f.tierEmoji}
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Flame className="h-4 w-4 text-primary-strong" />
                {f.streak}
              </span>
              <span className="w-20 text-right font-mono tabular-nums">{f.weekXp} XP</span>
              {!f.self && (
                <button
                  aria-label={`Noņemt ${f.name}`}
                  title="Noņemt draugu"
                  onClick={() => {
                    if (confirm(`Noņemt ${f.name} no draugiem?`))
                      remove.mutate({ data: { id: f.id } });
                  }}
                  className="rounded p-1 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ol>
        {data.friends.length < 2 && (
          <p className="p-4 text-sm text-muted-foreground">
            Vēl nav draugu. Iedod savu kodu klasesbiedriem!
          </p>
        )}
      </section>

      <div className="space-y-4">
        <section className="card-surface p-5">
          <div className="text-sm text-muted-foreground">Tavs drauga kods</div>
          <button
            onClick={() => navigator.clipboard?.writeText(data.myCode)}
            className="mt-1 flex items-center gap-2 font-mono text-3xl font-bold tracking-widest text-primary-strong"
            aria-label="Kopēt kodu"
          >
            {data.myCode}
            <Copy className="h-4 w-4 text-muted-foreground" />
          </button>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setMsg(null);
              add.mutate({ data: { code } });
            }}
          >
            <input
              aria-label="Drauga kods"
              value={code}
              onChange={(e) =>
                setCode(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^0-9A-F]/g, "")
                    .slice(0, 8),
                )
              }
              placeholder="Drauga kods"
              className={`${input} min-w-0 flex-1 font-mono uppercase tracking-widest`}
            />
            <Button type="submit" disabled={code.length !== 8 || add.isPending}>
              <UserPlus /> Pievienot
            </Button>
          </form>
          {msg && (
            <p className="mt-2 text-sm" role="status">
              {msg}
            </p>
          )}
        </section>
        {data.incoming.length > 0 && (
          <section className="card-surface p-5">
            <h2 className="font-bold">Uzaicinājumi</h2>
            <ul className="mt-3 space-y-2">
              {data.incoming.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <span className="flex-1">{p.name}</span>
                  <Button
                    size="sm"
                    onClick={() => respond.mutate({ data: { id: p.id, accept: true } })}
                  >
                    <Check /> Pieņemt
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label="Noraidīt"
                    onClick={() => respond.mutate({ data: { id: p.id, accept: false } })}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.outgoing.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Gaida atbildi: {data.outgoing.map((p) => p.name).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}

function Team({ data, refresh }: { data: Data; refresh: () => void }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const onError = (e: unknown) => setErr((e as Error).message);
  const create = useMutation({ mutationFn: useServerFn(createTeam), onSuccess: refresh, onError });
  const join = useMutation({ mutationFn: useServerFn(joinTeam), onSuccess: refresh, onError });
  const leave = useMutation({ mutationFn: useServerFn(leaveTeam), onSuccess: refresh, onError });
  const goal = useMutation({ mutationFn: useServerFn(setTeamGoal), onSuccess: refresh, onError });
  const t = data.team;
  if (!t)
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card-surface p-6">
          <Users className="h-8 w-8 text-primary-strong" />
          <h2 className="mt-2 text-xl font-bold">Izveidot komandu</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Piemēram, visa klase vai draugu grupa. Kopā krājiet XP nedēļas mērķim.
          </p>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setErr(null);
              create.mutate({ data: { name } });
            }}
          >
            <input
              aria-label="Komandas nosaukums"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 40))}
              placeholder="12.B ūdenslīdēji"
              className={`${input} min-w-0 flex-1`}
            />
            <Button
              type="submit"
              variant="cta"
              disabled={name.trim().length < 2 || create.isPending}
            >
              Izveidot
            </Button>
          </form>
        </section>
        <section className="card-surface p-6">
          <UserPlus className="h-8 w-8 text-primary-strong" />
          <h2 className="mt-2 text-xl font-bold">Pievienoties komandai</h2>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setErr(null);
              join.mutate({ data: { code } });
            }}
          >
            <input
              aria-label="Komandas kods"
              value={code}
              onChange={(e) =>
                setCode(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 6),
                )
              }
              placeholder="KODS"
              className={`${input} w-36 text-center font-mono uppercase tracking-[0.3em]`}
            />
            <Button type="submit" disabled={code.length !== 6 || join.isPending}>
              Pievienoties
            </Button>
          </form>
        </section>
        {err && (
          <p role="alert" className="text-destructive md:col-span-2">
            {err}
          </p>
        )}
      </div>
    );
  const pct = Math.min(100, Math.round((t.total / t.goal) * 100));
  return (
    <div className="space-y-6">
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{t.name}</h2>
            <button
              onClick={() => navigator.clipboard?.writeText(t.code)}
              className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"
            >
              Kods:{" "}
              <span className="font-mono font-bold tracking-widest text-foreground">{t.code}</span>
              <Copy className="h-3 w-3" />
            </button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Iziet no komandas?")) leave.mutate({});
            }}
          >
            <LogOut /> Iziet
          </Button>
        </div>
        <div className="mt-6 flex items-center gap-2 text-sm font-semibold">
          <Target className="h-4 w-4 text-primary-strong" /> Nedēļas mērķis
        </div>
        <div className="mt-2 flex items-baseline justify-between font-mono">
          <span className="text-3xl font-bold">{t.total} XP</span>
          <span className="text-muted-foreground">/ {t.goal} XP</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {pct >= 100
            ? "Mērķis sasniegts! 🎉 Lieliska komanda."
            : `Vēl ${t.goal - t.total} XP līdz mērķim. Katrs pareizs uzdevums = 10 XP.`}
        </p>
        {t.owner && (
          <label className="mt-4 flex items-center gap-2 text-sm">
            Mainīt mērķi
            <select
              value={t.goal}
              onChange={(e) => goal.mutate({ data: { goal: Number(e.target.value) } })}
              className="rounded-lg border bg-background p-1.5"
            >
              {[500, 1000, 2000, 3000, 5000, 10000].map((g) => (
                <option key={g} value={g}>
                  {g} XP
                </option>
              ))}
            </select>
          </label>
        )}
      </section>
      <section className="card-surface overflow-hidden">
        <div className="border-b px-4 py-3 text-sm font-semibold">
          Dalībnieki ({t.members.length})
        </div>
        <ol>
          {t.members.map((m, i) => (
            <li
              key={m.id}
              className={`flex items-center gap-3 border-b px-4 py-3 last:border-b-0 ${m.self ? "bg-primary-soft font-semibold" : ""}`}
            >
              <span className="w-6 text-center font-mono">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
              <span className="min-w-0 flex-1 truncate">
                {m.name}
                {m.self && " (tu)"}
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Flame className="h-4 w-4 text-primary-strong" />
                {m.streak}
              </span>
              <span className="w-20 text-right font-mono tabular-nums">{m.weekXp} XP</span>
            </li>
          ))}
        </ol>
      </section>
      {err && (
        <p role="alert" className="text-destructive">
          {err}
        </p>
      )}
    </div>
  );
}
