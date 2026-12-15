import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';
import { appUrl } from '@/lib/validate';

export const dynamic = 'force-dynamic';

// sitemap.xml: páginas públicas e percursos publicados.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const tracks = await db.track.findMany({ where: { status: 'AVAILABLE' }, select: { slug: true }, orderBy: { order: 'asc' } }).catch(() => []);
  const fixed: [string, number][] = [['/', 1], ['/percursos', 0.9], ['/sobre', 0.6], ['/faq', 0.6], ['/registo', 0.7], ['/entrar', 0.3], ['/verificar', 0.4], ['/termos', 0.2], ['/privacidade', 0.2]];
  return [
    ...fixed.map(([p, priority]) => ({ url: `${base}${p}`, changeFrequency: 'weekly' as const, priority })),
    ...tracks.map((tk) => ({ url: `${base}/percursos/${tk.slug}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
  ];
}
