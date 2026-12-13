import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getT } from '@/lib/i18n';
import { Bandeau } from '@/components/ui';
import { Personagem } from '@/components/personagem';
const KEYS = ['assistant', 'portfolio', 'projects', 'mentors', 'accelerator', 'studio', 'desafios', 'innovations', 'funding'];
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!KEYS.includes(slug)) notFound();
  const t = await getT();
  return (
    <div className="wrap max-w-xl py-16 text-center">
            <Personagem quem="formadora" pose="pensa" className="mx-auto h-36 w-auto" />
      <Bandeau tone="filete" className="mt-6">{t('soon.title')}</Bandeau>
      <h1 className="h2 mt-4">{t(`soon.${slug}`)}</h1>
      <p className="muted mt-2">{t('soon.lead')}</p>
      <Link href="/painel" className="btn-secondary mt-8">{t('soon.back')}</Link>
    </div>
  );
}
