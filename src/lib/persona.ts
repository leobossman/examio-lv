import type { Attempt } from './learning';
import { rigaDay } from './riga-day';

/** The owner's rule: a persona appears only after this many attempts. */
export const PERSONA_MIN_ATTEMPTS = 15;
const DAY = 86400000;
const SESSION_GAP_MS = 30 * 60000;

export type TraitGroup = 'time' | 'pace' | 'consistency' | 'persistence' | 'accuracy';
type TraitText = { group: TraitGroup; name: string; /** accusative, for "tu kļuvi par …" */ became: string; emoji: string; description: string; tip: string };
export type Trait = TraitText & { key: string; stat: string; score: number };
export type Element = { name: string; emoji: string; subject: string; description: string; stat: string };
export type TaskRef = { id: string; subject: string; topic: string };
export type Persona =
  | { ready: false; count: number; needed: number }
  | { ready: true; count: number; accuracy: number; primary: Trait; secondary: Trait[]; element: Element | null; weekly: string | null; highlights: string[] };

export const TRAITS = {
  owl: { group: 'time', name: 'Nakts pūce', became: 'Nakts pūci', emoji: '🦉', description: 'Kad citi jau guļ, tavs prāts tikai iesilst. Klusums ir tava labākā mācību telpa.', tip: 'Grūtākās tēmas ņem vakara sākumā, bet pēdējās 15 minūtes atstāj atkārtošanai — miegs nostiprina iemācīto.' },
  lark: { group: 'time', name: 'Rīta cīrulis', became: 'Rīta cīruli', emoji: '🐦', description: 'Tu mācies, kamēr pasaule vēl žāvājas. Svaiga galva ir tavs slepenais ierocis.', tip: 'No rīta ķeries pie sarežģītākajiem 2. daļas uzdevumiem — tad tev ir visvairāk spēka.' },
  sunflower: { group: 'time', name: 'Pusdienu saulespuķe', became: 'Pusdienu saulespuķi', emoji: '🌻', description: 'Tu uzziedi dienas vidū, kad saule ir visaugstāk.', tip: 'Pēc pusdienām ieplāno vienu 25 minūšu fokusa bloku — tieši tad tu strādā vislabāk.' },
  fox: { group: 'time', name: 'Vakara lapsa', became: 'Vakara lapsu', emoji: '🦊', description: 'Pēc skolas tu klusi un viltīgi salasi punktus, kamēr citi atpūšas.', tip: 'Sāc vakaru ar piecu kļūdu atkārtošanu un tikai tad ķeries pie jaunā.' },
  lightning: { group: 'pace', name: 'Zibens', became: 'Zibeni', emoji: '⚡', description: 'Tu atbildi ātrāk, nekā citi paspēj izlasīt uzdevumu, un vienā sesijā izskrien cauri veselai kaudzei.', tip: 'Pirms spied „Pārbaudīt”, vēlreiz pārlasi jautājumu — ātrums mēdz maksāt neuzmanības kļūdas.' },
  river: { group: 'pace', name: 'Upe', became: 'Upi', emoji: '🏞️', description: 'Tu plūsti vienmērīgi un mierīgi — bez steigas un bez apstāšanās.', tip: 'Reizi nedēļā izmēģini simulatoru ar taimeri, lai pierastu pie eksāmena tempa.' },
  snail: { group: 'pace', name: 'Gliemezis-filozofs', became: 'Gliemezi-filozofu', emoji: '🐌', description: 'Lēni, bet pamatīgi: tu apdomā katru soli un reti kļūdies.', tip: 'Trenē tempu dueļos — eksāmenā arī laiks ir punkti.' },
  oak: { group: 'consistency', name: 'Ozols', became: 'Ozolu', emoji: '🌳', description: 'Tu mācies gandrīz katru dienu un audz lēni, bet nesatricināmi.', tip: 'Turpini tāpat — pat 10 minūtes dienā notur gan sēriju, gan zināšanas.' },
  volcano: { group: 'consistency', name: 'Vulkāns', became: 'Vulkānu', emoji: '🌋', description: 'Ilgi klusē, tad izvirst ar milzīgu mācību sesiju.', tip: 'Sadali vienu lielo izvirdumu trīs mazākos — tā atcerēsies daudz vairāk.' },
  moon: { group: 'consistency', name: 'Mēness', became: 'Mēnesi', emoji: '🌙', description: 'Tev ir fāzes: dažas nedēļas spīdi pilnā spēkā, citas paslēpies aiz mākoņiem.', tip: 'Klusajās nedēļās atrisini vismaz 5 uzdevumus dienā, lai ritms nepazūd.' },
  beaver: { group: 'persistence', name: 'Bebrs', became: 'Bebru', emoji: '🦫', description: 'Tu neej garām kļūdām — atgriezies pie tām, līdz dambis ir ciešs.', tip: 'Ieskaties sadaļā „Atkārtot kļūdas” — tur gaida nākamie baļķi.' },
  butterfly: { group: 'persistence', name: 'Tauriņš', became: 'Tauriņu', emoji: '🦋', description: 'Tu lido no tēmas uz tēmu un visur paņem pa lāsei nektāra.', tip: 'Izvēlies vienu tēmu un atrisini tajā 10 uzdevumus pēc kārtas.' },
  eagle: { group: 'accuracy', name: 'Ērglis', became: 'Ērgli', emoji: '🦅', description: 'Asa acs un precīzs trāpījums — kļūdas tev gadās reti.', tip: 'Pacel latiņu: izmēģini grūtākus uzdevumus vai nākamo CE daļu.' },
  wolf: { group: 'accuracy', name: 'Vilks', became: 'Vilku', emoji: '🐺', description: 'Tu esi izsalcis pēc rezultāta, un tava precizitāte aug nedēļu no nedēļas.', tip: 'Saglabā tempu — atkārto šīs nedēļas kļūdas, pirms ķeries pie jaunām tēmām.' },
} as const satisfies Record<string, TraitText>;
export type TraitKey = keyof typeof TRAITS;

const ELEMENTS: { name: string; emoji: string; description: string; subjects: string[] }[] = [
  { name: 'Kristāls', emoji: '💎', description: 'Skaidras šķautnes un precīza loģika — skaitļi tev sakārtojas paši.', subjects: ['Matemātika'] },
  { name: 'Vējš', emoji: '🌬️', description: 'Vārdi tev plūst viegli — valodas ir tava stihija.', subjects: ['Latviešu valoda', 'Angļu valoda'] },
  { name: 'Mežs', emoji: '🌲', description: 'Tu redzi, kā daba darbojas — no šūnas līdz zvaigznēm.', subjects: ['Fizika', 'Ķīmija', 'Bioloģija', 'Ģeogrāfija'] },
  { name: 'Kalns', emoji: '⛰️', description: 'Tu skaties uz notikumiem no augšas un redzi kopainu.', subjects: ['Vēsture', 'Sociālās zinības'] },
  { name: 'Varavīksne', emoji: '🌈', description: 'Tev padodas viss, kur vajag radošu skatījumu.', subjects: ['Kultūra un māksla', 'Dizains un tehnoloģijas'] },
  { name: 'Dzirkstele', emoji: '✨', description: 'Tu domā algoritmos un iededz kodu.', subjects: ['Programmēšana'] },
];

const hourFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Riga', hour: '2-digit', hourCycle: 'h23' });
export const rigaHour = (date: Date | string) => Number(hourFormat.format(new Date(date))) % 24;
const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY);
const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const trait = (key: TraitKey, stat: string, score: number): Trait => ({ key, ...TRAITS[key], stat, score });

/** Monday (Riga) of the week `now` falls in, e.g. "2026-11-30": the key the weekly AI summary is cached under. */
export function rigaWeek(now: Date = new Date()) {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Riga' }).format(now);
  const back = Math.max(0, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(weekday));
  return new Date((dayNumber(rigaDay(now)) - back) * DAY).toISOString().slice(0, 10);
}

/** 21:00–04:59 owl, 05:00–10:59 lark, 11:00–16:59 sunflower, 17:00–20:59 fox. */
export const timeBucket = (hour: number): 'owl' | 'lark' | 'sunflower' | 'fox' => hour >= 21 || hour < 5 ? 'owl' : hour < 11 ? 'lark' : hour < 17 ? 'sunflower' : 'fox';
const TIME_LABEL = { owl: 'pēc 21:00', lark: 'no 5:00 līdz 11:00', sunflower: 'no 11:00 līdz 17:00', fox: 'no 17:00 līdz 21:00' } as const;

/** Change in accuracy (percentage points) between the last 7 days and the 7 before; null with under 5 attempts in either. */
function weekDelta(rows: Attempt[], now: Date) {
  const t = now.getTime();
  const recent = rows.filter(a => t - Date.parse(a.created_at) < 7 * DAY);
  const before = rows.filter(a => { const age = t - Date.parse(a.created_at); return age >= 7 * DAY && age < 14 * DAY; });
  if (recent.length < 5 || before.length < 5) return null;
  return pct(recent.filter(a => a.correct).length, recent.length) - pct(before.filter(a => a.correct).length, before.length);
}

function traitsAt(all: Attempt[], tasks: TaskRef[], now: Date): Trait[] | null {
  const rows = all.filter(a => Date.parse(a.created_at) <= now.getTime()).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  if (rows.length < PERSONA_MIN_ATTEMPTS) return null;
  const byId = new Map(tasks.map(t => [t.id, t]));
  const n = rows.length;
  const accuracy = rows.filter(a => a.correct).length / n;
  const out: Trait[] = [];

  // time of day
  const hours = { owl: 0, lark: 0, sunflower: 0, fox: 0 };
  for (const a of rows) hours[timeBucket(rigaHour(a.created_at))] += 1;
  const time = (Object.keys(hours) as (keyof typeof hours)[]).sort((a, b) => hours[b] - hours[a])[0] ?? 'fox';
  out.push(trait(time, `${pct(hours[time], n)} % uzdevumu risināti ${TIME_LABEL[time]}`, hours[time] / n));

  // pace
  const sessions: Attempt[][] = [];
  for (const a of rows) {
    const last = sessions[sessions.length - 1];
    const prev = last?.[last.length - 1];
    if (last && prev && Date.parse(a.created_at) - Date.parse(prev.created_at) <= SESSION_GAP_MS) last.push(a); else sessions.push([a]);
  }
  const times = rows.map(a => a.time_spent_sec).sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)] ?? 0;
  const perSession = Math.round(n / sessions.length);
  const paceStat = `Vidēji ${median} s uz uzdevumu, ${perSession} uzdevumi sesijā`;
  if (median <= 30 && perSession >= 5) out.push(trait('lightning', paceStat, 0.75));
  else if (median >= 90 && accuracy >= 0.7) out.push(trait('snail', `Vidēji ${median} s uz uzdevumu, ${pct(accuracy, 1)} % pareizi`, 0.7));
  else out.push(trait('river', paceStat, 0.3));

  // consistency over the last 28 days
  const today = dayNumber(rigaDay(now));
  const perDay = new Map<number, number>();
  for (const a of rows) { const d = dayNumber(rigaDay(a.created_at)); perDay.set(d, (perDay.get(d) ?? 0) + 1); }
  const span = Math.min(28, today - Math.min(...perDay.keys()) + 1);
  const active = [...perDay].filter(([d]) => today - d < 28);
  const ratio = active.length / span;
  const perActiveDay = active.length ? Math.round(active.reduce((s, [, c]) => s + c, 0) / active.length) : 0;
  if (span >= 5 && ratio >= 0.7) out.push(trait('oak', `Mācījies ${active.length} no pēdējām ${span} dienām`, 0.5 + ratio / 2));
  else if (span >= 3 && ratio <= 0.35 && perActiveDay >= 12) out.push(trait('volcano', `Vidēji ${perActiveDay} uzdevumi vienā mācību dienā`, 0.8));
  else if (span >= 14) out.push(trait('moon', `Mācījies ${active.length} no pēdējām ${span} dienām`, 0.4));

  // persistence
  const wrong = new Set<string>(), fixed = new Set<string>();
  for (const a of rows) { if (!a.correct) wrong.add(a.task_id); else if (wrong.has(a.task_id)) fixed.add(a.task_id); }
  let moves = 0, jumps = 0;
  for (const s of sessions) for (let i = 1; i < s.length; i += 1) {
    const a = byId.get(s[i - 1]?.task_id ?? ''), b = byId.get(s[i]?.task_id ?? '');
    if (!a || !b) continue;
    moves += 1; if (a.subject !== b.subject || a.topic !== b.topic) jumps += 1;
  }
  const fixRate = wrong.size ? fixed.size / wrong.size : 0;
  const beaver = wrong.size >= 3 && fixRate >= 0.5 ? trait('beaver', `Izlabotas ${fixed.size} no ${wrong.size} kļūdām`, 0.4 + fixRate / 2) : null;
  const butterfly = moves >= 8 && jumps / moves >= 0.5 ? trait('butterfly', `${pct(jumps, moves)} % reižu nākamais uzdevums ir no citas tēmas`, 0.3 + (jumps / moves) * 0.4) : null;
  const persistence = beaver && butterfly ? (beaver.score >= butterfly.score ? beaver : butterfly) : beaver ?? butterfly;
  if (persistence) out.push(persistence);

  // accuracy
  const delta = weekDelta(rows, now);
  const eagle = accuracy >= 0.8 ? trait('eagle', `${pct(accuracy, 1)} % atbilžu pareizas`, 0.5 + (accuracy - 0.8) * 2) : null;
  const wolf = delta !== null && delta >= 8 ? trait('wolf', `Precizitāte ${signed(delta)} % nedēļas laikā`, Math.min(1, 0.6 + delta / 100)) : null;
  const sharp = eagle && wolf ? (wolf.score >= eagle.score ? wolf : eagle) : wolf ?? eagle;
  if (sharp) out.push(sharp);

  return out.sort((a, b) => b.score - a.score);
}

function elementOf(rows: Attempt[], tasks: TaskRef[]): Element | null {
  const byId = new Map(tasks.map(t => [t.id, t]));
  const subjects = new Map<string, { n: number; ok: number }>();
  for (const a of rows) {
    const subject = byId.get(a.task_id)?.subject;
    if (!subject) continue;
    const s = subjects.get(subject) ?? { n: 0, ok: 0 };
    s.n += 1; if (a.correct) s.ok += 1; subjects.set(subject, s);
  }
  const list = [...subjects].map(([subject, s]) => ({ subject, ...s }));
  const enough = list.filter(s => s.n >= 5);
  const best = (enough.length ? enough.sort((a, b) => b.ok / b.n - a.ok / a.n || b.n - a.n) : list.sort((a, b) => b.n - a.n))[0];
  const element = best && ELEMENTS.find(e => e.subjects.includes(best.subject));
  return best && element ? { name: element.name, emoji: element.emoji, description: element.description, subject: best.subject, stat: `${best.subject}: ${pct(best.ok, best.n)} % pareizu atbilžu` } : null;
}

/** The student's learning persona from their saved attempts; `tasks` only maps attempts to subjects and topics. */
export function computePersona(attempts: Attempt[], tasks: TaskRef[], now: Date = new Date()): Persona {
  const traits = traitsAt(attempts, tasks, now);
  const primary = traits?.[0];
  if (!traits || !primary) return { ready: false, count: attempts.length, needed: Math.max(0, PERSONA_MIN_ATTEMPTS - attempts.length) };
  const secondary = traits.slice(1, 4);
  const accuracy = pct(attempts.filter(a => a.correct).length, attempts.length);
  const before = traitsAt(attempts, tasks, new Date(now.getTime() - 7 * DAY));
  const delta = weekDelta(attempts, now);
  const fresh = before ? traits.find(t => !before.some(b => b.key === t.key)) : undefined;
  const weekly = !before ? 'Šonedēļ atklājās tava mācību personība!'
    : fresh ? `Šonedēļ tu kļuvi par ${fresh.became} ${fresh.emoji} – ${lowerFirst(fresh.stat)}`
    : delta !== null ? `Šonedēļ tu joprojām esi ${primary.name} ${primary.emoji} – precizitāte ${signed(delta)} %` : null;
  const highlights = [primary.stat, secondary[0]?.stat ?? `${accuracy} % atbilžu pareizas`, `${attempts.length} atbildēti uzdevumi, ${accuracy} % pareizi`];
  return { ready: true, count: attempts.length, accuracy, primary, secondary, element: elementOf(attempts, tasks), weekly, highlights };
}
