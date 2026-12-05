import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Squares } from "@/components/exam-ui";
import { reviewFlashcard } from "@/lib/flashcards.functions";
import { flashcardsQuery } from "@/lib/study-queries";
import { FLASHCARD_XP_PER_DAY, REVIEW_GRADES, intervalLabel, nextReview, studyQueue, type Flashcard, type FlashcardReview, type ReviewGrade, type ReviewState } from "@/lib/flashcards";

type Reviewed = { next: ReviewState; xpEarned: number; xpToday: number };
type DeckProps = {
  cards: Flashcard[]; reviews: FlashcardReview[]; newToday: number; xpToday: number;
  onReview: (cardId: string, grade: ReviewGrade) => Promise<Reviewed>;
  /** Called when a session ends, so the counts can be loaded again. */
  onDone: () => void;
};
type Item = { card: Flashcard; state: ReviewState | null };

const gradeStyle: Record<ReviewGrade, string> = {
  again: "border-destructive text-destructive", hard: "border-border", good: "border-teal text-success", easy: "border-primary text-primary-strong",
};

/** One subject's flashcards: today's counts, then a review session with the four answer buttons. */
export function FlashcardDeck({ cards, reviews, newToday, xpToday, onReview, onDone }: DeckProps) {
  const [queue, setQueue] = useState<Item[] | null>(null);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ reviewed: 0, xp: 0, xpToday });

  if (!cards.length) return <p className="card-surface p-6 text-muted-foreground">Šim priekšmetam un līmenim kartīšu vēl nav.</p>;

  const plan = studyQueue(cards, reviews, newToday);
  const pct = Math.round((plan.learned / plan.total) * 100);
  const start = () => {
    const state = new Map(reviews.map((r) => [r.card_id, { ease: r.ease, interval_days: r.interval_days, reps: r.reps }]));
    setQueue([...plan.due, ...plan.fresh].map((card) => ({ card, state: state.get(card.id) ?? null })));
    setShown(false); setError(null); setStats({ reviewed: 0, xp: 0, xpToday });
  };
  const finish = () => { setQueue(null); onDone(); };

  if (queue === null) {
    const todo = plan.due.length + plan.fresh.length;
    return (
      <div className="card-surface mx-auto max-w-xl p-6">
        <dl className="grid grid-cols-3 gap-3 text-center">
          {([["Jāatkārto šodien", plan.due.length], ["Jaunas", plan.fresh.length], ["XP šodien", `${xpToday}/${FLASHCARD_XP_PER_DAY}`]] as const).map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-md border p-3">
              <dd className="font-mono text-2xl font-bold tabular-nums">{value}</dd>
              <dt className="mt-1 text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-muted-foreground">Apgūtas {plan.learned} no {plan.total} kartītēm</p>
        <Squares pct={pct} cells={20} label={`${pct}% kartīšu apgūtas`} className="mt-2" />
        {todo > 0
          ? <Button variant="cta" size="lg" className="mt-6 h-12 w-full rounded-md text-base" onClick={start}>Sākt atkārtošanu ({todo})</Button>
          : <p className="mt-6 rounded-sm border border-teal bg-teal-soft p-3 text-sm">
              Šodien viss izdarīts!{plan.nextDue ? ` Nākamā atkārtošana: ${plan.nextDue.toLocaleDateString("lv-LV", { day: "numeric", month: "long", timeZone: "Europe/Riga" })}.` : ""}
              {plan.learned < plan.total ? " Jaunas kartītes būs pieejamas rīt." : ""}
            </p>}
      </div>
    );
  }

  const current = queue[0];
  if (!current) {
    return (
      <div className="card-surface mx-auto max-w-xl p-8 text-center">
        <h2 className="text-2xl font-bold">Kartītes atkārtotas!</h2>
        <p className="mt-2 text-muted-foreground">{stats.reviewed} {stats.reviewed === 1 ? "atbilde" : "atbildes"} šajā reizē</p>
        <div className="mt-5 font-mono text-4xl font-bold tabular-nums text-primary-strong">+{stats.xp} XP</div>
        {stats.xpToday >= FLASHCARD_XP_PER_DAY && <p className="mt-2 text-sm text-muted-foreground">Šodienas kartīšu XP limits ({FLASHCARD_XP_PER_DAY} XP) ir sasniegts.</p>}
        <Button variant="cta" size="lg" className="mt-6 h-12 w-full rounded-md text-base" onClick={finish}>Uz kartītēm</Button>
      </div>
    );
  }

  const answer = async (grade: ReviewGrade) => {
    setBusy(true); setError(null);
    try {
      const saved = await onReview(current.card.id, grade);
      setStats((s) => ({ reviewed: s.reviewed + 1, xp: s.xp + saved.xpEarned, xpToday: saved.xpToday }));
      // a forgotten card comes back at the end of this session
      setQueue((q) => (q ? [...q.slice(1), ...(grade === "again" ? [{ card: current.card, state: saved.next }] : [])] : q));
      setShown(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Neizdevās saglabāt atkārtojumu.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground">
        <span className="font-mono tabular-nums">Atlikušas: {queue.length} · +{stats.xp} XP</span>
        <button onClick={finish} className="inline-flex h-9 items-center gap-1 rounded-md px-2 font-semibold hover:bg-muted"><X className="h-4 w-4" /> Beigt</button>
      </div>
      <div key={`${current.card.id}-${stats.reviewed}`} className="card-surface page-turn flex min-h-64 flex-col items-center justify-center p-6 text-center md:p-8">
        {current.card.topic && <span className="font-mono text-xs font-medium uppercase tracking-wide text-primary-strong">{current.card.topic}</span>}
        <p className="mt-3 whitespace-pre-line break-words text-xl font-semibold leading-snug">{current.card.front}</p>
        {shown && <p className="mt-5 w-full whitespace-pre-line break-words border-t pt-5 text-lg">{current.card.back}</p>}
      </div>
      {!shown
        ? <Button variant="cta" size="lg" className="mt-4 h-12 w-full rounded-md text-base" onClick={() => setShown(true)}>Parādīt atbildi</Button>
        : <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {REVIEW_GRADES.map((g) => (
              <button key={g.v} disabled={busy} onClick={() => answer(g.v)}
                className={`flex min-h-14 flex-col items-center justify-center rounded-md border bg-card px-2 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-muted disabled:opacity-50 ${gradeStyle[g.v]}`}>
                {g.label}
                <span className="font-mono text-xs font-medium text-muted-foreground">{intervalLabel(nextReview(current.state, g.v).interval_days)}</span>
              </button>
            ))}
          </div>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}

/** Loads the signed-in student's cards for one subject and saves each answer on the server. */
export function Flashcards({ subject }: { subject: string }) {
  const client = useQueryClient();
  const q = useQuery(flashcardsQuery);
  const review = useServerFn(reviewFlashcard);
  if (q.isLoading) return <p className="card-surface p-6 text-muted-foreground">Ielādē kartītes…</p>;
  if (q.isError || !q.data) return <p role="alert" className="card-surface p-6 text-destructive">Neizdevās ielādēt kartītes. Pārlādē lapu un mēģini vēlreiz.</p>;
  return (
    <FlashcardDeck key={subject} cards={q.data.cards.filter((c) => c.subject === subject)} reviews={q.data.reviews} newToday={q.data.newToday} xpToday={q.data.xpToday}
      onReview={(cardId, grade) => review({ data: { cardId, grade } })}
      onDone={() => { client.invalidateQueries({ queryKey: ["flashcards"] }); client.invalidateQueries({ queryKey: ["learning"] }); }} />
  );
}
