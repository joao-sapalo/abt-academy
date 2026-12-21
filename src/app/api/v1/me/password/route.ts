import { route, readJson, ok, badRequest, fail, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/ratelimit';
import { checkPassword } from '@/lib/passwords';
import { issueAppSession } from '@/lib/api-auth';
import { setPassword } from '@/lib/student';
import { getT } from '@/lib/i18n';

/**
 * Mudar a palavra-passe: { current, password, device? }. Termina todas as sessões (site e aplicação, noutros aparelhos)
 * e devolve um par de tokens novo para este aparelho.
 */
export const POST = route(async ({ req, user, locale }) => {
  if (!(await rateLimit(`pwchange:${user.id}`, 5, 900))) return tooMany();
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const t = await getT(locale);
  if (!(await checkPassword(String(b.current ?? ''), user.passwordHash))) return fail(401, 'invalid_credentials', t('auth.invalid'));
  if (!(await setPassword(user.id, String(b.password ?? '')))) return fail(422, 'password', t('auth.passwordHelp'));
  return ok(await issueAppSession(user.id, typeof b.device === 'string' ? b.device : null));
});
