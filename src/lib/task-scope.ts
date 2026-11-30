import { catalogFor, GRADES, taskLevelFor } from './exam-catalog';

export type ExamSelection = { subject: string; level: string; year?: number };
export function examSelections(value: unknown): ExamSelection[] {
  if (!Array.isArray(value)) return [];
  return value.filter((e): e is ExamSelection => !!e && typeof e === 'object' && typeof e.subject === 'string' && typeof e.level === 'string');
}
export function validSelection(grade: string, exams: { subject: string; level: string }[]): boolean {
  const cat = catalogFor(grade);
  return GRADES.some(g => g === grade) && exams.length > 0 && new Set(exams.map(e => e.subject)).size === exams.length && exams.every(e => cat.subjects.includes(e.subject) && cat.levels.includes(e.level));
}
export function matchesExam(task: { grades: string[]; subject: string; level?: string | null }, profile: { grade: string | null; exams: unknown }): boolean {
  if (!profile.grade || !task.level || !task.grades.includes(profile.grade)) return false;
  const cat = catalogFor(profile.grade);
  return examSelections(profile.exams).some(e => e.subject === task.subject && cat.subjects.includes(e.subject) && cat.levels.includes(e.level) && task.level === taskLevelFor(profile.grade ?? '', e.level));
}
/** Default diagnostic bands: <40%, 40–79%, 80–100%. */
export const diagnosticDifficulty = (score: number): 1 | 2 | 3 => score < 40 ? 1 : score < 80 ? 2 : 3;