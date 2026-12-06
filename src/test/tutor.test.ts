import { describe, expect, it } from 'vitest';
import { TUTOR_DAILY_LIMIT, tutorHistory, tutorInstructions } from '@/lib/tutor';

const task = { subject: 'Matemātika', topic: 'Vienādojumi', type: 'short', question: 'Atrisini: 2x + 6 = 20', options: [], answer: '7', explanation: 'Atņem sešinieku un dali ar divi.' };

describe('AI pasniedzējs', () => {
  it('nesūta pareizo atbildi, kamēr uzdevums nav pārbaudīts', () => {
    const prompt = tutorInstructions(task, '8', false);
    expect(prompt).toContain('2x + 6 = 20');
    expect(prompt).toContain('<skolena_atbilde>8</skolena_atbilde>');
    expect(prompt).not.toContain('Pareizā atbilde');
    expect(prompt).not.toContain(task.explanation);
  });
  it('pēc pārbaudes pievieno pareizo atbildi un skaidrojumu', () => {
    const prompt = tutorInstructions(task, '8', true);
    expect(prompt).toContain('Pareizā atbilde: 7');
    expect(prompt).toContain(task.explanation);
  });
  it('„Sakārto” uzdevumā neatklāj pareizo secību', () => {
    const order = { ...task, type: 'order', question: 'Sakārto', options: ['pirmais', 'otrais', 'trešais'], answer: 'pirmais|otrais|trešais' };
    expect(tutorInstructions(order, '', false)).not.toContain('["pirmais","otrais","trešais"]');
  });
  it('sūta tikai pēdējās 10 ziņas', () => {
    const all = Array.from({ length: 25 }, (_, i) => ({ role: i % 2 ? 'assistant' as const : 'user' as const, content: `ziņa ${i}` }));
    const sent = tutorHistory(all);
    expect(sent).toHaveLength(10);
    expect(sent[9]?.content).toBe('ziņa 24');
  });
  it('dienas limits ir 30 ziņas', () => expect(TUTOR_DAILY_LIMIT).toBe(30));
});
