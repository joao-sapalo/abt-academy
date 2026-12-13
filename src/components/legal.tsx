import { getT } from '@/lib/i18n';
import { RichText, PageTitle } from './ui';

export async function LegalPage({ title, text }: { title: string; text: string }) {
  const t = await getT();
  return (
    <div className="wrap max-w-3xl py-10">
      <PageTitle title={title} />
      <p className="error mb-6">{t('common.legalDraft')}</p>
      <RichText text={text} className="text-[15px]" />
    </div>
  );
}
