import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { getT } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { sha256 } from '@/lib/crypto';
import { appUrl } from '@/lib/validate';
import { requestConsent } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';
import { CopyButton } from '@/components/client/copy';

export default async function Page() {
  const u = await currentUser();
  if (!u) redirect('/entrar');
  if (u.status !== 'PENDING_CONSENT') redirect('/painel');
  const t = await getT();
  // Pedido já criado: o jovem partilha o link com o representante (não há envio de SMS/e-mail pelo portal)
  const tk = (await cookies()).get('abt_consent')?.value;
  const pending = tk
    ? await db.parentalConsent.findFirst({ where: { userId: u.id, tokenHash: sha256(tk), grantedAt: null, withdrawnAt: null, expiresAt: { gt: new Date() } } })
    : null;
  const link = pending ? `${appUrl()}/autorizacao/${tk}` : null;
  const message = link ? t('auth.consentShareText', { name: u.displayName, link }) : '';
  return (
    <div className="card p-6 sm:p-8">
      <h1 className="h2 mb-2">{t('auth.consentTitle')}</h1>
      <p className="muted mb-6">{t('auth.consentLead')}</p>
      {link && (
        <div className="mb-8 space-y-4 rounded-xl border-2 border-dashed border-malaquite p-4">
          <p className="success" role="status">{t('auth.consentSent', { name: pending!.parentName })}</p>
          <p className="break-all rounded bg-papel p-3 font-mono text-sm">{link}</p>
          <div className="flex flex-wrap gap-2">
            <a className="btn-primary" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{t('auth.consentWhatsapp')}</a>
            <a className="btn-secondary" href={`sms:?&body=${encodeURIComponent(message)}`}>{t('auth.consentSms')}</a>
            <CopyButton text={message} label={t('auth.recoveryCopy')} done={t('auth.recoveryCopied')} className="btn-quiet" />
          </div>
          <p className="text-sm muted">{t('auth.consentWaiting')}</p>
        </div>
      )}
      <ActionForm action={requestConsent}>
        {link && <p className="h3">{t('auth.consentNew')}</p>}
        <div><label className="label" htmlFor="parentName">{t('auth.parentName')}</label><input className="field" id="parentName" name="parentName" required /></div>
        <div><label className="label" htmlFor="parentContact">{t('auth.parentContact')}</label><input className="field" id="parentContact" name="parentContact" inputMode="tel" required /></div>
        <div><label className="label" htmlFor="relationship">{t('auth.relationship')}</label><input className="field" id="relationship" name="relationship" required /></div>
        <Submit className={link ? 'btn-secondary w-full' : 'btn-primary w-full'}>{t('auth.sendConsent')}</Submit>
      </ActionForm>
    </div>
  );
}
