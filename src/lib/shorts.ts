import data from "@/content/shorts";

export type Short = {
  id: string;
  subject: string;
  level: string;
  topic: string;
  title: string;
  emoji: string;
  slides: string[];
  quiz: { question: string; options: string[]; answer: string };
};

export const SHORTS = data as Short[];

const SUBJECT_COLORS: Record<string, [string, string]> = {
  Matemātika: ["#F58A54", "#C2410C"],
  Fizika: ["#378ADD", "#0C447C"],
  Ķīmija: ["#1D9E75", "#085041"],
  Bioloģija: ["#639922", "#27500A"],
  "Latviešu valoda": ["#D4537E", "#72243E"],
  "Angļu valoda": ["#7F77DD", "#3C3489"],
  Vēsture: ["#BA7517", "#633806"],
};
export const subjectGradient = (subject: string) => {
  const [a, b] = SUBJECT_COLORS[subject] ?? ["#888780", "#444441"];
  return `linear-gradient(160deg, ${a} 0%, ${b} 100%)`;
};

/** Shorts for the student's subjects, interleaved so the feed does not show one subject in a long row; the seed changes the order daily. */
export function feedFor(subjects: string[] | null, seed: string): Short[] {
  const pool = subjects?.length ? SHORTS.filter((s) => subjects.includes(s.subject)) : SHORTS;
  const list = pool.length ? pool : SHORTS;
  const rank = (s: Short) => {
    let h = 0;
    for (const c of s.id + seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
  };
  const bySubject = new Map<string, Short[]>();
  for (const s of [...list].sort((a, b) => rank(a) - rank(b)))
    bySubject.set(s.subject, [...(bySubject.get(s.subject) ?? []), s]);
  const out: Short[] = [];
  for (let i = 0; out.length < list.length; i++)
    for (const group of bySubject.values()) if (group[i]) out.push(group[i]!);
  return out;
}

const KEY = "examio-shorts";
/** day + today: how many shorts were seen on that Riga day, for the dashboard's daily mission */
export type ShortsState = { liked: string[]; seen: string[]; day?: string; today?: number };
type Saved = ShortsState;
export function loadShortsState(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return { liked: v?.liked ?? [], seen: v?.seen ?? [], day: v?.day, today: v?.today ?? 0 };
  } catch {
    return { liked: [], seen: [] };
  }
}
/** Records a seen short and counts it towards today (a new day restarts the count). */
export function markShortSeen(st: ShortsState, id: string, day: string): ShortsState {
  const before = st.day === day ? (st.today ?? 0) : 0;
  const today = before + 1;
  return { ...st, seen: st.seen.includes(id) ? st.seen : [...st.seen, id].slice(-500), day, today };
}
export const shortsSeenToday = (st: ShortsState, day: string) =>
  st.day === day ? (st.today ?? 0) : 0;
export function saveShortsState(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage may be blocked */
  }
}
