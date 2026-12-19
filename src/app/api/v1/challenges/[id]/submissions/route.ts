import { route, readJson, ok, badRequest, fail, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/ratelimit';
import { submitChallengeWork } from '@/lib/learning';
import { getT } from '@/lib/i18n';

/** Entrega do desafio: { level: 'ESSENTIAL' | 'COMPLETE', data: { [campo]: texto }, checklist: boolean[] }. */
export const POST = route<{ id: string }>(async ({ req, user, locale }, { id }) => {
  if (!(await rateLimit(`chal:${user.id}`, 30, 3600))) return tooMany();
  const b = await readJson(req, 120_000);
  if (!b || !b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return badRequest();
  const r = await submitChallengeWork(user.id, id, b.level as 'ESSENTIAL' | 'COMPLETE', b.data as Record<string, unknown>, Array.isArray(b.checklist) ? b.checklist : [], locale);
  if (r.ok) return ok({ ok: true }, 201);
  const t = await getT(locale);
  if (r.code === 'incomplete') return fail(422, 'incomplete', t('challenge.incomplete', { fields: r.fields.join(', ') }), { fields: r.fields });
  if (r.code === 'duplicate') return fail(409, 'duplicate', t('challenge.duplicate'));
  return fail(404, 'not_found', 'Desafio desconhecido.');
});
