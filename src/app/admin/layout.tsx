import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { getT } from '@/lib/i18n';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole('ADMIN');
  const t = await getT();
  const links = [['/admin', t('admin.stats')], ['/admin/conteudos', t('admin.content')], ['/admin/utilizadores', t('admin.users')], ['/admin/certificados', t('admin.certificates')], ['/admin/rotulos', t('admin.labels')], ['/formador', t('nav.trainer')]];
  return (
    <div className="wrap py-8">
      <p className="eyebrow mb-1">{t('admin.title')}</p>
      <nav className="mb-8 flex gap-2 overflow-x-auto border-b border-filete pb-3">{links.map(([h, l]) => <Link key={h} href={h} className="shrink-0 rounded-full border border-filete bg-white px-4 py-2 text-sm font-bold">{l}</Link>)}</nav>
      {children}
    </div>
  );
}
