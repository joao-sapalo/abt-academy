import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getT, pageMetadata } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { register } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';
import { Bandeau } from '@/components/ui';

const PROVINCES = ['Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Luanda','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire','Outro país'];

export const generateMetadata = pageMetadata('meta.register');
export default async function Page() {
  if (await currentUser()) redirect('/painel');
  const t = await getT();
  return (
    <div className="card p-6 sm:p-8">
      <Bandeau tone="malaquite" className="mb-4">{t('status.free')}</Bandeau>
      <h1 className="h2 mb-6">{t('auth.registerTitle')}</h1>
      <ActionForm action={register}>
        <div><label className="label" htmlFor="name">{t('auth.name')}</label>
          <input className="field" id="name" name="name" autoComplete="nickname" maxLength={60} required /><p className="help">{t('auth.nameHelp')}</p></div>
        <div><label className="label" htmlFor="identifier">{t('auth.identifier')}</label>
          <input className="field" id="identifier" name="identifier" autoComplete="tel" inputMode="email" placeholder={t('auth.identifierHelp')} required /></div>
        <div><label className="label" htmlFor="password">{t('auth.password')}</label>
          <input className="field" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /><p className="help">{t('auth.passwordHelp')}</p></div>
        <div><label className="label" htmlFor="birth">{t('auth.birth')}</label>
          <input className="field" id="birth" name="birth" type="date" required /><p className="help">{t('auth.birthHelp')}</p></div>
        <div><label className="label" htmlFor="province">{t('auth.province')}</label>
          <select className="field" id="province" name="province" defaultValue=""><option value="">—</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="accept" className="mt-1 h-5 w-5 accent-malaquite" required />
          <span>{t('auth.acceptIntro')} <Link href="/termos" target="_blank" className="font-bold underline">{t('auth.terms')}</Link> · <Link href="/privacidade" target="_blank" className="font-bold underline">{t('auth.privacy')}</Link></span>
        </label>
        <Submit>{t('auth.submitRegister')}</Submit>
      </ActionForm>
      <p className="mt-6 text-sm muted">{t('auth.hasAccount')} <Link href="/entrar" className="font-bold text-malaquite underline">{t('nav.login')}</Link></p>
    </div>
  );
}
