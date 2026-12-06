import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Copy, Crown, Play, Users, Swords } from "lucide-react";
import { AppShell, PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { TaskInput } from "@/components/TaskInput";
import { supabase } from "@/integrations/supabase/client";
import { learningQuery } from "@/lib/learning-query";
import { examSelections } from "@/lib/task-scope";
import { battleCheck, battleQuestions, type BattleTask } from "@/lib/battle.functions";
import { isComplete, readableAnswer, typeLabel } from "@/lib/answer-check";
import { publicName } from "@/lib/league";

export const Route = createFileRoute("/cinas")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Klases cīņa — tiešsaistes viktorīna | Examio" },
      {
        name: "description",
        content:
          "Izveido istabu, iedod kodu klasesbiedriem un sacenties reāllaikā ar CE uzdevumiem.",
      },
      { property: "og:title", content: "Klases cīņa | Examio" },
      { property: "og:description", content: "Reāllaika CE viktorīna visai klasei." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Battle,
});

type Score = { id: string; name: string; score: number; last?: boolean | undefined };
type State =
  | { phase: "lobby" }
  | {
      phase: "question";
      index: number;
      total: number;
      task: BattleTask;
      endsAt: number;
      scores: Score[];
    }
  | {
      phase: "reveal";
      index: number;
      total: number;
      task: BattleTask;
      solution: string;
      scores: Score[];
    }
  | { phase: "end"; scores: Score[] };

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () =>
  Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join(
    "",
  );
const secondsFor = (type: string) =>
  ["mc", "tf", "short", "numeric", "error"].includes(type) ? 30 : 50;
const REVEAL_MS = 6000;

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function Battle() {
  const { data } = useQuery(learningQuery);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [role, setRole] = useState<"host" | "player" | null>(null);
  const [code, setCode] = useState("");
  useEffect(() => {
    supabase.auth
      .getUser()
      .then(({ data: u }) => u.user && setMe({ id: u.user.id, name: publicName(null) }));
  }, []);
  const name = publicName(data?.profile?.display_name);
  if (!me)
    return (
      <AppShell>
        <PageTitle title="Klases cīņa" />
        <p className="card-surface p-6">Pieslēdzies, lai piedalītos klases cīņā.</p>
      </AppShell>
    );
  if (role === "host")
    return (
      <Host
        code={code}
        me={{ ...me, name }}
        subjects={
          data?.profile
            ? [...new Set(examSelections(data.profile.exams).map((e) => e.subject))]
            : []
        }
      />
    );
  if (role === "player")
    return <Player code={code} me={{ ...me, name }} onLeave={() => setRole(null)} />;
  return (
    <AppShell>
      <PageTitle
        title="Klases cīņa"
        sub="Kā Kahoot, tikai ar CE uzdevumiem. Viens izveido istabu, pārējie pievienojas ar kodu."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card-surface p-6">
          <Crown className="h-8 w-8 text-primary-strong" />
          <h2 className="mt-2 text-xl font-bold">Izveidot istabu</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tu vadi spēli (piem., uz klases ekrāna), izvēlies priekšmetu un sāc, kad visi ir klāt.
          </p>
          <Button
            className="mt-4"
            variant="cta"
            onClick={() => {
              setCode(newCode());
              setRole("host");
            }}
          >
            <Play /> Izveidot
          </Button>
        </section>
        <section className="card-surface p-6">
          <Users className="h-8 w-8 text-primary-strong" />
          <h2 className="mt-2 text-xl font-bold">Pievienoties</h2>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim().length === 5) setRole("player");
            }}
          >
            <input
              aria-label="Istabas kods"
              value={code}
              onChange={(e) =>
                setCode(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 5),
                )
              }
              placeholder="KODS"
              className="w-36 rounded-lg border bg-background px-3 py-2 text-center font-mono text-xl tracking-[0.3em] uppercase outline-none focus:ring-2 focus:ring-ring"
            />
            <Button type="submit" disabled={code.length !== 5}>
              Ienākt
            </Button>
          </form>
        </section>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Klases cīņa ir draudzīga spēle — XP par to netiek piešķirts.
      </p>
    </AppShell>
  );
}

function useChannel(
  code: string,
  me: { id: string; name: string },
  host: boolean,
  onState?: (s: State) => void,
  onAnswer?: (a: { id: string; index: number; answer: string; at: number }) => void,
) {
  const [players, setPlayers] = useState<{ id: string; name: string }[]>([]);
  const ref = useRef<RealtimeChannel | null>(null);
  const cbs = useRef({ onState, onAnswer });
  cbs.current = { onState, onAnswer };
  useEffect(() => {
    const ch = supabase.channel(`examio-battle-${code}`, {
      config: { broadcast: { self: false, ack: false }, presence: { key: me.id } },
    });
    ch.on("broadcast", { event: "state" }, ({ payload }) => cbs.current.onState?.(payload as State))
      .on("broadcast", { event: "answer" }, ({ payload }) =>
        cbs.current.onAnswer?.(
          payload as { id: string; index: number; answer: string; at: number },
        ),
      )
      .on("presence", { event: "sync" }, () => {
        const st = ch.presenceState<{ name: string; host: boolean }>();
        setPlayers(
          Object.entries(st).flatMap(([id, metas]) =>
            metas[0] && !metas[0].host ? [{ id, name: metas[0].name }] : [],
          ),
        );
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") await ch.track({ name: me.name, host });
      });
    ref.current = ch;
    return () => {
      supabase.removeChannel(ch);
    };
  }, [code, me.id, me.name, host]);
  return {
    players,
    send: (event: "state" | "answer", payload: unknown) =>
      ref.current?.send({ type: "broadcast", event, payload }),
  };
}

function Scoreboard({ scores, highlight }: { scores: Score[]; highlight?: string }) {
  const sorted = [...scores].sort((a, b) => b.score - a.score);
  return (
    <ol className="card-surface divide-y">
      {sorted.slice(0, 10).map((s, i) => (
        <li
          key={s.id}
          className={`flex items-center gap-3 px-4 py-2 ${s.id === highlight ? "bg-primary-soft font-semibold" : ""}`}
        >
          <span className="w-6 font-mono">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
          <span className="flex-1 truncate">{s.name}</span>
          {s.last !== undefined && <span aria-hidden>{s.last ? "✅" : "❌"}</span>}
          <span className="font-mono tabular-nums">{s.score}</span>
        </li>
      ))}
    </ol>
  );
}

function Host({
  code,
  me,
  subjects,
}: {
  code: string;
  me: { id: string; name: string };
  subjects: string[];
}) {
  const [subject, setSubject] = useState(subjects[0] ?? "");
  const [count, setCount] = useState(10);
  const [state, setState] = useState<State>({ phase: "lobby" });
  const [error, setError] = useState<string | null>(null);
  const tasks = useRef<BattleTask[]>([]);
  const answers = useRef(new Map<string, { answer: string; at: number }>());
  const scores = useRef(new Map<string, Score>());
  const stateRef = useRef(state);
  stateRef.current = state;
  const getQuestions = useServerFn(battleQuestions);
  const check = useServerFn(battleCheck);
  const { players, send } = useChannel(code, me, true, undefined, (a) => {
    const s = stateRef.current;
    if (s.phase === "question" && a.index === s.index && !answers.current.has(a.id))
      answers.current.set(a.id, { answer: a.answer, at: Math.min(a.at, Date.now()) });
  });
  const now = useNow(state.phase === "question");
  const board = (): Score[] =>
    players.map((p) => scores.current.get(p.id) ?? { id: p.id, name: p.name, score: 0 });
  const publish = (s: State) => {
    setState(s);
    send("state", s);
  };

  // late joiners and dropped messages: resend the current state every 3 s
  useEffect(() => {
    const t = setInterval(() => {
      if (stateRef.current.phase !== "lobby") send("state", stateRef.current);
    }, 3000);
    return () => clearInterval(t);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const ask = (index: number) => {
    const task = tasks.current[index];
    if (!task) return;
    answers.current = new Map();
    publish({
      phase: "question",
      index,
      total: tasks.current.length,
      task,
      endsAt: Date.now() + secondsFor(task.type) * 1000,
      scores: board().map((s) => ({ ...s, last: undefined })),
    });
  };
  const reveal = async () => {
    const s = stateRef.current;
    if (s.phase !== "question") return;
    const list = [...answers.current].map(([player, a]) => ({ player, answer: a.answer }));
    let solution = "";
    try {
      const r = await check({ data: { taskId: s.task.id, ticket: s.task.ticket, answers: list } });
      solution = r.solution;
      const total = secondsFor(s.task.type) * 1000;
      for (const p of players) {
        const prev = scores.current.get(p.id) ?? { id: p.id, name: p.name, score: 0 };
        const res = r.results.find((x) => x.player === p.id);
        const a = answers.current.get(p.id);
        const bonus =
          res?.correct && a ? 500 + Math.round(500 * Math.max(0, (s.endsAt - a.at) / total)) : 0;
        scores.current.set(p.id, {
          id: p.id,
          name: p.name,
          score: prev.score + bonus,
          last: !!res?.correct,
        });
      }
    } catch (e) {
      setError((e as Error).message);
    }
    publish({
      phase: "reveal",
      index: s.index,
      total: s.total,
      task: s.task,
      solution,
      scores: board(),
    });
  };
  // end the question when time is up or everyone has answered
  useEffect(() => {
    if (state.phase !== "question") return;
    if (now >= state.endsAt || (players.length > 0 && answers.current.size >= players.length))
      reveal();
  }, [now, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state.phase !== "reveal") return;
    const t = setTimeout(
      () =>
        state.index + 1 < state.total
          ? ask(state.index + 1)
          : publish({ phase: "end", scores: board() }),
      REVEAL_MS,
    );
    return () => clearTimeout(t);
  }, [state.phase, state.phase === "reveal" ? state.index : -1]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    setError(null);
    try {
      tasks.current = await getQuestions({ data: { subject, count } });
      scores.current = new Map(players.map((p) => [p.id, { id: p.id, name: p.name, score: 0 }]));
      ask(0);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <AppShell>
      <PageTitle title="Klases cīņa" sub="Tu vadi spēli" />
      {state.phase === "lobby" && (
        <section className="card-surface p-6 text-center">
          <div className="text-sm text-muted-foreground">Istabas kods</div>
          <button
            className="mx-auto mt-1 flex items-center gap-2 font-mono text-6xl font-bold tracking-[0.25em] text-primary-strong"
            onClick={() => navigator.clipboard?.writeText(code)}
            aria-label="Kopēt kodu"
          >
            {code}
            <Copy className="h-5 w-5 text-muted-foreground" />
          </button>
          <p className="mt-2 text-sm text-muted-foreground">
            Klasesbiedri: Examio → Klases cīņa → Pievienoties
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {players.length ? (
              players.map((p) => (
                <span key={p.id} className="rounded-full bg-muted px-3 py-1 text-sm">
                  {p.name}
                </span>
              ))
            ) : (
              <span className="text-muted-foreground">Gaidām spēlētājus…</span>
            )}
          </div>
          <div className="mx-auto mt-6 flex max-w-md flex-wrap items-end justify-center gap-3 text-left">
            <label className="text-sm">
              Priekšmets
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 block rounded-lg border bg-background p-2"
              >
                {subjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Jautājumi
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="mt-1 block rounded-lg border bg-background p-2"
              >
                {[5, 10, 15].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <Button variant="cta" disabled={!players.length || !subject} onClick={start}>
              <Swords /> Sākt ({players.length})
            </Button>
          </div>
        </section>
      )}
      {(state.phase === "question" || state.phase === "reveal") && (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <section className="card-surface p-6">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {state.index + 1}. / {state.total} · {typeLabel(state.task.type)}
              </span>
              {state.phase === "question" && (
                <span className="font-mono text-2xl font-bold text-foreground">
                  {Math.max(0, Math.ceil((state.endsAt - now) / 1000))}
                </span>
              )}
            </div>
            <p className="mt-3 whitespace-pre-line text-xl font-semibold">{state.task.question}</p>
            {state.phase === "question" && (
              <p className="mt-4 text-muted-foreground">
                Atbildējuši: {answers.current.size} / {players.length}
              </p>
            )}
            {state.phase === "reveal" && state.solution && (
              <p className="mt-4 rounded-lg bg-success/15 p-3 font-semibold">
                Pareizi: {readableAnswer(state.task, state.solution)}
              </p>
            )}
          </section>
          <Scoreboard scores={state.scores} />
        </div>
      )}
      {state.phase === "end" && <Podium scores={state.scores} />}
      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}
    </AppShell>
  );
}

function Podium({ scores, me }: { scores: Score[]; me?: string }) {
  const top = [...scores].sort((a, b) => b.score - a.score);
  return (
    <section className="text-center">
      <div className="text-6xl">🏆</div>
      <h2 className="mt-2 text-3xl font-bold">
        {top[0] ? `${top[0].name} uzvar!` : "Spēle beigusies"}
      </h2>
      <div className="mx-auto mt-6 max-w-md text-left">
        <Scoreboard scores={top} {...(me ? { highlight: me } : {})} />
      </div>
    </section>
  );
}

function Player({
  code,
  me,
  onLeave,
}: {
  code: string;
  me: { id: string; name: string };
  onLeave: () => void;
}) {
  const [state, setState] = useState<State>({ phase: "lobby" });
  const [value, setValue] = useState("");
  const [sentFor, setSentFor] = useState(-1);
  const lastIndex = useRef(-1);
  const { send } = useChannel(code, me, false, (s) => {
    if (s.phase === "question" && s.index !== lastIndex.current) {
      lastIndex.current = s.index;
      setValue("");
    }
    setState(s);
  });
  const now = useNow(state.phase === "question");
  const mine = useMemo(
    () => (state.phase !== "lobby" ? state.scores.find((s) => s.id === me.id) : undefined),
    [state, me.id],
  );
  return (
    <AppShell>
      <PageTitle title={`Klases cīņa · ${code}`} sub={`Tu spēlē kā ${me.name}`} />
      {state.phase === "lobby" && (
        <section className="card-surface p-6 text-center">
          <div className="text-5xl">⏳</div>
          <p className="mt-2 text-lg font-semibold">Gaidām, kamēr vadītājs sāks…</p>
          <Button variant="outline" className="mt-4" onClick={onLeave}>
            Iziet
          </Button>
        </section>
      )}
      {state.phase === "question" && (
        <section className="card-surface p-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {state.index + 1}. / {state.total}
            </span>
            <span className="font-mono text-2xl font-bold text-foreground">
              {Math.max(0, Math.ceil((state.endsAt - now) / 1000))}
            </span>
          </div>
          <p className="mt-3 whitespace-pre-line text-lg font-semibold">{state.task.question}</p>
          <div className="mt-4">
            <TaskInput
              task={state.task}
              value={value}
              onChange={setValue}
              disabled={sentFor === state.index}
              preshuffled
            />
          </div>
          {sentFor === state.index ? (
            <p className="mt-4 font-semibold">Atbilde nosūtīta! Gaidām pārējos… 🤞</p>
          ) : (
            <Button
              className="mt-4"
              variant="cta"
              disabled={!isComplete(state.task, value) || now > state.endsAt}
              onClick={() => {
                send("answer", { id: me.id, index: state.index, answer: value, at: Date.now() });
                setSentFor(state.index);
              }}
            >
              Atbildēt
            </Button>
          )}
        </section>
      )}
      {state.phase === "reveal" && (
        <section className="card-surface p-6 text-center">
          <div className="text-6xl">{mine?.last ? "✅" : "❌"}</div>
          <p className="mt-2 text-xl font-bold">{mine?.last ? "Pareizi!" : "Šoreiz ne"}</p>
          {state.solution && (
            <p className="mt-2 text-muted-foreground">
              Pareizi: {readableAnswer(state.task, state.solution)}
            </p>
          )}
          <p className="mt-2 font-mono text-lg">{mine?.score ?? 0} punkti</p>
        </section>
      )}
      {state.phase === "end" && (
        <>
          <Podium scores={state.scores} me={me.id} />
          <div className="mt-6 text-center">
            <Button variant="outline" onClick={onLeave}>
              Atpakaļ
            </Button>
          </div>
        </>
      )}
    </AppShell>
  );
}
