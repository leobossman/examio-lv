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
type Saved = { liked: string[]; seen: string[] };
export function loadShortsState(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return { liked: v?.liked ?? [], seen: v?.seen ?? [] };
  } catch {
    return { liked: [], seen: [] };
  }
}
export function saveShortsState(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage may be blocked */
  }
}
