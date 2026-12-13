import { db } from '@/lib/db';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { DiamondBadge, LevelBandeau } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.certCheck', { robots: { index: false } });
// Página pública de verificação: mostra o mínimo (nome no certificado, percurso, nível, data).
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const c = await db.certificate.findUnique({ where: { code: decodeURIComponent(code).toUpperCase() }, include: { track: true } });
  return (
    <div className="wrap max-w-xl py-12">
      
      {!c ? (
        <div className="error text-base">{t('cert.notFound')}</div>
      ) : (
        <div className="card overflow-hidden">
          <div className={`px-6 py-4 font-extrabold ${c.revokedAt ? 'bg-[#FCEDE5] text-laranja-texto' : 'bg-malaquite text-areia'}`}>{c.revokedAt ? `✕ ${t('cert.revoked')}` : `✓ ${t('cert.valid')}`}</div>
          <div className="space-y-4 p-6">
            <div className="flex items-center gap-4"><DiamondBadge level={c.level} size={64} /><LevelBandeau level={c.level} label={t('levels.certOf', { level: t(`levels.${c.level}`) })} /></div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
              <dt className="font-bold text-ardosia">{t('cert.holder')}</dt><dd className="font-extrabold">{c.holderName}</dd>
              <dt className="font-bold text-ardosia">{t('cert.track')}</dt><dd>{tr(c.track.title, locale)}</dd>
              <dt className="font-bold text-ardosia">{t('cert.issued')}</dt><dd>{c.issuedAt.toLocaleDateString('pt-PT')}</dd>
              <dt className="font-bold text-ardosia">{t('cert.code')}</dt><dd className="font-mono">{c.code}</dd>
              <dt className="font-bold text-ardosia">{t('cert.issuer')}</dt><dd>ABT Academy — ABT Foundation</dd>
            </dl>
            {(tr<string[]>(c.competencies, locale) || []).length > 0 && (
              <div><p className="font-bold">{t('cert.competencies')}</p><ul className="mt-1 list-disc pl-5 text-sm">{tr<string[]>(c.competencies, locale).map((x) => <li key={x}>{x}</li>)}</ul></div>
            )}
            <p className="text-xs muted">{t('cert.disclaimer')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
