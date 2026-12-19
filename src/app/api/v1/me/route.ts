import { route, readJson, ok, badRequest } from '@/lib/api';
import { db } from '@/lib/db';
import { LOCALES } from '@/lib/i18n';
import { GOAL_MODULE } from '@/lib/engagement';
import { meView } from '@/lib/api-views';

export const GET = route(async ({ user }) => ok(await meView(user)), { allowPending: true });

/**
 * Preferências: língua, poupança de dados e objetivo. Indicar o objetivo conclui as boas-vindas.
 * Os lembretes por SMS/e-mail continuam no perfil do site (exigem 18 anos e o texto de consentimento).
 */
export const PATCH = route(async ({ req, user }) => {
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const data: { locale?: string; dataSaver?: boolean; goal?: string; onboardedAt?: Date } = {};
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
  const u = await db.user.update({ where: { id: user.id }, data });
  return ok(await meView(u));
});
