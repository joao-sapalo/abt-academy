import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getT, pageMetadata } from '@/lib/i18n';
import { Icon } from '@/components/ui';
import { Calculadora } from '@/components/client/calculadora';

export const generateMetadata = pageMetadata('meta.calculator');
const KEYS = ['clients', 'hours', 'rate', 'costs', 'margin', 'price', 'revenue', 'marginTotal', 'work', 'workload', 'formula', 'warning', 'example'] as const;
export default async function Page() {
  await requireUser();
  const t = await getT();
  const L = Object.fromEntries(KEYS.map((k) => [k, t(`calc.${k}`)])) as Record<(typeof KEYS)[number], string>;
  return (
    <div className="wrap max-w-4xl py-8">
      <Link href="/kit" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('kit.title')}</Link>
      <h1 className="h2">{t('calc.title')}</h1>
      <p className="muted mt-1">{t('calc.lead')}</p>
      <div className="mt-6"><Calculadora L={L} /></div>
    </div>
  );
}
