import { publicRoute, readJson, ok, fail, badRequest, tooMany, ipOf, localeOf } from '@/lib/api';
import { limitForIp } from '@/lib/client-ip';
import { registerAccount } from '@/lib/accounts';
import { issueAppSession } from '@/lib/api-auth';
import { userView } from '@/lib/api-views';
import { getT } from '@/lib/i18n';

/**
 * Criar conta. Devolve os tokens e o código de recuperação, que a aplicação mostra UMA vez
 * (não fica guardado em lado nenhum de forma legível).
 */
export const POST = publicRoute(async (req) => {
  if (!(await limitForIp(ipOf(req), 'reg', 10, 3600))) return tooMany();
  const b = await readJson(req, 4000);
  if (!b) return badRequest();
  const t = await getT(localeOf(req));
  const r = await registerAccount({
    name: String(b.name ?? ''),
    identifier: String(b.identifier ?? ''),
    password: String(b.password ?? ''),
    birth: String(b.birth ?? ''),
    province: typeof b.province === 'string' ? b.province : null,
    accepted: b.accepted === true,
  });
  if ('error' in r) {
    const msg = {
      name: `${t('auth.name')}: ${t('common.required')}`,
      identifier: `${t('auth.identifier')}: ${t('common.required')}`,
      password: t('auth.passwordHelp'),
      birth: `${t('auth.birth')}: ${t('common.required')}`,
      accept: t('auth.accept', { terms: t('auth.terms'), privacy: t('auth.privacy') }),
      under13: t('auth.under13'),
      minorsClosed: t('auth.minorsClosed'),
      exists: t('auth.exists'),
    }[r.error];
    return fail(r.error === 'exists' ? 409 : 422, r.error, msg);
  }
  const tokens = await issueAppSession(r.user.id, typeof b.device === 'string' ? b.device : null);
  return ok({ ...tokens, user: await userView(r.user), recoveryCode: r.recoveryCode, next: r.user.status === 'PENDING_CONSENT' ? 'parental_consent' : 'onboarding' }, 201);
});
