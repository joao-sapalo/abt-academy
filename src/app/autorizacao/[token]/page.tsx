import { db } from '@/lib/db';
import { sha256 } from '@/lib/crypto';
import { getT, pageMetadata } from '@/lib/i18n';
import { grantConsent, withdrawConsent } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';

export const generateMetadata = pageMetadata('meta.consent', { robots: { index: false } });
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const row = await db.parentalConsent.findUnique({ where: { tokenHash: sha256(token) }, include: { user: { select: { displayName: true } } } });
  if (!row || (!row.grantedAt && row.expiresAt < new Date())) return <div className="wrap py-16"><p className="error">{t('auth.badCode')}</p></div>;
  return (
    <div className="wrap max-w-2xl py-10">
      
      <h1 className="h2 mb-4">{t('auth.consentParentTitle')}</h1>
      <div className="card prose-abt space-y-3 p-6 text-[15px]">
        <p>{t('consentPage.p1', { name: row.user.displayName })}</p>
        <p>{t('consentPage.p2')}</p>
        <p>{t('consentPage.p3')}</p>
        <p>{t('consentPage.p4')}</p>
        <p className="text-sm muted">{t('common.legalDraft')} {t('consentPage.version', { v: row.textVersion })}</p>
      </div>
      <div className="mt-6">
        {row.withdrawnAt ? (
          <p className="success">{t('auth.consentWithdrawn')}</p>
        ) : row.grantedAt ? (
          <ActionForm action={withdrawConsent}>
            <p className="success">{t('auth.consentDone')}</p>
            <input type="hidden" name="token" value={token} />
            <Submit className="btn-secondary">{t('auth.consentWithdraw')}</Submit>
          </ActionForm>
        ) : (
          <ActionForm action={grantConsent}>
            <input type="hidden" name="token" value={token} />
            <label className="flex items-start gap-3"><input type="checkbox" name="confirm" className="mt-1 h-5 w-5 accent-malaquite" required />
              <span>{t('consentPage.declare', { relationship: row.relationship, name: row.user.displayName })}</span></label>
            <label className="flex items-start gap-3"><input type="checkbox" name="media" className="mt-1 h-5 w-5 accent-malaquite" />
              <span>{t('auth.consentMedia')}</span></label>
            <Submit>{t('auth.consentGrant')}</Submit>
          </ActionForm>
        )}
      </div>
    </div>
  );
}
