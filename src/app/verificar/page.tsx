import { redirect } from 'next/navigation';
import { getT, pageMetadata } from '@/lib/i18n';
import { PageTitle } from '@/components/ui';

async function go(fd: FormData) {
  'use server';
  const c = String(fd.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  redirect(`/v/${c.length === 10 ? `${c.slice(0, 5)}-${c.slice(5)}` : c}`);
}
export const generateMetadata = pageMetadata('meta.verify', {}, { path: '/verificar', description: 'seo.verifyDesc' });
export default async function Page() {
  const t = await getT();
  return (
    <div className="wrap max-w-lg py-12">
      <PageTitle title={t('cert.verifyTitle')} lead={t('cert.verifyLead')} />
      <form action={go} className="card space-y-4 p-6">
        <label className="label" htmlFor="code">{t('cert.code')}</label>
        <input id="code" name="code" className="field text-center text-xl uppercase tracking-[0.2em]" placeholder="XXXXX-XXXXX" required />
        <button className="btn-primary w-full">{t('cert.check')}</button>
      </form>
    </div>
  );
}
