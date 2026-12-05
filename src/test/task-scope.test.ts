import { describe, expect, it } from 'vitest';
import { matchesExam, diagnosticDifficulty, validSelection } from '@/lib/task-scope';
import { taskLevelFor } from '@/lib/exam-catalog';
import { normAnswer, normalizeGradedAnswer, pickParts } from '@/lib/simulator';

const profile = { grade: '12. klase', exams: [{ subject: 'Matemātika', level: 'Optimālais' }] };
const task = { grades: ['12. klase'], subject: 'Matemātika', level: 'Optimālais' };
describe('Exam access', () => {
  it('accepts only matching grade and selected exam level', () => { expect(matchesExam(task, profile)).toBe(true); expect(matchesExam({ ...task, grades: ['11. klase'] }, profile)).toBe(false); });
  it('rejects a different exam level', () => expect(matchesExam({ ...task, level: 'Augstākais' }, profile)).toBe(false));
  it('rejects a subject not selected in the profile', () => expect(matchesExam({ ...task, subject: 'Fizika' }, profile)).toBe(false));
  it('hides tasks with no level', () => { expect(matchesExam({ ...task, level: null }, profile)).toBe(false); expect(matchesExam({ grades: task.grades, subject: task.subject }, profile)).toBe(false); });
  it('maps the grade 9 label to the stored grade 9 level', () => { expect(taskLevelFor('9. klase', '9. klases pārbaudes darbs')).toBe('9. klase'); expect(matchesExam({ ...task, grades: ['9. klase'], level: '9. klase' }, { grade: '9. klase', exams: [{ subject: 'Matemātika', level: '9. klases pārbaudes darbs' }] })).toBe(true); });
  it('maps study-only grade 10 to general level tasks', () => expect(taskLevelFor('10. klase', 'Mācos jau tagad')).toBe('Vispārīgais'));
  it('validates grade 11 optimal and rejects advanced level', () => { expect(validSelection('11. klase', [{ subject: 'Matemātika', level: 'Optimālais' }])).toBe(true); expect(validSelection('11. klase', [{ subject: 'Matemātika', level: 'Augstākais' }])).toBe(false); });
  it('rejects invalid grade, duplicate subjects and empty exams', () => { expect(validSelection('8. klase', profile.exams)).toBe(false); expect(validSelection('12. klase', [...profile.exams, ...profile.exams])).toBe(false); expect(validSelection('12. klase', [])).toBe(false); });
});
describe('Diagnostic starting difficulty', () => {
  it('sets difficulty 1 below 40%', () => expect(diagnosticDifficulty(30)).toBe(1));
  it('sets difficulty 2 from 40% to 79%', () => { expect(diagnosticDifficulty(40)).toBe(2); expect(diagnosticDifficulty(70)).toBe(2); });
  it('sets difficulty 3 at 80% and above', () => { expect(diagnosticDifficulty(80)).toBe(3); expect(diagnosticDifficulty(100)).toBe(3); });
});
describe('CE part and short answers', () => {
  it('groups by exam_part independently of difficulty and excludes unset parts', () => {
    const t = { id: 'a', topic: '', question: '', type: 'short', options: [], points: 1, difficulty: 1, exam_part: 3 };
    const parts = pickParts([t, { ...t, id: 'b', exam_part: null }]);
    expect(parts.map(p => p.map(t => t.id))).toEqual([[], [], ['a']]);
  });
  it('uses the same decimal normalization for short answer grading', () => expect(normAnswer(' 2,5 ')).toBe(normAnswer('2.5')));
  it('removes every space between digits before grading', () => expect(normalizeGradedAnswer('1 000 250')).toBe('1000250'));
  it('treats Unicode minus as a regular minus before grading', () => expect(normalizeGradedAnswer('−2,5')).toBe('-2.5'));
});
import { diagnosticSubjects } from '@/lib/task-scope';
describe('diagnostic availability', () => {
  const quick = (subject: string, n: number, type = 'mc') => Array.from({ length: n }, () => ({ subject, type }));
  it('offers a subject with 10 quick tasks', () => expect(diagnosticSubjects([...quick('Matemātika', 6), ...quick('Matemātika', 4, 'short')])).toEqual(['Matemātika']));
  it('does not offer a subject with 9 quick tasks', () => expect(diagnosticSubjects(quick('Fizika', 9))).toEqual([]));
  it('does not count open tasks', () => expect(diagnosticSubjects(quick('Fizika', 30, 'open'))).toEqual([]));
});
