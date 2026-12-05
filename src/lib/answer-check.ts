/**
 * The one answer checker and the task data contract for every task type.
 * "|" separates parts in `answer`; a student's answer is serialized in the same format.
 */
export const TASK_TYPES = ['mc', 'short', 'open', 'multi', 'tf', 'match', 'order', 'cloze', 'numeric', 'categorize', 'error'] as const;
export type TaskType = (typeof TASK_TYPES)[number];
export const TYPE_LABELS: Record<TaskType, string> = {
  mc: 'Izvēles jautājums', short: 'Īsā atbilde', open: 'Atvērtais uzdevums', multi: 'Izvēlies visas pareizās', tf: 'Patiess / Aplams',
  match: 'Savieno pārus', order: 'Sakārto secībā', cloze: 'Aizpildi tukšumus', numeric: 'Skaitliska atbilde', categorize: 'Sašķiro grupās', error: 'Atrodi kļūdu',
};
/** Example `options` JSON and `answer` per type, shown in the admin editor and sent to the AI generator. */
export const TYPE_EXAMPLES: Record<TaskType, { options: string; answer: string }> = {
  mc: { options: '["2","4","6","8"]', answer: '4' },
  short: { options: '[]', answer: '12' },
  open: { options: '[]', answer: 'Pilns paraugrisinājums' },
  multi: { options: '["2","3","4","9"]', answer: '2|3' },
  tf: { options: '["Rīga ir Latvijas galvaspilsēta","Daugava ietek Ventā"]', answer: 'P|A' },
  match: { options: '{"left":["H2O","NaCl"],"right":["sāls","ūdens"]}', answer: '1-B|2-A' },
  order: { options: '["1918","1940","1991"]', answer: '1918|1940|1991' },
  cloze: { options: '[] vai [["kas","ko"],["ir","būs"]] (jautājumā tukšumi [1], [2])', answer: 'kas/kurš|ir' },
  numeric: { options: '{"tolerance":0.1,"unit":"cm"}', answer: '12,5' },
  categorize: { options: '{"categories":["Metāli","Nemetāli"],"items":["Fe","O","Cu"]}', answer: '0|1|0' },
  error: { options: '["2x + 4 = 10","2x = 14","x = 7"]', answer: '2' },
};
export const typeLabel = (type: string) => (TYPE_LABELS as Record<string, string>)[type] ?? type;
/** Everything except the self-assessed open type is graded automatically. */
export const isAutoGraded = (type: string) => type !== 'open';
const PARTIAL = new Set(['tf', 'match', 'order', 'cloze', 'categorize']);
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export type CheckTask = { type: string; answer: string; options?: unknown; question?: string; points?: number };
export type CheckResult = { correct: boolean; partsCorrect: number; partsTotal: number };

export const normAnswer = (s: string) => s.trim().replace(/,/g, '.').replace(/\s+/g, ' ').toLowerCase();
/** normAnswer plus: spaces inside numbers removed, Unicode minus → "-". */
export const normalizeGradedAnswer = (s: string) => {
  let normalized = s.trim().replace(/−/g, '-');
  let previous: string;
  do {
    previous = normalized;
    normalized = normalized.replace(/([0-9])\s+([0-9])/g, '$1$2');
  } while (normalized !== previous);
  return normAnswer(normalized);
};

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export const splitParts = (s: string) => s.split('|');
export const optionList = list;
export const matchSides = (o: unknown) => ({ left: list(rec(o)['left']), right: list(rec(o)['right']) });
export const categorizeOptions = (o: unknown) => ({ categories: list(rec(o)['categories']), items: list(rec(o)['items']) });
export const numericOptions = (o: unknown) => {
  const r = rec(o); const t = Number(r['tolerance']); const unit = r['unit'];
  return { tolerance: Number.isFinite(t) && t > 0 ? t : 0, unit: typeof unit === 'string' ? unit : '' };
};
/** One choice list per blank, or [] when blanks are typed freely. */
export const clozeChoices = (o: unknown): string[][] => (Array.isArray(o) ? o.map(list) : []);
/** Number of blanks ([1], [2]…) in a cloze question. */
export const clozeBlanks = (question: string) => Math.max(0, ...[...question.matchAll(/\[(\d+)\]/g)].map(m => Number(m[1])));
/** "1-B|2-A" → left number → right letter. */
export const matchPairs = (s: string) => new Map(splitParts(s).map(p => { const i = p.indexOf('-'); return [p.slice(0, Math.max(0, i)).trim(), i < 0 ? '' : p.slice(i + 1).trim().toUpperCase()] as const; }));
export const parseNumber = (s: string, unit = ''): number | null => {
  let v = s.trim().replace(/−/g, '-');
  if (unit && v.toLowerCase().endsWith(unit.toLowerCase())) v = v.slice(0, v.length - unit.length);
  v = v.replace(/\s+/g, '').replace(',', '.');
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(v) ? Number(v) : null;
};
const same = (given: string, expected: string) => given.trim() !== '' && normalizeGradedAnswer(given) === normalizeGradedAnswer(expected);

/** Right/wrong per part, in the order of the parts of task.answer (one entry for all-or-nothing types). */
export function checkParts(task: CheckTask, answer: string): boolean[] {
  const expected = splitParts(task.answer), given = splitParts(answer);
  switch (task.type) {
    case 'open': return [false];
    case 'tf': case 'categorize': case 'order': return expected.map((e, i) => same(given[i] ?? '', e));
    case 'cloze': return expected.map((e, i) => e.split('/').some(alt => same(given[i] ?? '', alt)));
    case 'match': { const got = matchPairs(answer); return [...matchPairs(task.answer)].map(([l, r]) => r !== '' && got.get(l) === r); }
    case 'multi': {
      const want = new Set(expected.map(normalizeGradedAnswer).filter(Boolean)), got = new Set(given.map(normalizeGradedAnswer).filter(Boolean));
      return [want.size > 0 && want.size === got.size && [...want].every(x => got.has(x))];
    }
    case 'numeric': {
      const { tolerance, unit } = numericOptions(task.options);
      const x = parseNumber(answer, unit), a = parseNumber(task.answer, unit);
      return [x !== null && a !== null && Math.abs(x - a) <= tolerance + 1e-9];
    }
    // "tesla/T": any alternative counts; the whole text is also accepted, so a student may type "1/2" in full
    case 'short': return [same(answer, task.answer) || task.answer.split('/').some(alt => same(answer, alt))];
    default: return [same(answer, task.answer)];
  }
}

export function checkAnswer(task: CheckTask, answer: string): CheckResult {
  const parts = checkParts(task, answer);
  const partsCorrect = parts.filter(Boolean).length;
  return { correct: parts.length > 0 && partsCorrect === parts.length, partsCorrect, partsTotal: parts.length };
}

/** tf, match, order, cloze and categorize give partial points; every other type is all-or-nothing. */
export function earnedPoints(task: { type: string; points: number }, r: CheckResult): number {
  if (r.correct) return task.points;
  return PARTIAL.has(task.type) && r.partsTotal ? Math.round(task.points * r.partsCorrect / r.partsTotal) : 0;
}

/** True once the student has filled in every part the type asks for. */
export function isComplete(task: { type: string; question?: string; options?: unknown }, value: string): boolean {
  const parts = splitParts(value);
  const filled = (n: number) => n > 0 && parts.length === n && parts.every(p => p.trim() !== '');
  switch (task.type) {
    case 'multi': return parts.some(p => p.trim() !== '');
    case 'tf': return filled(list(task.options).length);
    case 'categorize': return filled(categorizeOptions(task.options).items.length);
    case 'cloze': return filled(clozeBlanks(task.question ?? ''));
    case 'match': { const n = matchSides(task.options).left.length; return n > 0 && parts.length === n && parts.every(p => /^\d+-.+$/.test(p.trim())); }
    default: return value.trim() !== '';
  }
}

/** A stored or student answer ("1-B|2-A") as text a person can read. */
export function readableAnswer(task: { type: string; options?: unknown }, raw: string): string {
  if (!raw.trim()) return '';
  const parts = splitParts(raw);
  switch (task.type) {
    case 'short': return raw.split('/').map(x => x.trim()).filter(Boolean).join(' / ');
    case 'multi': return parts.filter(p => p.trim()).join('; ');
    case 'tf': return parts.map((p, i) => `${i + 1}. ${p.trim().toUpperCase() === 'P' ? 'Patiess' : p.trim().toUpperCase() === 'A' ? 'Aplams' : '—'}`).join('; ');
    case 'match': { const { left, right } = matchSides(task.options); return [...matchPairs(raw)].map(([l, r]) => `${left[Number(l) - 1] ?? l} → ${(r && right[LETTERS.indexOf(r)]) || '—'}`).join('; '); }
    case 'order': return parts.map((p, i) => `${i + 1}. ${p.trim()}`).join(' → ');
    case 'cloze': return parts.map((p, i) => `[${i + 1}] ${p.split('/').map(x => x.trim()).filter(Boolean).join(' / ') || '—'}`).join('; ');
    case 'numeric': return `${raw.trim()} ${numericOptions(task.options).unit}`.trim();
    case 'categorize': { const { categories, items } = categorizeOptions(task.options); return parts.map((p, i) => `${items[i] ?? i + 1} → ${(p.trim() !== '' && categories[Number(p)]) || '—'}`).join('; '); }
    case 'error': { const line = list(task.options)[Number(raw) - 1]; return `${raw.trim()}. rinda${line ? `: ${line}` : ''}`; }
    default: return raw;
  }
}

/** Same order for the same seed, never the original order when there are 2+ items. No Math.random, so it is safe during SSR. */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  const r = [...items];
  for (let i = r.length - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) | 0; const j = (h >>> 0) % (i + 1); [r[i], r[j]] = [r[j]!, r[i]!]; }
  if (r.length > 1 && r.every((x, i) => x === items[i])) r.push(r.shift()!);
  return r;
}

/** Options that are safe to send when the answer stays on the server: "order" items arrive already shuffled. */
export const clientOptions = <T,>(task: { type: string; question: string; options: T }): T =>
  task.type === 'order' ? (seededShuffle(list(task.options), task.question) as T) : task.options;

/** Checks a task against the data contract; returns a Latvian message, or null when it fits. */
export function validateTask(task: { type: string; question: string; options: unknown; answer: string }): string | null {
  const parts = splitParts(task.answer), opts = list(task.options), bad = (why: string) => `Neatbilst tipa „${typeLabel(task.type)}” formātam: ${why}`;
  const whole = (p: string) => /^\d+$/.test(p.trim());
  switch (task.type) {
    case 'mc': return opts.length < 2 ? bad('vajag vismaz 2 variantus.') : !opts.some(o => same(o, task.answer)) ? bad('atbildei jābūt viena varianta tekstam.') : null;
    case 'multi': return opts.length < 2 ? bad('vajag vismaz 2 variantus.') : !parts.every(p => opts.some(o => same(o, p))) ? bad('katrai atbildes daļai jābūt varianta tekstam.') : null;
    case 'tf': return !opts.length || parts.length !== opts.length || !parts.every(p => p === 'P' || p === 'A') ? bad('atbildē jābūt P vai A katram apgalvojumam.') : null;
    case 'match': {
      const { left, right } = matchSides(task.options);
      const ok = left.length >= 2 && right.length >= 2 && parts.length === left.length && new Set(parts.map(p => p.split('-')[0])).size === left.length
        && parts.every(p => { const m = /^(\d+)-([A-Z])$/.exec(p); return !!m && Number(m[1]) >= 1 && Number(m[1]) <= left.length && LETTERS.indexOf(m[2] ?? '') < right.length; });
      return ok ? null : bad('variantos {"left":[…],"right":[…]}, atbildē pāri kā 1-B|2-A.');
    }
    case 'order': return opts.length < 2 || task.answer !== opts.join('|') ? bad('varianti pareizā secībā, atbilde — tie paši ar „|”.') : null;
    case 'cloze': {
      const n = clozeBlanks(task.question), choices = clozeChoices(task.options);
      if (!n || parts.length !== n || parts.some(p => !p.trim())) return bad('jautājumā tukšumi [1], [2]…, atbildē pa vienai daļai katram.');
      return choices.length && (choices.length !== n || !choices.every((c, i) => (parts[i] ?? '').split('/').some(alt => c.some(o => same(o, alt))))) ? bad('katram tukšumam savs variantu saraksts ar pareizo vārdu.') : null;
    }
    case 'numeric': return parseNumber(task.answer, numericOptions(task.options).unit) === null || typeof rec(task.options)['tolerance'] !== 'number' ? bad('variantos {"tolerance":skaitlis,"unit":"…"}, atbilde — skaitlis.') : null;
    case 'categorize': {
      const { categories, items } = categorizeOptions(task.options);
      return categories.length < 2 || !items.length || parts.length !== items.length || !parts.every(p => whole(p) && Number(p) < categories.length) ? bad('variantos {"categories":[…],"items":[…]}, atbildē grupas numurs (no 0) katram vienumam.') : null;
    }
    case 'error': return opts.length < 2 || !whole(task.answer) || Number(task.answer) < 1 || Number(task.answer) > opts.length ? bad('varianti ir risinājuma rindas, atbilde — kļūdainās rindas numurs.') : null;
    case 'short': return task.answer.trim() ? null : bad('trūkst atbildes.');
    default: return (TASK_TYPES as readonly string[]).includes(task.type) ? null : 'Nezināms uzdevuma tips.';
  }
}
