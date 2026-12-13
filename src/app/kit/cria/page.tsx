import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getT, pageMetadata } from '@/lib/i18n';
import { CriaBuilder } from '@/components/client/cria';
import { Icon } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.cria');
const KEYS = ['C', 'Cq', 'R', 'Rq', 'I', 'Iq', 'A', 'Aq', 'opts', 'optAsk', 'optDoubt', 'optTable', 'optLang', 'preview', 'copy', 'save', 'saved', 'empty', 'titleField', 'optAskText', 'optDoubtText', 'optTableText', 'optLangText', 'verifyLine'];
export default async function Page() {
  await requireUser();
  const t = await getT();
  const L = Object.fromEntries(KEYS.map((k) => [k, t(`cria.${k}`)]));
  return (
    <div className="wrap py-8">
      <Link href="/kit/prompts" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('kit.prompts')}</Link>
      <h1 className="h2">{t('cria.title')}</h1>
      <p className="mt-1 max-w-2xl text-ardosia">{t('cria.lead')}</p>
      <div className="mt-6"><CriaBuilder L={L} /></div>
    </div>
  );
}
