import { describe, expect, it } from 'vitest';
import { ESSAY_GRADINGS_PER_DAY, countWords, essayGradingPrompt, normalizeEssayResult, parseRubric, wordStatus } from '@/lib/essays';

const rubric = [{ criterion: 'Saturs', max_points: 10, description: 'a' }, { criterion: 'Valoda', max_points: 5, description: 'b' }];

describe('rakstu darbu vērtēšana', () => {
  it('skaita vārdus un brīdina par apjomu', () => {
    expect(countWords('  Viens divi\n\ntrīs  ')).toBe(3);
    expect(countWords('')).toBe(0);
    expect(wordStatus(100, 120, 180).tone).toBe('low');
    expect(wordStatus(120, 120, 180).tone).toBe('ok');
    expect(wordStatus(180, 120, 180).tone).toBe('ok');
    expect(wordStatus(181, 120, 180).tone).toBe('high');
  });
  it('punkti nepārsniedz kritērija maksimumu; kopā = summa', () => {
    const r = normalizeEssayResult({ criteria: [{ criterion: 'x', points: 14, comment: 'labi' }, { criterion: 'y', points: -2, comment: '' }], tips: ['a', 'b', 'c'], mistakes: [] }, rubric);
    expect(r?.criteria.map((c) => c.points)).toEqual([10, 0]);
    expect(r?.criteria.map((c) => c.criterion)).toEqual(['Saturs', 'Valoda']);
    expect(r?.total).toBe(10);
    expect(r?.max_total).toBe(15);
  });
  it('ne vairāk kā 3 ieteikumi un 5 valodas kļūdas', () => {
    const mistakes = Array.from({ length: 8 }, (_, i) => ({ quote: `k${i}`, correction: `l${i}`, explanation: '' }));
    const r = normalizeEssayResult({ criteria: [{ points: 5 }, { points: 3 }], tips: ['1', '2', '3', '4'], mistakes: [...mistakes, { quote: '', correction: 'x', explanation: '' }] }, rubric);
    expect(r?.tips).toEqual(['1', '2', '3']);
    expect(r?.mistakes).toHaveLength(5);
  });
  it('nepilnīgs AI vērtējums netiek pieņemts', () => {
    expect(normalizeEssayResult({ criteria: [{ points: 5 }], tips: [], mistakes: [] }, rubric)).toBeNull();
    expect(normalizeEssayResult(null, rubric)).toBeNull();
  });
  it('rubrika no datubāzes: nederīgas rindas tiek izlaistas', () => {
    expect(parseRubric([{ criterion: 'Saturs', max_points: 10, description: 'a' }, { criterion: '', max_points: 3 }, { criterion: 'X', max_points: 0 }, 'x'])).toEqual([{ criterion: 'Saturs', max_points: 10, description: 'a' }]);
  });
  it('angļu valodas darbam atgriezeniskā saite ir angliski; limits — 5 vērtēšanas dienā', () => {
    const p = { id: '1', level: 'Optimālais', title: 'T', prompt: 'P', min_words: 1, max_words: 2, rubric };
    expect(essayGradingPrompt({ ...p, subject: 'Angļu valoda' }, 'text').instructions).toContain('angļu valodā');
    expect(essayGradingPrompt({ ...p, subject: 'Latviešu valoda' }, 'teksts').instructions).toContain('latviešu valodā');
    expect(ESSAY_GRADINGS_PER_DAY).toBe(5);
  });
});
