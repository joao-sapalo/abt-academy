import { route, readJson, ok, badRequest, fail, tooMany } from '@/lib/api';
import { db } from '@/lib/db';
import { LOCALES, getT } from '@/lib/i18n';
import { GOAL_MODULE } from '@/lib/engagement';
import { ageOn } from '@/lib/validate';
import { rateLimit } from '@/lib/ratelimit';
import { checkPassword } from '@/lib/passwords';
import { eraseAccount } from '@/lib/student';
import { meView } from '@/lib/api-views';

export const GET = route(async ({ user }) => ok(await meView(user)), { allowPending: true });

/**
 * Perfil e preferências: nome, língua, poupança de dados, objetivo e lembretes.
 * Indicar o objetivo conclui as boas-vindas. Os lembretes por SMS/e-mail só existem a partir dos 18 anos.
 */
export const PATCH = route(async ({ req, user }) => {
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const data: { displayName?: string; locale?: string; dataSaver?: boolean; goal?: string; onboardedAt?: Date; remindersOptIn?: boolean } = {};
  if (b.displayName !== undefined) {
    const name = String(b.displayName).trim().slice(0, 60);
    if (name.length < 2) return badRequest('Nome demasiado curto.');
    data.displayName = name;
  }
  if (b.locale !== undefined) {
    if (!(LOCALES as readonly string[]).includes(String(b.locale))) return badRequest('Língua desconhecida.');
    data.locale = String(b.locale);
  }
  if (b.dataSaver !== undefined) {
    if (typeof b.dataSaver !== 'boolean') return badRequest();
    data.dataSaver = b.dataSaver;
  }
  if (b.goal !== undefined) {
    if (!(String(b.goal) in GOAL_MODULE)) return badRequest('Objetivo desconhecido.');
    data.goal = String(b.goal);
    if (!user.onboardedAt) data.onboardedAt = new Date();
  }
  if (b.remindersOptIn !== undefined) {
    if (typeof b.remindersOptIn !== 'boolean') return badRequest();
    if (b.remindersOptIn && ageOn(user.birthDate) < 18) return fail(403, 'adults_only', 'Os lembretes por SMS e e-mail são só para maiores de 18 anos.');
    data.remindersOptIn = b.remindersOptIn;
  }
  const u = await db.user.update({ where: { id: user.id }, data });
  return ok(await meView(u));
});

/**
 * Apagar a conta (direito ao apagamento): { password, confirm: 'APAGAR' }.
 * Os dados pessoais são apagados e os certificados revogados. Não há volta.
 */
export const DELETE = route(async ({ req, user, locale }) => {
  if (!(await rateLimit(`delacc:${user.id}`, 5, 900))) return tooMany();
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const t = await getT(locale);
  if (b.confirm !== 'APAGAR') return fail(422, 'confirm', t('profile.deleteConfirm'));
  if (!(await checkPassword(String(b.password ?? ''), user.passwordHash))) return fail(401, 'invalid_credentials', t('auth.invalid'));
  await eraseAccount(user.id);
  return ok({ ok: true });
}, { allowPending: true });
