import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { resetWithRecovery } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';
import { supportWhatsapp } from '@/lib/validate';

export default async function Page() {
  const t = await getT();
  const wa = supportWhatsapp(t('auth.supportMessage'));
  return (
    <div className="card p-6 sm:p-8">
      <h1 className="h2 mb-2">{t('auth.resetTitle')}</h1>
      <p className="muted mb-6">{t('auth.resetLead')}</p>
      <ActionForm action={resetWithRecovery}>
        <div><label className="label" htmlFor="identifier">{t('auth.identifier')}</label><input className="field" id="identifier" name="identifier" autoComplete="username" required /></div>
        <div><label className="label" htmlFor="code">{t('auth.recoveryCode')}</label>
          <input className="field font-mono uppercase tracking-[0.1em]" id="code" name="code" placeholder="XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} required /></div>
        <div><label className="label" htmlFor="password">{t('auth.newPassword')}</label><input className="field" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required /><p className="help">{t('auth.passwordHelp')}</p></div>
        <Submit>{t('common.save')}</Submit>
      </ActionForm>
      <p className="mt-6 text-sm muted">{t('auth.noRecoveryCode')}</p>
      {wa && <a className="btn-secondary mt-3 w-full" href={wa.href} target="_blank" rel="noopener noreferrer">{t('auth.supportWhatsapp')} · {wa.display}</a>}
      <Link href="/entrar" className="mt-4 block text-sm font-bold text-malaquite underline">{t('nav.login')}</Link>
    </div>
  );
}
