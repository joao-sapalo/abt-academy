import { publicRoute, readJson, ok, fail, badRequest, tooMany, ipOf, localeOf } from '@/lib/api';
import { limitForIp } from '@/lib/client-ip';
import { resetPasswordWithRecovery } from '@/lib/accounts';
import { issueAppSession } from '@/lib/api-auth';
import { userView } from '@/lib/api-views';
import { getT } from '@/lib/i18n';

/** Nova palavra-passe com o código de recuperação. Todas as sessões terminam; devolve tokens novos e um código novo. */
export const POST = publicRoute(async (req) => {
  if (!(await limitForIp(ipOf(req), 'reset', 10, 900))) return tooMany();
  const b = await readJson(req, 4000);
  if (!b) return badRequest();
  const t = await getT(localeOf(req));
  const r = await resetPasswordWithRecovery({ identifier: String(b.identifier ?? ''), code: String(b.code ?? ''), password: String(b.password ?? '') });
  if ('error' in r) return fail(r.error === 'password' ? 422 : 401, r.error === 'password' ? 'password' : 'bad_recovery', r.error === 'password' ? t('auth.passwordHelp') : t('auth.badRecovery'));
  const tokens = await issueAppSession(r.user.id, typeof b.device === 'string' ? b.device : null);
  return ok({ ...tokens, user: await userView(r.user), recoveryCode: r.recoveryCode });
});
