import { redirect } from 'next/navigation';
import { getT, pageMetadata } from '@/lib/i18n';
import { pendingRecoveryCode, ackRecoveryCode } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';
import { CopyButton } from '@/components/client/copy';

export const generateMetadata = pageMetadata('meta.recoveryCode');

// Mostrado uma única vez, logo depois do registo, de uma recuperação ou de um pedido no perfil.
export default async function Page() {
  const p = await pendingRecoveryCode();
  if (!p) redirect('/painel');
  const t = await getT();
  return (
    <div className="card p-6 sm:p-8">
      <h1 className="h2 mb-2">{t('auth.recoveryTitle')}</h1>
      <p className="muted mb-6">{t('auth.recoveryLead')}</p>
      <p className="mb-4 select-all rounded-xl border-2 border-dashed border-malaquite bg-papel px-4 py-5 text-center font-mono text-2xl font-bold tracking-[0.15em]" aria-label={t('auth.recoveryCode')}>
        {p.code}
      </p>
      <div className="mb-6 flex justify-center">
        <CopyButton text={p.code} label={t('auth.recoveryCopy')} done={t('auth.recoveryCopied')} className="btn-quiet" />
      </div>
      <ul className="mb-6 list-disc space-y-1 pl-5 text-sm">
        <li>{t('auth.recoveryTip1')}</li>
        <li>{t('auth.recoveryTip2')}</li>
        <li>{t('auth.recoveryTip3')}</li>
      </ul>
      <ActionForm action={ackRecoveryCode}>
        <label className="flex items-start gap-3"><input type="checkbox" name="saved" className="mt-1 h-5 w-5 accent-malaquite" /><span className="font-bold">{t('auth.recoverySaved')}</span></label>
        <Submit>{t('common.continue')}</Submit>
      </ActionForm>
    </div>
  );
}
