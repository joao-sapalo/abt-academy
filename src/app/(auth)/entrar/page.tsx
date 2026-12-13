import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getT, pageMetadata } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { login } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';

export const generateMetadata = pageMetadata('meta.login');
export default async function Page() {
  if (await currentUser()) redirect('/painel');
  const t = await getT();
  return (
    <div className="card p-6 sm:p-8">
      <h1 className="h2 mb-6">{t('auth.loginTitle')}</h1>
      <ActionForm action={login}>
        <div><label className="label" htmlFor="identifier">{t('auth.identifier')}</label>
          <input className="field" id="identifier" name="identifier" autoComplete="username" inputMode="email" placeholder={t('auth.identifierHelp')} required /></div>
        <div><label className="label" htmlFor="password">{t('auth.password')}</label>
          <input className="field" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <Submit>{t('auth.submitLogin')}</Submit>
      </ActionForm>
      <div className="mt-6 flex flex-col gap-2 text-sm">
        <Link href="/recuperar" className="font-bold text-malaquite underline">{t('auth.forgot')}</Link>
        <p className="muted">{t('auth.noAccount')} <Link href="/registo" className="font-bold text-malaquite underline">{t('nav.register')}</Link></p>
      </div>
    </div>
  );
}
