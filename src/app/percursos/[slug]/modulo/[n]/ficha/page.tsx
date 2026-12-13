import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getT, getLocale } from '@/lib/i18n';
import { getModule } from '@/lib/queries';
import { tr } from '@/lib/content';
import { Logo, RichText } from '@/components/ui';
import { PrintButton } from '@/components/client/print';

// Ficha-resumo de uma página, leve, para imprimir ou guardar em PDF
export default async function Page({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const d = await getModule(slug, Number(n));
  if (!d) notFound();
  const { mod, track } = d;
  return (
    <div className="mx-auto max-w-[800px] bg-white p-8 print:p-0">
      <div className="no-print mb-6"><PrintButton label={t('kit.print')} /></div>
      <div className="flex items-start justify-between border-b-4 border-malaquite pb-4">
        <span className="hidden print:block"><Logo className="h-10 w-auto" /></span>
        <span className="bandeau b-malaquite">{t('module.module', { n: mod.order })}</span>
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-malaquite">{tr(track.title, locale)}</p>
      <h1 className="h2 mt-1">{tr(mod.title, locale)}</h1>
      <p className="mt-2 italic">{tr(mod.hook, locale)}</p>
      <h2 className="h3 mt-6">{t('module.objectives')}</h2>
      <ul className="mt-2 list-disc pl-5 text-[15px]">{(tr<string[]>(mod.objectives, locale) || []).map((o) => <li key={o}>{o}</li>)}</ul>
      <p className="mt-6 rounded-lg bg-areia p-4 font-bold">{t('module.process')}: {tr(mod.process, locale)}</p>
      {mod.summary && <RichText text={tr(mod.summary, locale)} className="mt-6 text-[15px]" />}
      <p className="mt-6 text-sm"><strong>{t('track.deliverable')}:</strong> {tr(mod.deliverable, locale)}</p>
      <p className="mt-10 border-t border-filete pt-3 text-xs uppercase tracking-[0.14em] text-ardosia">{t('brand.program')} · {t('brand.signature')}</p>
    </div>
  );
}
