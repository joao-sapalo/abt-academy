import Link from 'next/link';
import { getT } from '@/lib/i18n';
export default async function Page() {
  const t = await getT();
  return (
    <div className="wrap py-16 text-center">
      <h1 className="h2">{t('offline.title')}</h1>
      <p className="muted mx-auto mt-2 max-w-md">{t('offline.text')}</p>
      <Link href="/offline-videos" className="btn-primary mt-6">{t('offline.videos')}</Link>
    </div>
  );
}
