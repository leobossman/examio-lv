import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { catalogFor } from "@/lib/exam-catalog";
import { typeLabel } from "@/lib/answer-check";

const ROMAN = ["", "I", "II", "III"];
const COVERS = 6;

export const partLabel = (p?: number | null) => (p && ROMAN[p] ? `${ROMAN[p]} daļa` : null);
export const pointsLabel = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "punkts" : "punkti"}`;
export const levelLabel = (level: string) => (/klas/i.test(level) ? level : `${level} līmenis`);

/** Hand-drawn pen marks. Position them with className; colour follows text colour. */
export function HandCircle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      className={cn("draw-in pointer-events-none absolute inset-0 h-full w-full", className)}>
      <path pathLength={1} d="M26 4.5C13.5 3 4 12 4.5 24.5 5 37 14.5 44.5 26 43.5 37.5 42.5 44.5 33.5 43.5 22 42.5 10.5 32.5 3.5 18.5 7" />
    </svg>
  );
}
export function HandUnderline({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 8" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      className={cn("draw-in pointer-events-none absolute -bottom-1.5 left-0 h-2 w-full", className)}>
      <path pathLength={1} vectorEffect="non-scaling-stroke" d="M2 5C20 2 38 7 58 4S98 2 118 5" />
    </svg>
  );
}
export function DrawCheck({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      className={cn("draw-in h-6 w-6 shrink-0 text-teal", className)}>
      <path pathLength={1} d="M4 13.5c2 1.5 3.5 3.5 5 6C12 12 16 7 21 4" />
    </svg>
  );
}

/** A fragment of an exam sheet: mono header line, notebook margin, squared paper. */
export function TaskSheet({ n, points, part, extra, type, children, className }: {
  n?: number; points?: number; part?: number | null | undefined; extra?: string; /** task type, shown as a small label */ type?: string; children: ReactNode; className?: string;
}) {
  const meta = [`Uzdevums${n ? ` ${n}` : ""}`, points ? pointsLabel(points) : null, partLabel(part), extra].filter(Boolean).join(" · ");
  return (
    <article className={cn("paper-grid relative overflow-hidden rounded-md border bg-card", className)}>
      <span aria-hidden className="absolute inset-y-0 left-6 w-px bg-destructive opacity-70 md:left-8" />
      <div className="py-5 pl-10 pr-4 md:pl-14 md:pr-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="font-mono text-xs font-medium uppercase tracking-wide text-muted-foreground">{meta}</div>
          {type && <span className="rounded-sm border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none">{typeLabel(type)}</span>}
        </div>
        {children}
      </div>
    </article>
  );
}

/** Answer options as circleable letters. Pass `correct` once graded to show the teacher's marks. */
export function Choices({ options, value, onPick, disabled, correct, className }: {
  options: string[]; value?: string | undefined; onPick: (o: string) => void; disabled?: boolean; correct?: string | null; className?: string;
}) {
  const graded = correct != null;
  return (
    <div className={cn("grid gap-2", className)}>
      {options.map((o, i) => {
        const picked = value === o;
        const right = graded && o === correct;
        const wrong = graded && picked && !right;
        return (
          <button key={o} type="button" disabled={disabled} aria-pressed={picked} onClick={() => onPick(o)}
            className={cn("flex min-h-11 items-center gap-3 rounded-md border bg-card p-3 text-left transition-colors duration-150 enabled:hover:border-foreground",
              picked && !graded && "border-foreground", right && "border-success", wrong && "border-destructive")}>
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-[50%] border border-muted-foreground/60 font-mono text-sm font-bold">
              {"ABCDEFGH"[i] ?? i + 1}
              {picked && <HandCircle className={cn("-inset-1 h-10 w-10", wrong ? "text-destructive" : "text-foreground")} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="relative inline-block">{o}{right && !picked && <HandUnderline className="text-destructive" />}</span>
            </span>
            {right && picked && <DrawCheck />}
            {graded && (right || wrong) && <span className="sr-only">{right ? "Pareizā atbilde" : "Nepareizi"}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Progress as filled notebook squares instead of a bar. */
export function Squares({ pct, cells = 10, label, className }: { pct: number; cells?: number; label?: string; className?: string }) {
  const filled = Math.round((Math.max(0, Math.min(100, pct)) / 100) * cells);
  return (
    <div role="img" aria-label={label ?? `${Math.round(pct)}%`} className={cn("flex flex-wrap gap-1", className)}>
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className={cn("h-3 w-3 rounded-[2px] border transition-colors duration-200", i < filled ? "border-primary bg-primary" : "border-border bg-card")} />
      ))}
    </div>
  );
}

/** Small rubber stamp, tilted -6°. */
export function Stamp({ value, label, className }: { value: ReactNode; label: string; className?: string }) {
  return (
    <div className={cn("inline-flex -rotate-6 flex-col items-center rounded-md border-2 border-primary-strong px-2.5 py-1.5 font-mono uppercase text-primary-strong outline outline-offset-2 outline-primary-strong", className)}>
      <span className="text-xl font-bold leading-none tabular-nums">{value}</span>
      <span className="mt-1 text-[11px] font-medium tracking-wider">{label}</span>
    </div>
  );
}

/** Empty place where a stamp will land: dashed outline, same tilt as Stamp. */
export function StampSlot({
  label,
  hint,
  className,
}: {
  label: string;
  hint: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex -rotate-6 flex-col items-center rounded-md border-2 border-dashed border-border bg-card px-3 py-1.5 font-mono uppercase text-muted-foreground",
        className,
      )}
    >
      <span className="text-sm font-bold tracking-widest">{label}</span>
      <span className="whitespace-nowrap text-[10px] font-medium tracking-wider">{hint}</span>
    </div>
  );
}

/** Checkbox drawn on paper; a pencil tick draws itself in when checked. */
export function PaperCheck({
  checked,
  delay = 0,
  className,
}: {
  checked: boolean;
  delay?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block h-[22px] w-[22px] shrink-0 rounded-[3px] border-[1.5px] border-foreground bg-card",
        className,
      )}
    >
      {checked && (
        <svg
          viewBox="0 0 30 30"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="draw-in pointer-events-none absolute -left-[3px] -top-[9px] h-[30px] w-[30px] text-teal [&_path]:[animation-duration:350ms]"
        >
          <path pathLength={1} d="M6 17l6 6L26 5" style={{ animationDelay: `${delay}ms` }} />
        </svg>
      )}
    </span>
  );
}

/** Progress drawn as a slightly wavy pencil stroke over a pale track. */
export function PencilBar({
  pct,
  label,
  className,
}: {
  pct: number;
  label?: string;
  className?: string;
}) {
  const p = Math.max(0, Math.min(100, pct));
  const clip = useId();
  // the stroke keeps its width when stretched; the filled part is cut by a clip rectangle so it can animate in
  const d = "M2 5Q25 3.5 50 5T98 5";
  return (
    <svg
      role="img"
      aria-label={label ?? `${Math.round(p)}%`}
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      className={cn("h-3.5 w-full overflow-visible", className)}
    >
      <clipPath id={clip}>
        <rect x="-4" y="-10" width={p + 4} height="30" className="pencil-fill" />
      </clipPath>
      <path d={d} vectorEffect="non-scaling-stroke" className="stroke-border" />
      {p > 0 && (
        <path
          d={d}
          vectorEffect="non-scaling-stroke"
          clipPath={`url(#${clip})`}
          className="stroke-primary"
        />
      )}
    </svg>
  );
}
/** Teacher's grade: red pen number in a hand-drawn circle. */
export function GradeMark({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-grid h-16 w-16 place-items-center font-mono text-lg font-bold tabular-nums text-destructive", className)}>
      <HandCircle />{children}
    </span>
  );
}

const coverColor = (subject: string) => `var(--cover-${(Math.max(0, catalogFor("12. klase").subjects.indexOf(subject)) % COVERS) + 1})`;

/** Notebook cover: each subject keeps its own colour stripe on the spine. */
export function Cover({ subject, children, className }: { subject: string; children: ReactNode; className?: string }) {
  return (
    <div data-reveal-item className={cn("relative overflow-hidden rounded-md border bg-card py-4 pl-7 pr-4", className)}>
      <span aria-hidden className="absolute inset-y-0 left-0 w-3" style={{ backgroundColor: coverColor(subject) }} />
      {children}
    </div>
  );
}
