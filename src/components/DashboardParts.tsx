/** Presentational blocks of the Sākums dashboard (data in, markup out), so they can be rendered with sample data. */
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clapperboard, Flame, Gamepad2, Leaf, Users, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PaperCheck, PencilBar, Squares, Stamp, StampSlot } from "@/components/exam-ui";
import { Button } from "@/components/ui/button";
import { plural, type ContinueTarget, type MissionItem, type RoadStop } from "@/lib/dashboard";
import type { Prediction } from "@/lib/prediction";

const label = "font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground";
const edge = (at: number) =>
  at <= 0.02
    ? "translate-x-0 items-start text-left"
    : at >= 0.98
      ? "-translate-x-full items-end text-right"
      : "-translate-x-1/2 items-center text-center";

/** The school year as a road: 1 September → simulator → revision → CE, with "Tu esi šeit". */
export function CeRoadCard({
  title,
  here,
  stops,
}: {
  title: string;
  here: number;
  stops: RoadStop[];
}) {
  const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
  const hereEdge = here < 0.1 ? 0 : here > 0.9 ? 1 : 0.5;
  return (
    <section className="card-surface px-5 pb-3 pt-4">
      <p className={label}>{title}</p>
      <div
        className="relative mx-2 mt-3 h-12"
        role="img"
        aria-label={`${title}: ceļš noiets par ${Math.round(here * 100)}%`}
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-[6px] border-t-2 border-dashed border-border"
        />
        <span
          aria-hidden
          style={{ width: pct(here) }}
          className="road-done absolute left-0 top-[5.5px] h-[3px] rounded-full bg-primary"
        />
        {stops.map((s) => (
          <div
            key={s.key}
            style={{ left: pct(s.at) }}
            className={cn(
              "absolute top-0 flex flex-col gap-1.5 whitespace-nowrap text-xs",
              edge(s.at),
            )}
          >
            <i
              className={cn(
                "mt-px block h-3 w-3 border-2",
                s.state === "goal"
                  ? "rounded-[3px] border-foreground bg-foreground"
                  : "rounded-full",
                s.state === "passed"
                  ? "border-primary bg-primary"
                  : s.state === "upcoming"
                    ? "border-border bg-card"
                    : "",
              )}
            />
            {s.showLabel && (
              <span
                className={cn("text-muted-foreground", s.state !== "goal" && "hidden sm:block")}
              >
                {s.label}
              </span>
            )}
          </div>
        ))}
        <div
          style={{ left: pct(here) }}
          className={cn(
            "absolute -top-0.5 flex flex-col gap-1 whitespace-nowrap text-xs",
            edge(hereEdge),
          )}
        >
          <i className="block h-4 w-4 rounded-full border-[3px] border-primary bg-card ring-4 ring-primary-soft" />
          <span className="font-bold text-primary-strong">Tu esi šeit</span>
        </div>
      </div>
    </section>
  );
}

/** Big "pick up where you left off" card with the contour map. */
export function ContinueCard({ target }: { target: ContinueTarget | null }) {
  const pct = target?.total ? Math.round((target.done / target.total) * 100) : 0;
  const link = target ? (
    <Link to="/macibas" search={{ prieksmets: target.subject, tema: target.topic }}>
      Turpināt <ArrowRight />
    </Link>
  ) : (
    <Link to="/macibas">
      Sākt <ArrowRight />
    </Link>
  );
  return (
    <section className="card-surface contour-card grid grid-cols-[minmax(0,1fr)] items-center gap-5 border-primary p-6 md:grid-cols-[minmax(0,1fr)_auto] md:p-7">
      <div className="min-w-0">
        <p className={cn(label, "!text-primary-strong")}>
          {target?.resumed ? "Turpini, kur apstājies" : "Turpini mācīties"}
        </p>
        {target ? (
          <>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">{target.topic}</h2>
            <p className="mt-1 text-muted-foreground">
              {target.subject} ·{" "}
              {target.resumed
                ? `apstājies pie ${target.done + 1}. uzdevuma no ${target.total}`
                : `${target.total - target.done} neatrisināti uzdevumi`}
            </p>
            <Squares
              pct={pct}
              label={`${target.topic}: atrisināti ${target.done} no ${target.total}`}
              className="mt-3"
            />
          </>
        ) : (
          <>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Šodien viss izdarīts</h2>
            <p className="mt-1 text-muted-foreground">
              Plānā šobrīd nav jaunu uzdevumu. Vari atkārtot tēmas Mācībās.
            </p>
          </>
        )}
      </div>
      <Button asChild variant="cta" size="lg" className="h-12 px-8 text-base">
        {link}
      </Button>
    </section>
  );
}

function MissionLink({
  item,
  study,
  className,
  children,
}: {
  item: MissionItem;
  study: ContinueTarget | null;
  className: string;
  children: ReactNode;
}) {
  switch (item.key) {
    case "tasks":
      return study ? (
        <Link
          to="/macibas"
          search={{ prieksmets: study.subject, tema: study.topic }}
          className={className}
        >
          {children}
        </Link>
      ) : (
        <Link to="/macibas" className={className}>
          {children}
        </Link>
      );
    case "review":
      return (
        <Link to="/mans-plans" className={className}>
          {children}
        </Link>
      );
    case "cards":
      return (
        <Link to="/macibas" search={{ skats: "kartites" }} className={className}>
          {children}
        </Link>
      );
    case "short":
      return (
        <Link to="/isie" className={className}>
          {children}
        </Link>
      );
    default:
      return (
        <Link to="/macibas" className={className}>
          {children}
        </Link>
      );
  }
}

/** Today's mission as a page of a notebook: pencil ticks, a pencil progress line and a stamp when everything is done. */
export function DailyMissionCard({
  items,
  study,
}: {
  items: MissionItem[];
  study: ContinueTarget | null;
}) {
  const done = items.filter((i) => i.done).length;
  const left = items.length - done;
  const next = items.find((i) => !i.done);
  return (
    <section className="card-surface overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 px-5 pb-2 pt-4">
        <h2 className="text-xl font-semibold">Šodienas misija</h2>
        <span className="font-mono font-bold tabular-nums">
          {done} / {items.length}
        </span>
      </div>
      <div className="flex items-center gap-3 px-5 pb-4">
        <PencilBar
          pct={items.length ? (done / items.length) * 100 : 0}
          label={`Izpildīti ${done} no ${items.length}`}
        />
        <span className={label}>{items.length ? Math.round((done / items.length) * 100) : 0}%</span>
      </div>
      <div className="paper-grid relative border-t px-5 pb-5 pt-1.5">
        <span aria-hidden className="absolute inset-y-0 left-[52px] w-[1.5px] bg-destructive/50" />
        <ul>
          {items.map((it, i) => (
            <li key={it.key}>
              <MissionLink
                item={it}
                study={study}
                className="grid min-h-12 grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-4 sm:gap-6 rounded-sm py-1 hover:bg-muted/60"
              >
                <PaperCheck checked={it.done} delay={400 + i * 150} />
                <span
                  className={cn(
                    "min-w-0",
                    it.done && "text-muted-foreground line-through decoration-foreground/40",
                    it === next && "font-semibold",
                  )}
                >
                  {it.label}
                  <span className="sr-only">{it.done ? " (izpildīts)" : ""}</span>
                </span>
                <span
                  className={cn(
                    "font-mono text-xs tabular-nums text-muted-foreground",
                    it === next && "text-primary-strong",
                  )}
                >
                  {it === next ? "nākamais →" : it.meta}
                </span>
              </MissionLink>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-end gap-4">
          {left > 0 ? (
            <>
              <span className="-rotate-3 whitespace-nowrap font-hand text-xl text-primary-strong sm:text-2xl">
                vēl {left} un zīmogs tavs!
              </span>
              <StampSlot label="Izpildīts" hint="šeit būs zīmogs" />
            </>
          ) : (
            <Stamp
              value={`${done}/${items.length}`}
              label="Izpildīts"
              className="stamp-in bg-card"
            />
          )}
        </div>
      </div>
    </section>
  );
}

export function StatPair({ streak, weekXp }: { streak: number; weekXp: number }) {
  const cell = (icon: ReactNode, value: number, text: string) => (
    <div className="card-surface contour-corner min-w-0 p-4">
      {icon}
      <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums md:text-3xl">{value}</div>
      <div className="text-xs text-muted-foreground md:text-sm">{text}</div>
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-3">
      {cell(
        <Flame className="h-5 w-5 text-primary-strong" strokeWidth={1.5} />,
        streak,
        plural(streak, "dienas sērija", "dienu sērija"),
      )}
      {cell(
        <Zap className="h-5 w-5 text-primary-strong" strokeWidth={1.5} />,
        weekXp,
        "XP šonedēļ",
      )}
    </div>
  );
}

export function WeekCard({
  days,
}: {
  days: { label: string; active: boolean; today: boolean; future: boolean }[];
}) {
  const count = days.filter((d) => d.active).length;
  return (
    <section className="card-surface p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">Šī nedēļa</h3>
        <span className={label}>{count} no 7 dienām</span>
      </div>
      <div
        className="mt-3 grid grid-cols-7 gap-1.5 text-center"
        role="img"
        aria-label={`Šonedēļ mācījies ${count} dienas`}
      >
        {days.map((d) => (
          <span
            key={d.label}
            className={cn(
              "aspect-square rounded-[3px] border",
              d.active ? "border-primary bg-primary" : "bg-card",
              d.today && "border-2 border-primary",
              d.future && "opacity-60",
            )}
          />
        ))}
        {days.map((d) => (
          <small key={d.label} className="font-mono text-[10.5px] text-muted-foreground">
            {d.label}
          </small>
        ))}
      </div>
    </section>
  );
}

export type LeagueMiniData = {
  tier: { name: string };
  next: { name: string } | null;
  rows: { rank: number; name: string; weekXp: number; self: boolean }[];
};

/** The caller's place in the weekly league with one neighbour above and below. */
export function LeagueMini({
  league,
  promotion,
}: {
  league: LeagueMiniData | null | undefined;
  promotion: number;
}) {
  const me = league?.rows.find((r) => r.self);
  const around = me && league ? league.rows.filter((r) => Math.abs(r.rank - me.rank) <= 1) : [];
  return (
    <Link
      to="/liga"
      className="card-surface block p-5 transition-colors duration-150 hover:border-foreground"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">
          {league ? `${league.tier.name} līga` : "Nedēļas līga"}
        </h3>
        {me && league && (
          <span className={label}>
            {me.rank}. vieta no {league.rows.length}
          </span>
        )}
      </div>
      {league === undefined ? (
        <p className="mt-3 text-sm text-muted-foreground">Ielādē…</p>
      ) : !me ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Atrisini uzdevumu, lai iekļūtu šīs nedēļas līgā.
        </p>
      ) : (
        <>
          <ol className="mt-2.5">
            {around.map((r) => (
              <li
                key={r.rank}
                className={cn(
                  "grid grid-cols-[26px_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                  r.self && "bg-primary-soft font-semibold",
                )}
              >
                <span className={cn("font-mono tabular-nums", !r.self && "text-muted-foreground")}>
                  {r.rank}
                </span>
                <span className="truncate">{r.self ? "Tu" : r.name}</span>
                <span className="font-mono tabular-nums">{r.weekXp} XP</span>
              </li>
            ))}
          </ol>
          {league?.next && (
            <p className="mt-1.5 px-2 font-mono text-[11px] text-success">
              ↑ Top {promotion} pāriet uz {league.next.name} līgu
            </p>
          )}
        </>
      )}
    </Link>
  );
}

/** Short CE estimate list; always labelled as approximate. */
export function PredictionMini({ items }: { items: Prediction[] }) {
  if (!items.length) return null;
  return (
    <section className="card-surface p-5">
      <h3 className="text-base font-semibold">CE prognoze</h3>
      <p className="text-xs text-muted-foreground">aptuveni, pēc pēdējiem rezultātiem</p>
      {items.slice(0, 3).map((p) => (
        <div key={p.subject} className="mt-3 text-sm">
          <div className="flex justify-between gap-2">
            <span className="truncate">{p.subject}</span>
            <b className="font-mono tabular-nums">~{p.score}%</b>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-teal" style={{ width: `${p.score}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

export function ExamDatesCard({
  dates,
}: {
  dates: { subject: string; date: Date; estimate: boolean }[];
}) {
  if (!dates.length) return null;
  return (
    <section className="card-surface p-5">
      <h3 className="text-base font-semibold">Eksāmenu datumi</h3>
      <ul className="mt-2">
        {dates.map((d) => (
          <li
            key={d.subject}
            className="flex justify-between gap-3 border-b border-dashed py-2 text-sm last:border-0"
          >
            <span className="truncate">{d.subject}</span>
            <span className="font-mono tabular-nums text-muted-foreground">
              {d.date.toLocaleDateString("lv-LV", {
                day: "numeric",
                month: "short",
                timeZone: "Europe/Riga",
              })}
              {d.estimate && "*"}
            </span>
          </li>
        ))}
      </ul>
      {dates.some((d) => d.estimate) && (
        <p className="mt-1 text-xs text-muted-foreground">* aptuvens datums</p>
      )}
    </section>
  );
}

const pill =
  "inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-sm font-medium transition-colors duration-150 hover:border-foreground";
const pillIcon = "h-4 w-4 text-primary-strong";
export function TryAlso() {
  return (
    <section data-reveal-item>
      <p className={cn(label, "mb-2.5")}>Izmēģini arī</p>
      <div className="flex flex-wrap gap-2">
        <Link to="/personiba" className={pill}>
          <Leaf className={pillIcon} strokeWidth={1.5} />
          Mana personība
        </Link>
        <Link to="/isie" className={pill}>
          <Clapperboard className={pillIcon} strokeWidth={1.5} />
          Īsie
        </Link>
        <Link to="/cinas" className={pill}>
          <Gamepad2 className={pillIcon} strokeWidth={1.5} />
          Klases cīņa
        </Link>
        <Link to="/draugi" className={pill}>
          <Users className={pillIcon} strokeWidth={1.5} />
          Draugi un komanda
        </Link>
      </div>
    </section>
  );
}
