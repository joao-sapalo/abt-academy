import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { clientIp } from '@/lib/client-ip';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole('ADMIN');
  const [t, ip] = await Promise.all([getT(), clientIp()]);
  const links = [['/admin', t('admin.stats')], ['/admin/conteudos', t('admin.content')], ['/admin/utilizadores', t('admin.users')], ['/admin/certificados', t('admin.certificates')], ['/admin/rotulos', t('admin.labels')], ['/formador', t('nav.trainer')]];
  return (
    <div className="wrap py-8">
      <p className="eyebrow mb-1">{t('admin.title')}</p>
      <nav className="mb-8 flex gap-2 overflow-x-auto border-b border-filete pb-3">{links.map(([h, l]) => <Link key={h} href={h} className="shrink-0 rounded-full border border-filete bg-white px-4 py-2 text-sm font-bold">{l}</Link>)}</nav>
      {children}
      {/* Diagnóstico: deve mostrar o IP público de quem está a ver. «desconhecido» ou um IP do servidor = ver docs/SEGURANCA.md */}
      <p className="mt-10 text-xs muted">IP visto pelo servidor: {ip ?? 'desconhecido'}</p>
    </div>
  );
}
