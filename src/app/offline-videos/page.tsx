import { playerLabels } from '@/lib/labels';
import { getT, pageMetadata } from '@/lib/i18n';
import { OfflineList, InstallPrompt } from '@/components/client/pwa';
import { PageTitle } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.offline');
export default async function Page() {
  const t = await getT();
  return (
    <div className="wrap max-w-3xl py-8">
      <PageTitle title={t('downloads.title')} lead={t('downloads.lead')} />
      <div className="card p-6"><p className="h3 mb-3">{t('downloads.saved')}</p><OfflineList labels={{ none: t('downloads.none'), remove: t('downloads.remove') }} player={playerLabels(t)} /></div>
      <div className="mt-6"><InstallPrompt label={t('downloads.install')} /></div>
    </div>
  );
}
