import { publicRoute, readJson, ok, fail, badRequest, tooMany, ipOf, localeOf } from '@/lib/api';
import { limitForIp } from '@/lib/client-ip';
import { rateLimit } from '@/lib/ratelimit';
import { checkPassword } from '@/lib/passwords';
import { contactOf, contactValue, findByContact } from '@/lib/accounts';
import { issueAppSession } from '@/lib/api-auth';
import { userView } from '@/lib/api-views';
import { getT } from '@/lib/i18n';

/** Entrar com telemóvel ou e-mail e palavra-passe. Devolve o par de tokens. */
export const POST = publicRoute(async (req) => {
  if (!(await limitForIp(ipOf(req), 'login', 20, 900))) return tooMany();
  const b = await readJson(req, 4000);
  if (!b) return badRequest();
  const t = await getT(localeOf(req));
  const contact = contactOf(String(b.identifier ?? ''));
  const password = String(b.password ?? '');
  if (!contact || password.length > 200) return fail(401, 'invalid_credentials', t('auth.invalid'));
  // Limite por conta, além do limite por IP: trava ataques distribuídos contra uma só conta
  if (!(await rateLimit(`loginu:${contactValue(contact)}`, 10, 900))) return tooMany();
  const u = await findByContact(contact);
  if (!u || !(await checkPassword(password, u.passwordHash))) return fail(401, 'invalid_credentials', t('auth.invalid'));
  const tokens = await issueAppSession(u.id, typeof b.device === 'string' ? b.device : null);
  return ok({ ...tokens, user: await userView(u) });
});
