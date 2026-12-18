import { brandImage, OG_SIZE, plain } from '@/lib/og';
import { getT } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { db } from '@/lib/db';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'ABT Academy';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, tk] = await Promise.all([getT('pt'), db.track.findUnique({ where: { slug }, select: { title: true, tagline: true, _count: { select: { modules: { where: { published: true } } } } } })]);
  if (!tk) return brandImage({ eyebrow: t('seo.ogEyebrow'), title: t('brand.slogan'), footer: t('seo.ogFooter') });
  return brandImage({
    eyebrow: t('seo.ogTrack', { n: tk._count.modules }),
    title: tr(tk.title, 'pt'),
    subtitle: plain(tr(tk.tagline, 'pt'), 120),
    footer: t('seo.ogFooter'),
  });
}
