import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { appUrl } from '@/lib/validate';
import { DiamondBadge, LevelBandeau, Icon, PageTitle } from '@/components/ui';
import { CopyButton } from '@/components/client/kit';
import { Personagem } from '@/components/personagem';
import { NewCertCelebration } from '@/components/client/newcert';

export const generateMetadata = pageMetadata('meta.certificates');
export default async function Page() {
  const u = await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const certs = await db.certificate.findMany({ where: { userId: u.id }, include: { track: true }, orderBy: { issuedAt: 'desc' } });
  return (
    <div className="wrap max-w-3xl py-8">
      <PageTitle title={t('cert.title')} lead={t('cert.disclaimer')} />
      {!certs.length && <div className="card flex items-center gap-4 p-6"><Personagem quem="formadora" pose="aponta" className="h-28 w-auto" /><p className="muted">{t('cert.none')}</p></div>}
      <NewCertCelebration ids={certs.filter((c) => !c.revokedAt && Date.now() - c.issuedAt.getTime() < 7 * 864e5).map((c) => c.code)} title={t('celebrate.cert')} level={certs[0]?.level ?? 'CONCLUSAO'} />
      <ul className="space-y-4">
        {certs.map((c) => (
          <li key={c.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <DiamondBadge level={c.level} size={72} />
            <div className="flex-1">
              <div className="flex flex-wrap gap-2"><LevelBandeau level={c.level} label={t('levels.certOf', { level: t(`levels.${c.level}`) })} />{Date.now() - c.issuedAt.getTime() < 7 * 864e5 && !c.revokedAt && <span className="bandeau b-laranja">{t('share.new')}</span>}</div>
              <p className="h3 mt-2">{tr(c.track.title, locale)}</p>
              <p className="text-sm muted">{t('cert.issued')} {c.issuedAt.toLocaleDateString('pt-PT')} · {t('cert.code')} {c.code}</p>
              {c.revokedAt && <p className="error mt-2">{t('cert.revoked')}</p>}
            </div>
            {!c.revokedAt && (
              <div className="flex flex-col gap-2">
                <a href={`/certificados/${c.code}/pdf`} className="btn-primary btn-sm"><Icon name="download" className="h-4 w-4" />{t('cert.download')}</a>
                <a href={`/certificados/${c.code}/imagem`} className="btn-secondary btn-sm">{t('share.image')}</a>
                <CopyButton text={`${appUrl()}/v/${c.code}`} labels={{ copy: t('cert.share'), copied: t('kit.copied') }} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <Link href="/verificar" className="mt-8 inline-block text-sm font-bold text-malaquite underline">{t('nav.verify')}</Link>
    </div>
  );
}
