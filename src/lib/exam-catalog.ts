/** Central exam catalog — edit grades, subjects and levels here only. */
export const GRADES = ["9. klase", "10. klase", "11. klase", "12. klase", "Absolvents"] as const;
export type Grade = (typeof GRADES)[number];
export const TASK_LEVELS = ["9. klase", "Vispārīgais", "Optimālais", "Augstākais"] as const;
export type TaskLevel = (typeof TASK_LEVELS)[number];
/** Study-only and primary-school labels map to stored task levels. */
export function taskLevelFor(grade: string, level: string): string {
  if (grade === "9. klase") return TASK_LEVELS[0];
  if (grade === "10. klase") return TASK_LEVELS[1];
  return level;
}

const CE_SUBJECTS = [
  "Matemātika", "Latviešu valoda", "Angļu valoda", "Fizika", "Ķīmija", "Bioloģija",
  "Vēsture", "Sociālās zinības", "Ģeogrāfija", "Kultūra un māksla",
  "Dizains un tehnoloģijas", "Programmēšana",
];
const CE_LEVELS = ["Vispārīgais", "Optimālais", "Augstākais"];

export type GradeCatalog = { subjects: string[]; levels: string[]; label: string; studyOnly?: boolean };

export const EXAM_CATALOG: Record<Grade, GradeCatalog> = {
  "9. klase": { label: "9. klases eksāmeni", subjects: ["Matemātika", "Latviešu valoda", "Angļu valoda"], levels: ["9. klases pārbaudes darbs"] },
  "10. klase": { label: "Mācos jau tagad", subjects: CE_SUBJECTS, levels: ["Mācos jau tagad"], studyOnly: true },
  "11. klase": { label: "11. klases eksāmeni", subjects: ["Matemātika", "Latviešu valoda", "Angļu valoda", "Bioloģija"], levels: ["Optimālais"] },
  "12. klase": { label: "12. klases CE", subjects: CE_SUBJECTS, levels: CE_LEVELS },
  "Absolvents": { label: "CE absolventiem", subjects: CE_SUBJECTS, levels: CE_LEVELS },
};

export function catalogFor(grade: string | null | undefined): GradeCatalog {
  return EXAM_CATALOG[(grade as Grade)] ?? EXAM_CATALOG["12. klase"];
}

/** Next 3 exam sessions (exams are in May–June; after June the next session is next year). */
export function nextExamYears(now = new Date()): number[] {
  const start = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  return [start, start + 1, start + 2];
}

/** Exam year of the official schedule below (2026./2027. school year); later years reuse its days as an estimate. */
export const EXAM_SCHEDULE_YEAR = 2027;
// "MM-DD" per subject, from the official 2026./2027. schedule — edit here when a new schedule is published
const SECONDARY_DAYS: Record<string, string> = {
  "Vēsture": "05-10", "Dizains un tehnoloģijas": "05-12", "Sociālās zinības": "05-14", "Fizika": "05-17",
  "Bioloģija": "05-19", "Ķīmija": "05-21", "Matemātika": "05-24", "Latviešu valoda": "05-26",
  "Angļu valoda": "06-01", "Kultūra un māksla": "06-07", "Programmēšana": "06-09", "Ģeogrāfija": "06-11",
};
const GENERAL_DAYS: Record<string, string> = { "Matemātika": "05-24" };
const GRADE9_DAYS: Record<string, string> = { "Latviešu valoda": "05-20", "Matemātika": "05-25" };

/** Exam start (09:00 Riga time) for a subject, year and level; null when that level has no centralized exam in the subject. */
export function examDate(subject: string, year: number, level?: string): Date | null {
  const days = level === TASK_LEVELS[0] || level === EXAM_CATALOG["9. klase"].levels[0] ? GRADE9_DAYS
    : level === "Vispārīgais" ? GENERAL_DAYS : SECONDARY_DAYS;
  const day = days[subject];
  return day ? new Date(`${year}-${day}T09:00:00+03:00`) : null;
}
/** Only the schedule's own year is official; later years are shown as "(aptuvens datums)". */
export const examDateIsEstimate = (year: number) => year > EXAM_SCHEDULE_YEAR;

/** The student's nearest upcoming exam, or null when none of the chosen exams has a date ahead. */
export function nextExam(exams: { subject: string; level?: string; year?: number }[], now: number) {
  const fallbackYear = exams.find((e) => e.year)?.year ?? nextExamYears(new Date(now))[0]!;
  return exams
    .flatMap((e) => { const year = e.year ?? fallbackYear; const date = examDate(e.subject, year, e.level); return date ? [{ subject: e.subject, date, estimate: examDateIsEstimate(year) }] : []; })
    .filter((e) => e.date.getTime() > now)
    .sort((x, y) => x.date.getTime() - y.date.getTime())[0] ?? null;
}

/** Locative form for "Līdz CE …" text. */
export const subjectLocative = (s: string) =>
  ({ "Matemātika": "matemātikā", "Latviešu valoda": "latviešu valodā", "Angļu valoda": "angļu valodā", "Bioloģija": "bioloģijā", "Fizika": "fizikā", "Ķīmija": "ķīmijā", "Vēsture": "vēsturē", "Ģeogrāfija": "ģeogrāfijā", "Programmēšana": "programmēšanā" } as Record<string, string>)[s] ?? s;
