import { getT } from '@/lib/i18n';
export default async function Page() {
  const t = await getT();
  return <div className="wrap py-16"><h1 className="h2">{t('suspended.title')}</h1><p className="muted mt-2">{t('suspended.text')}</p></div>;
}
