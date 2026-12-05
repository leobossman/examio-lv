import { useEffect, type ReactNode } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Choices, DrawCheck } from "@/components/exam-ui";
import {
  LETTERS, categorizeOptions, checkParts, clozeBlanks, clozeChoices, matchPairs, matchSides, normalizeGradedAnswer,
  numericOptions, optionList, seededShuffle, splitParts,
} from "@/lib/answer-check";

type Props = {
  task: { type: string; question: string; options: unknown };
  /** The student's answer, serialized in the same format as task.answer. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** task.answer once the answer is checked: shows which parts were right and the correct ones. */
  solution?: string | null | undefined;
  /** "order" items already arrive shuffled from the server, so they are not shuffled again. */
  preshuffled?: boolean;
  autoFocus?: boolean;
  className?: string;
};

const box = "rounded-md border bg-card p-3";
const field = "rounded-md border bg-card p-3 outline-hidden focus:border-foreground";
const toggle = "min-h-11 min-w-11 rounded-md border px-3 font-mono text-sm font-bold transition-colors duration-150 enabled:hover:border-foreground";
const tone = (ok: boolean | undefined) => (ok === undefined ? "" : ok ? "border-success" : "border-destructive");
const padded = (value: string, n: number) => Array.from({ length: n }, (_, i) => splitParts(value)[i] ?? "");

function Mark({ ok }: { ok: boolean }) {
  return <>{ok ? <DrawCheck className="h-5 w-5" /> : <X aria-hidden className="h-5 w-5 shrink-0 text-destructive" />}<span className="sr-only">{ok ? "Pareizi" : "Nepareizi"}</span></>;
}
const Hint = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted-foreground">{children}</p>;
const Fix = ({ children }: { children: ReactNode }) => <p className="text-sm font-medium text-success">Pareizi: {children}</p>;

/** The answer input for every task type. Hosts render the question themselves, except for "cloze", where the blanks sit inside it. */
export function TaskInput({ task, value, onChange, disabled, solution, preshuffled, autoFocus, className }: Props) {
  const graded = solution != null;
  const parts = graded ? checkParts({ ...task, answer: solution }, value) : null;
  const opts = optionList(task.options);
  const start = task.type === "order" && !value ? (preshuffled ? opts : seededShuffle(opts, task.question)).join("|") : "";
  useEffect(() => { if (start) onChange(start); }, [start]); // eslint-disable-line react-hooks/exhaustive-deps

  switch (task.type) {
    case "mc":
      if (opts.length) return <Choices {...(className ? { className } : {})} options={opts} value={value} onPick={onChange} disabled={!!disabled} correct={solution ?? null} />;
      break;
    case "open":
      return <textarea aria-label="Risinājums" rows={5} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} placeholder="Pieraksti risinājumu…" className={cn(field, "w-full resize-none", className)} />;
    case "multi": {
      const picked = new Set(splitParts(value).filter(Boolean));
      const want = graded ? new Set(splitParts(solution).map(normalizeGradedAnswer)) : null;
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>Atzīmē visas pareizās</Hint>
          {opts.map((o) => {
            const on = picked.has(o), right = want?.has(normalizeGradedAnswer(o));
            return (
              <label key={o} className={cn(box, "flex min-h-11 items-center gap-3", !disabled && "cursor-pointer hover:border-foreground", on && !graded && "border-foreground", graded && right && "border-success", graded && on && !right && "border-destructive")}>
                <input type="checkbox" className="h-5 w-5 shrink-0 accent-foreground" checked={on} disabled={disabled} onChange={() => onChange(opts.filter((x) => (x === o ? !on : picked.has(x))).join("|"))} />
                <span className="min-w-0 flex-1">{o}</span>
                {graded && on && <Mark ok={!!right} />}
                {graded && right && !on && <span className="shrink-0 text-sm text-destructive">bija jāatzīmē</span>}
              </label>
            );
          })}
        </div>
      );
    }
    case "tf": {
      const vals = padded(value, opts.length), want = graded ? splitParts(solution) : [];
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>P — patiess, A — aplams</Hint>
          {opts.map((s, i) => (
            <div key={i} className={cn(box, "space-y-2", tone(parts?.[i]))}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <span className="min-w-0">{i + 1}. {s}</span>
                <div role="group" aria-label={`${i + 1}. apgalvojums`} className="flex shrink-0 items-center gap-1">
                  {(["P", "A"] as const).map((v) => (
                    <button key={v} type="button" disabled={disabled} aria-pressed={vals[i] === v} aria-label={v === "P" ? "Patiess" : "Aplams"} className={cn(toggle, vals[i] === v && "border-foreground bg-primary-soft")}
                      onClick={() => onChange(vals.map((x, k) => (k === i ? v : x)).join("|"))}>{v}</button>
                  ))}
                  {parts && <Mark ok={!!parts[i]} />}
                </div>
              </div>
              {parts && !parts[i] && <Fix>{want[i]?.trim().toUpperCase() === "P" ? "Patiess" : "Aplams"}</Fix>}
            </div>
          ))}
        </div>
      );
    }
    case "match": {
      const { left, right } = matchSides(task.options);
      const shown = seededShuffle(right.map((_, i) => i), task.question);
      const got = matchPairs(value), want = graded ? matchPairs(solution) : null;
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>Katram vienumam izvēlies atbilstošo pāri</Hint>
          {left.map((l, i) => {
            const key = String(i + 1), mine = got.get(key) ?? "", theirs = want?.get(key);
            const ok = want ? mine !== "" && mine === theirs : undefined;
            return (
              <div key={i} className={cn(box, "space-y-2", tone(ok))}>
                <div className="grid gap-2 sm:grid-cols-2 sm:items-center">
                  <span className="min-w-0 font-medium">{i + 1}. {l}</span>
                  <div className="flex min-w-0 items-center gap-2">
                    <select aria-label={`Pāris vienumam: ${l}`} disabled={disabled} value={mine} className="min-h-11 min-w-0 flex-1 rounded-md border bg-background p-2"
                      onChange={(e) => onChange(left.map((_, k) => `${k + 1}-${k === i ? e.target.value : got.get(String(k + 1)) ?? ""}`).join("|"))}>
                      <option value="">Izvēlies…</option>
                      {shown.map((ri) => <option key={ri} value={LETTERS[ri]}>{right[ri]}</option>)}
                    </select>
                    {ok !== undefined && <Mark ok={ok} />}
                  </div>
                </div>
                {ok === false && <Fix>{right[LETTERS.indexOf(theirs ?? "")] ?? "—"}</Fix>}
              </div>
            );
          })}
        </div>
      );
    }
    case "order": {
      const items = splitParts(value || start).filter((x) => x !== "");
      const move = (i: number, by: number) => { const next = [...items]; [next[i], next[i + by]] = [next[i + by]!, next[i]!]; onChange(next.join("|")); };
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>Sakārto ar bultiņām pareizā secībā</Hint>
          <ol className="space-y-2">
            {items.map((item, i) => (
              <li key={item} className={cn(box, "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3", tone(parts?.[i]))}>
                <span className="font-mono text-sm font-bold">{i + 1}.</span>
                <span className="min-w-0">{item}</span>
                <span className="flex shrink-0 items-center gap-1">
                  {parts ? <Mark ok={!!parts[i]} /> : <>
                    <button type="button" className={toggle} disabled={disabled || i === 0} aria-label={`Pārvietot augšup: ${item}`} onClick={() => move(i, -1)}><ArrowUp aria-hidden className="mx-auto h-4 w-4" /></button>
                    <button type="button" className={toggle} disabled={disabled || i === items.length - 1} aria-label={`Pārvietot lejup: ${item}`} onClick={() => move(i, 1)}><ArrowDown aria-hidden className="mx-auto h-4 w-4" /></button>
                  </>}
                </span>
              </li>
            ))}
          </ol>
          {parts && parts.some((p) => !p) && <div className="text-sm"><p className="font-medium text-success">Pareizā secība:</p><ol className="mt-1 list-decimal space-y-0.5 pl-5">{splitParts(solution ?? "").map((s) => <li key={s}>{s}</li>)}</ol></div>}
        </div>
      );
    }
    case "cloze": {
      const n = clozeBlanks(task.question), vals = padded(value, n), choices = clozeChoices(task.options), want = graded ? splitParts(solution) : [];
      const set = (i: number, v: string) => onChange(vals.map((x, k) => (k === i ? v.replace(/\|/g, "") : x)).join("|"));
      return (
        <div className={className}>
          <Hint>Aizpildi tukšumus</Hint>
          <p className="mt-2 whitespace-pre-line font-medium leading-[2.8]">
            {task.question.split(/(\[\d+\])/).map((seg, k) => {
              const m = /^\[(\d+)\]$/.exec(seg);
              if (!m) return <span key={k}>{seg}</span>;
              const i = Number(m[1]) - 1, list = choices[i] ?? [], label = `${i + 1}. tukšums`;
              const cls = cn("mx-1 inline-block h-10 max-w-full rounded-md border bg-card px-2 align-middle font-sans text-base outline-hidden focus:border-foreground", tone(parts?.[i]));
              return (
                <span key={k}>
                  {list.length ? (
                    <select aria-label={label} disabled={disabled} value={vals[i] ?? ""} onChange={(e) => set(i, e.target.value)} className={cls}>
                      <option value="">…</option>{list.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : <input aria-label={label} autoComplete="off" disabled={disabled} value={vals[i] ?? ""} onChange={(e) => set(i, e.target.value)} className={cn(cls, "w-32")} />}
                  {parts && !parts[i] && <span className="mr-1 font-semibold text-success">({(want[i] ?? "").split("/").join(" / ")})</span>}
                </span>
              );
            })}
          </p>
        </div>
      );
    }
    case "numeric": {
      const { unit } = numericOptions(task.options);
      return (
        <div className={cn("flex items-center gap-2", className)}>
          <input aria-label="Tava atbilde" inputMode="decimal" autoComplete="off" autoFocus={autoFocus} disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Skaitlis"
            className={cn(field, "w-full max-w-48 font-mono text-lg", tone(parts?.[0]))} />
          {unit && <span className="font-mono">{unit}</span>}
          {parts && <Mark ok={!!parts[0]} />}
        </div>
      );
    }
    case "categorize": {
      const { categories, items } = categorizeOptions(task.options);
      const vals = padded(value, items.length), want = graded ? splitParts(solution) : [];
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>Katram vienumam izvēlies grupu</Hint>
          {items.map((item, i) => (
            <div key={i} className={cn(box, "space-y-2", tone(parts?.[i]))}>
              <div className="flex items-center justify-between gap-2"><span className="min-w-0 font-medium">{item}</span>{parts && <Mark ok={!!parts[i]} />}</div>
              <div role="group" aria-label={`Grupa vienumam: ${item}`} className="flex flex-wrap gap-2">
                {categories.map((c, ci) => (
                  <button key={c} type="button" disabled={disabled} aria-pressed={vals[i] === String(ci)} className={cn(toggle, "font-sans font-medium", vals[i] === String(ci) && "border-foreground bg-primary-soft")}
                    onClick={() => onChange(vals.map((x, k) => (k === i ? String(ci) : x)).join("|"))}>{c}</button>
                ))}
              </div>
              {parts && !parts[i] && <Fix>{categories[Number(want[i])] ?? "—"}</Fix>}
            </div>
          ))}
        </div>
      );
    }
    case "error": {
      const wrong = graded ? Number(solution) : 0;
      return (
        <div className={cn("space-y-2", className)}>
          <Hint>Atzīmē rindu, kurā ir kļūda</Hint>
          {opts.map((line, i) => {
            const n = i + 1, on = value === String(n);
            return (
              <button key={i} type="button" disabled={disabled} aria-pressed={on} onClick={() => onChange(String(n))}
                className={cn(box, "grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left transition-colors duration-150 enabled:hover:border-foreground",
                  on && !graded && "border-foreground bg-primary-soft", graded && n === wrong && "border-destructive", graded && on && n !== wrong && "border-foreground")}>
                <span className="font-mono text-sm font-bold">{n}.</span>
                <span className="min-w-0 whitespace-pre-wrap font-mono text-sm">{line}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {graded && n === wrong && <span className="text-sm font-semibold text-destructive">Kļūda šeit</span>}
                  {graded && on && <Mark ok={n === wrong} />}
                </span>
              </button>
            );
          })}
        </div>
      );
    }
  }
  return <input aria-label="Tava atbilde" autoComplete="off" autoFocus={autoFocus} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} placeholder="Tava atbilde"
    className={cn(field, "w-full font-mono", tone(task.type === "mc" ? undefined : parts?.[0]), className)} />;
}
