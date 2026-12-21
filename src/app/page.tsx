import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getT, getLocale } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { TrackCard } from '@/components/track-card';
import { Bandeau, Icon, ButtonLink } from '@/components/ui';
import { TraceWindow } from '@/components/treillis';
import { JsonLd, organizationLd } from '@/components/json-ld';
import { appUrl } from '@/lib/validate';
import { tr } from '@/lib/content';
import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Vídeos de boas-vindas de cada formador (ficheiros em UPLOAD_DIR, servidos por /media; a capa é o .jpg com o mesmo nome). */
const TRAINERS = [
  { name: 'Victória Sabino', track: 'ia-no-dia-a-dia', video: '/media/boasvindas-victoria-1080p-c69efa34.mp4' },
  { name: 'Florbela Kinanga', track: 'gestor-de-redes-sociais', video: '/media/boasvindas-florbela-1080p-d8e01cf6.mp4' },
  { name: 'Elísio Patrício', track: 'design-e-conteudo', video: '/media/boasvindas-elisio-1080p-0162320e.mp4' },
];

export default async function Home() {
  const u = await currentUser();
  if (u?.status === 'ACTIVE') redirect('/painel');
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const tracks = await db.track.findMany({ where: { status: { not: 'HIDDEN' } }, orderBy: { order: 'asc' }, include: { _count: { select: { modules: true } } } });
  const main = tracks.filter((x) => x.status === 'AVAILABLE' || x.order <= 3);
  const later = tracks.filter((x) => !main.includes(x));
  // Aplicação Android (fora da Play Store): o endereço e a versão vêm do .env, como em /api/v1/app/android
  const apkUrl = /^https:\/\//.test(process.env.ANDROID_APK_URL ?? '') ? process.env.ANDROID_APK_URL! : null;
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [organizationLd(), { '@type': 'WebSite', '@id': `${appUrl()}/#site`, name: 'ABT Academy', url: appUrl(), inLanguage: ['pt', 'fr', 'en'], publisher: { '@id': `${appUrl()}/#organizacao` } }] }} />
      <section className="relative overflow-hidden bg-malaquite text-areia">
        <div className="grid md:min-h-[560px] md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* Texte sur aplat malachite : jamais de treillis sous le texte */}
          <div className="wrap flex flex-col justify-center py-12 sm:py-16 md:max-w-none md:pl-[max(5vw,24px)] md:pr-10">
            <Bandeau tone="areia" className="mb-5 self-start fade-in">{t('home.eyebrow')}</Bandeau>
            <h1 className="h1 !text-areia fade-in">{t('home.title')}</h1>
            <p className="mt-4 max-w-xl text-lg text-areia/90 fade-in">{t('home.lead')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row fade-in">
              <ButtonLink href="/registo">{t('home.ctaStart')} <Icon name="arrow" /></ButtonLink>
              <ButtonLink href="/percursos" variant="on-dark">{t('home.ctaExplore')}</ButtonLink>
            </div>
            {apkUrl && (
              <div className="mt-5 fade-in">
                <a href={apkUrl} download className="btn-quiet gap-2 whitespace-nowrap">
                  <Icon name="download" className="h-5 w-5 shrink-0" /> {t('home.ctaAndroid')}
                </a>
                <p className="mt-2 max-w-md text-sm text-areia/80">{t('home.androidNote', { version: process.env.ANDROID_VERSION_NAME || '' })}</p>
              </div>
            )}
          </div>
          {/* Fenêtre de treillis (clairière à bord diagonal) avec la ligne allumée, animée à l'ouverture */}
          <div className="relative h-56 sm:h-72 md:h-auto" style={{ clipPath: 'polygon(12% 0, 100% 0, 100% 100%, 0 100%)' }}>
            <TraceWindow className="absolute inset-0" />
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <p className="eyebrow mb-2">{t('home.promiseTitle')}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-5">
              <p className="h3">{t(`home.p${i}t`)}</p>
              <p className="mt-1 text-sm muted">{t(`home.p${i}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-areia py-14">
        <div className="wrap">
          <h2 className="h2 mb-6">{t('home.howTitle')}</h2>
          <ol className="grid gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-papel p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noite font-extrabold text-areia">{i}</span>
                <span className="font-bold">{t(`home.how${i}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="overflow-hidden bg-papel">
        <div className="wrap py-14">
          <p className="eyebrow mb-2">{t('home.guidesEyebrow')}</p>
          <h2 className="h2">{t('home.guidesTitle')}</h2>
          <p className="mt-2 max-w-2xl text-ardosia">{t('home.guidesLead')}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TRAINERS.map((p) => {
              const track = tracks.find((x) => x.slug === p.track);
              return (
                <figure key={p.name}>
                  {/* preload="none": o vídeo só é descarregado quando o visitante carrega em reproduzir (poupa dados) */}
                  <video src={p.video} poster={p.video.replace(/\.mp4$/, '.jpg')} controls playsInline preload="none" aria-label={t('home.guidesVideo', { name: p.name })} className="aspect-video w-full rounded-2xl bg-noite shadow-lg" />
                  <figcaption className="mt-3">
                    <span className="block font-bold text-noite">{p.name}</span>
                    {track && <span className="text-sm text-ardosia">{tr(track.title, locale)}</span>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <p className="mt-6 text-xs text-ardosia">{t('home.guidesAi')}</p>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="h2">{t('home.tracksTitle')}</h2>
        <p className="muted mb-6 mt-1">{t('home.tracksLead')}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {main.map((tr_) => <TrackCard key={tr_.id} track={tr_} locale={locale} t={t} moduleCount={tr_._count.modules} />)}
        </div>
        {later.length > 0 && (
          <div className="mt-8">
            <p className="eyebrow mb-3">{t('status.soon')}</p>
            <div className="flex flex-wrap gap-2">
              {later.map((x) => <span key={x.id} className="rounded-full border border-filete bg-white px-3 py-1.5 text-sm font-bold text-ardosia">{(x.title as Record<string, string>)[locale] ?? (x.title as Record<string, string>).pt}</span>)}
            </div>
          </div>
        )}
      </section>

      <section className="bg-noite py-14 text-areia">
        <div className="wrap">
          <h2 className="h2 !text-areia">{t('home.afterTitle')}</h2>
          <p className="mt-2 max-w-2xl text-areia/80">{t('home.afterLead')}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {['accelerator', 'studio'].map((k) => (
              <li key={k} className="rounded-2xl border border-areia/20 p-4"><span className="bandeau b-areia mb-2">{t('status.soon')}</span><p className="font-bold">{t(`soon.${k}`)}</p></li>
            ))}
          </ul>
          <Link href="/registo" className="btn-primary mt-8">{t('home.ctaStart')}</Link>
        </div>
      </section>
    </>
  );
}
