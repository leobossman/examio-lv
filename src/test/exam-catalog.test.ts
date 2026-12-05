import { describe, expect, it } from 'vitest';
import { examDate, examDateIsEstimate, nextExam } from '@/lib/exam-catalog';

const riga = (d: Date | null) => d?.toLocaleString('sv-SE', { timeZone: 'Europe/Riga' }).slice(0, 16);

describe('eksāmenu datumi (2026./2027. m. g.)', () => {
  it('vidējā izglītība: oficiālie datumi plkst. 9.00 pēc Rīgas laika', () => {
    expect(riga(examDate('Vēsture', 2027, 'Augstākais'))).toBe('2027-05-10 09:00');
    expect(riga(examDate('Dizains un tehnoloģijas', 2027, 'Augstākais'))).toBe('2027-05-12 09:00');
    expect(riga(examDate('Sociālās zinības', 2027, 'Augstākais'))).toBe('2027-05-14 09:00');
    expect(riga(examDate('Fizika', 2027, 'Optimālais'))).toBe('2027-05-17 09:00');
    expect(riga(examDate('Bioloģija', 2027, 'Optimālais'))).toBe('2027-05-19 09:00');
    expect(riga(examDate('Ķīmija', 2027, 'Augstākais'))).toBe('2027-05-21 09:00');
    expect(riga(examDate('Matemātika', 2027, 'Optimālais'))).toBe('2027-05-24 09:00');
    expect(riga(examDate('Matemātika', 2027, 'Augstākais'))).toBe('2027-05-24 09:00');
    expect(riga(examDate('Latviešu valoda', 2027, 'Optimālais'))).toBe('2027-05-26 09:00');
    expect(riga(examDate('Angļu valoda', 2027, 'Optimālais'))).toBe('2027-06-01 09:00');
    expect(riga(examDate('Kultūra un māksla', 2027, 'Augstākais'))).toBe('2027-06-07 09:00');
    expect(riga(examDate('Programmēšana', 2027, 'Augstākais'))).toBe('2027-06-09 09:00');
    expect(riga(examDate('Ģeogrāfija', 2027, 'Augstākais'))).toBe('2027-06-11 09:00');
  });
  it('vispārīgais līmenis: tikai matemātika', () => {
    expect(riga(examDate('Matemātika', 2027, 'Vispārīgais'))).toBe('2027-05-24 09:00');
    expect(examDate('Fizika', 2027, 'Vispārīgais')).toBeNull();
  });
  it('9. klase: latviešu valoda 20.05., matemātika 25.05., citiem datuma nav', () => {
    expect(riga(examDate('Latviešu valoda', 2027, '9. klases pārbaudes darbs'))).toBe('2027-05-20 09:00');
    expect(riga(examDate('Matemātika', 2027, '9. klases pārbaudes darbs'))).toBe('2027-05-25 09:00');
    expect(examDate('Angļu valoda', 2027, '9. klases pārbaudes darbs')).toBeNull();
  });
  it('pēc 2027. gada tas pats datums ir aptuvens', () => {
    expect(riga(examDate('Matemātika', 2028, 'Optimālais'))).toBe('2028-05-24 09:00');
    expect(examDateIsEstimate(2027)).toBe(false);
    expect(examDateIsEstimate(2028)).toBe(true);
  });
  it('tuvākais eksāmens; bez datuma — nav atskaites', () => {
    const now = new Date('2026-12-05T12:00:00Z').getTime();
    expect(nextExam([{ subject: 'Angļu valoda', level: 'Optimālais', year: 2027 }, { subject: 'Fizika', level: 'Optimālais', year: 2027 }], now)).toMatchObject({ subject: 'Fizika', estimate: false });
    expect(nextExam([{ subject: 'Matemātika', level: 'Optimālais', year: 2028 }], now)).toMatchObject({ estimate: true });
    expect(nextExam([{ subject: 'Angļu valoda', level: '9. klases pārbaudes darbs', year: 2027 }], now)).toBeNull();
  });
});
