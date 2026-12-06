import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { TASK_LEVELS, catalogFor, taskLevelFor } from './exam-catalog';
import { TASK_TYPES, TYPE_EXAMPLES, validateTask } from './answer-check';
import type { Json } from '@/integrations/supabase/types';

type Ctx = { supabase: any; userId: string };
async function assertAdmin(ctx: Ctx) {
  const { data, error } = await ctx.supabase.rpc('has_role', { _user_id: ctx.userId, _role: 'admin' });
  if (error || !data) throw new Error('Piekļuve liegta.');
}

export const checkAdmin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  return { isAdmin: !!data };
});

export const listDrafts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context);
  // answer, explanation and steps are not readable by the signed-in role, so drafts are read with the service client after the admin check
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.from('tasks').select('*').or('status.eq.draft,level.is.null,exam_part.is.null').order('created_at', { ascending: false }).limit(500);
  if (error) throw new Error('Neizdevās ielādēt melnrakstus.');
  return data ?? [];
});

const taskShape = z.object({
  level: z.enum(TASK_LEVELS), exam_part: z.number().int().min(1).max(3),
  topic: z.string().min(1).max(200), type: z.enum(TASK_TYPES), question: z.string().min(1).max(5000),
  /** JSON in the shape the task type's data contract asks for; checked by validateTask. */
  options: z.unknown().refine(v => v !== undefined && JSON.stringify(v).length <= 20000, 'Varianti ir pārāk gari.'), answer: z.string().max(5000), explanation: z.string().max(8000),
  steps: z.array(z.string().max(2000)).max(12), points: z.number().int().min(1).max(20), difficulty: z.number().int().min(1).max(3),
});

export const updateDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(taskShape.extend({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const { data: existing } = await context.supabase.from('tasks').select('status, grades, subject').eq('id', id).single();
    if (!existing || !existing.grades.some(g => catalogFor(g).subjects.includes(existing.subject) && catalogFor(g).levels.some(l => taskLevelFor(g, l) === data.level))) throw new Error('Līmenis neatbilst uzdevuma klasei.');
    const problem = existing.status === 'draft' ? validateTask({ ...rest, options: rest.options }) : null;
    if (problem) throw new Error(problem);
    const changes = existing.status === 'draft' ? { ...rest, options: rest.options as NonNullable<Json> } : { level: rest.level, exam_part: rest.exam_part };
    const { error } = await context.supabase.from('tasks').update(changes).eq('id', id);
    if (error) throw new Error('Neizdevās saglabāt.');
    return { ok: true };
  });

export const approveDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: task } = await context.supabase.from('tasks').select('level, exam_part, grades, subject').eq('id', data.id).single();
    if (!task?.level || !task.exam_part || !task.grades.some(g => catalogFor(g).subjects.includes(task.subject) && catalogFor(g).levels.some(l => taskLevelFor(g, l) === task.level))) throw new Error('Pirms apstiprināšanas norādi derīgu līmeni un CE daļu.');
    const { error } = await context.supabase.from('tasks').update({ status: 'approved' }).eq('id', data.id);
    if (error) throw new Error('Neizdevās apstiprināt.');
    return { ok: true };
  });

export const deleteDraft = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from('tasks').delete().eq('id', data.id).eq('status', 'draft');
    if (error) throw new Error('Neizdevās dzēst.');
    return { ok: true };
  });

const genSchema = {
  type: 'object', additionalProperties: false, required: ['tasks'],
  properties: { tasks: { type: 'array', items: { type: 'object', additionalProperties: false,
    required: ['question', 'options', 'answer', 'explanation', 'steps', 'points'],
    properties: { question: { type: 'string' }, options: { type: 'string', description: 'JSON teksts' }, answer: { type: 'string' },
      explanation: { type: 'string' }, steps: { type: 'array', items: { type: 'string' } }, points: { type: 'integer' } } } } },
} as const;

export const generateDrafts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ subject: z.string().min(1).max(100), grade: z.string().min(1).max(50), topic: z.string().trim().min(1).max(200),
    level: z.enum(TASK_LEVELS), exam_part: z.number().int().min(1).max(3), type: z.enum(TASK_TYPES), difficulty: z.number().int().min(1).max(3), count: z.number().int().min(5).max(20) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (!catalogFor(data.grade).subjects.includes(data.subject) || !catalogFor(data.grade).levels.some(l => taskLevelFor(data.grade, l) === data.level)) throw new Error('Līmenis neatbilst izvēlētajai klasei.');
    const { generateResponse, GatewayError } = await import('@lovable.dev/ai-gateway');
    const typeDesc = {
      mc: '1. daļas izvēles jautājums ar tieši 4 atbilžu variantiem; answer ir precīzs pareizā varianta teksts',
      short: 'īsās atbildes uzdevums; answer ir viens skaitlis vai īss vārds/frāze',
      open: '2. daļas atvērtais uzdevums; answer ir pilns paraugrisinājums; steps ir vērtēšanas kritēriji, katrs ar punktu skaitu (piem. "1 p. — ..."); points = soļu punktu summa',
      multi: '„Izvēlies visas pareizās”: 4–6 varianti, vismaz 2 pareizi; answer ir pareizo variantu teksti, atdalīti ar „|”',
      tf: '„Patiess / Aplams”: 3–5 apgalvojumi; answer ir P vai A katram apgalvojumam pēc kārtas, atdalīti ar „|”',
      match: '„Savieno pārus”: 3–5 pāri; left un right vienāda garuma; answer ir pāri „kreisā numurs (no 1)-labā burts (A, B, C… pēc vietas right masīvā)”, atdalīti ar „|”; right nedrīkst būt tādā pašā secībā kā left',
      order: '„Sakārto pareizā secībā”: 3–6 vienumi options masīvā PAREIZĀ secībā; answer ir tie paši vienumi pareizā secībā, atdalīti ar „|”',
      cloze: '„Aizpildi tukšumus”: jautājuma tekstā tukšumi rakstīti kā [1], [2]…; options ir [] (brīva rakstīšana) vai pa vienam variantu sarakstam katram tukšumam; answer ir vārdi pēc kārtas, atdalīti ar „|”, alternatīvas vienam tukšumam ar „/”',
      numeric: 'skaitliska atbilde ar pielaidi; options ir pielaide un mērvienība; answer ir skaitlis kā teksts',
      categorize: '„Sašķiro grupās”: 2–3 grupas un 4–6 vienumi; answer ir grupas indekss (no 0) katram vienumam pēc kārtas, atdalīti ar „|”',
      error: '„Atrodi kļūdu”: options ir 4–7 risinājuma vai teksta rindas (bez numuriem), tieši vienā ir kļūda; question pasaka, kas tika risināts; answer ir kļūdainās rindas numurs (no 1); explanation paskaidro kļūdu un pareizo rindu',
    }[data.type] + `. Lauks options ir JSON teksts; šī tipa paraugs: options = ${TYPE_EXAMPLES[data.type].options}, answer = ${TYPE_EXAMPLES[data.type].answer}.${data.type === 'open' ? '' : ' Lauks steps ir tukšs masīvs.'} Teksti nedrīkst saturēt simbolu „|”.`;
    const prompt = `Izveido ${data.count} jaunus, oriģinālus uzdevumus latviešu valodā Latvijas centralizētā eksāmena (CE) / valsts pārbaudes darba formātā.
Priekšmets: ${data.subject}. Klase: ${data.grade}. Tēma: ${data.topic}. Līmenis: ${data.level}. CE daļa: ${data.exam_part}. Grūtība: ${data.difficulty} no 3.
Tips: ${typeDesc}.
Neizmanto un nepārfrāzē reālus VISC eksāmenu uzdevumus — tikai to formātu un stilu. Katram uzdevumam pievieno skaidru skaidrojumu (explanation). Uzdevumiem jābūt faktoloģiski pareiziem un savstarpēji atšķirīgiem.`;
    let res;
    try {
      res = await generateResponse({ model: 'openai/gpt-6-astra', input: prompt, reasoning: { effort: 'low' },
        text: { format: { type: 'json_schema', name: 'tasks', strict: true, schema: genSchema } } } as any);
    } catch (e) {
      if (e instanceof GatewayError) { console.error(e.code, e.ids); throw new Error(e.httpStatus === 402 ? 'Beigušies AI kredīti.' : e.httpStatus === 429 ? 'Pārāk daudz pieprasījumu, mēģini vēlāk.' : 'AI ģenerēšana neizdevās.'); }
      throw e;
    }
    const text = ((res as any).output ?? []).flatMap((o: any) => o.content ?? []).filter((c: any) => c.type === 'output_text').map((c: any) => c.text).join('');
    let parsed: { tasks: any[] };
    try { parsed = JSON.parse(text); } catch { throw new Error('AI atbilde nebija derīga.'); }
    const stamp = Date.now().toString(36);
    const rows = parsed.tasks.slice(0, data.count).flatMap((t, i) => {
      let options: unknown = [];
      if (data.type !== 'short' && data.type !== 'open') { try { options = JSON.parse(String(t.options)); } catch { return []; } }
      const row = { type: data.type, question: String(t.question), options, answer: String(t.answer) };
      // Drafts that break the data contract could not be graded, so they are dropped here.
      if (validateTask(row)) return [];
      return [{ ...row, options: options as NonNullable<Json>, id: `ai-${stamp}-${i}`, subject: data.subject, grades: [data.grade], topic: data.topic,
        explanation: String(t.explanation), steps: data.type === 'open' ? (t.steps ?? []) : [], points: Math.max(1, Math.min(20, Number(t.points) || 1)),
        level: data.level, exam_part: data.exam_part, difficulty: data.difficulty, status: 'draft', source: 'ai' }];
    });
    if (!rows.length) throw new Error('AI neizveidoja šim tipam derīgus uzdevumus. Mēģini vēlreiz.');
    const { error } = await context.supabase.from('tasks').insert(rows);
    if (error) throw new Error('Neizdevās saglabāt melnrakstus.');
    return { created: rows.length };
  });
