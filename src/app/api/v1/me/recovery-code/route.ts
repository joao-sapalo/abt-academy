import { route, readJson, ok, badRequest, fail, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/ratelimit';
import { checkPassword } from '@/lib/passwords';
import { issueRecoveryCode } from '@/lib/accounts';
import { audit } from '@/lib/audit';
import { getT } from '@/lib/i18n';

/** Novo código de recuperação: { current }. O anterior deixa de valer; a aplicação mostra o novo uma única vez. */
export const POST = route(async ({ req, user, locale }) => {
  if (!(await rateLimit(`rcgen:${user.id}`, 5, 3600))) return tooMany();
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const t = await getT(locale);
  if (!(await checkPassword(String(b.current ?? ''), user.passwordHash))) return fail(401, 'invalid_credentials', t('auth.invalid'));
  const recoveryCode = await issueRecoveryCode(user.id);
  await audit(user.id, 'recovery.regenerated');
  return ok({ recoveryCode });
});
