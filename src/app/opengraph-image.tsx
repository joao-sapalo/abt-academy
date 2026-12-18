import { brandImage, OG_SIZE } from '@/lib/og';
import { getT } from '@/lib/i18n';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'ABT Academy — Aprende. Cria. Transforma.';

export default async function Image() {
  const t = await getT('pt');
  return brandImage({ eyebrow: t('seo.ogEyebrow'), title: t('brand.slogan'), subtitle: t('meta.description'), footer: t('seo.ogFooter') });
}
