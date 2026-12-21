import { posterFor } from '@/lib/media';
import { VideoPlayer } from '@/components/client/video';
import { playerLabels } from '@/lib/labels';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getT, getLocale } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { getTrack } from '@/lib/queries';
import { trackProgress, coreSatisfied, RULES } from '@/lib/rules';
import { tr, hours } from '@/lib/content';
import { Subida } from '@/components/subida';
import { Bandeau, TrackIcon, Icon, Progress, DiamondBadge, ButtonLink, RichText } from '@/components/ui';
import { JsonLd, organizationLd, courseLd } from '@/components/json-ld';
import { plain } from '@/lib/og';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const [tk, locale, t] = await Promise.all([getTrack((await params).slug), getLocale(), getT()]);
  if (!tk || tk.status === 'HIDDEN') return { title: t('meta.track') };
  const title = tr(tk.title, locale);
  const description = plain(`${tr(tk.tagline, locale)} ${tr(tk.description, locale)}`);
  const path = `/percursos/${tk.slug}`;
  return { title, description, alternates: { canonical: path }, openGraph: { title: `${title} · ABT Academy`, description, url: path, siteName: 'ABT Academy', type: 'website' }, twitter: { card: 'summary_large_image', title, description } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, locale, u, track] = await Promise.all([getT(), getLocale(), currentUser(), getTrack(slug)]);
  if (!track || track.status === 'HIDDEN') notFound();
  const p = u && track.status === 'AVAILABLE' ? await trackProgress(u.id, track.id) : null;
  const needsCore = u && !track.isCore && track.status === 'AVAILABLE' ? !(await coreSatisfied(u.id)) : false;
  const next = p?.modules.find((m) => !m.done);
  const soon = track.status === 'COMING_SOON';
  const comps = tr<string[]>(track.competencies, locale) || [];

  return (
    <>
      {track.status === 'AVAILABLE' && <JsonLd data={{ '@context': 'https://schema.org', '@graph': [organizationLd(), courseLd({ slug: track.slug, name: tr(track.title, 'pt'), description: plain(`${tr(track.tagline, 'pt')} ${tr(track.description, 'pt')}`), modules: track.modules.length, hours: track.hoursEssential })] }} />}
      <section className="bg-malaquite text-areia">
        <div className="wrap py-10 sm:py-14">
          <Link href="/percursos" className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-areia/80"><Icon name="back" className="h-4 w-4" />{t('nav.tracks')}</Link>
          <div className="flex items-start gap-4">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-areia text-malaquite sm:flex"><TrackIcon name={track.icon} className="h-8 w-8" /></span>
            <div>
              <div className="mb-3 flex gap-2">{track.isCore && <Bandeau tone="areia">{t('track.core')}</Bandeau>}<Bandeau tone={soon ? 'filete' : 'noite'}>{soon ? t('status.soon') : t('status.availableFree')}</Bandeau></div>
              <h1 className="h1 !text-areia">{tr(track.title, locale)}</h1>
              <p className="mt-3 max-w-2xl text-lg text-areia/90">{tr(track.tagline, locale)}</p>
            </div>
          </div>
          {!soon && (
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              {u ? (
                <ButtonLink href={`/percursos/${slug}/modulo/${next?.order ?? 1}`}>{p && p.doneCount > 0 ? t('track.continue') : t('track.start')} <Icon name="arrow" /></ButtonLink>
              ) : (
                <ButtonLink href="/registo">{t('home.ctaStart')} <Icon name="arrow" /></ButtonLink>
              )}
              <p className="text-sm text-areia/80">{t('track.modules', { n: track.modules.length })}{track.hoursEssential && ` · ${t('track.essential')} ${hours(track.hoursEssential, locale)}`}{track.hoursComplete && ` · ${t('track.complete')} ${hours(track.hoursComplete, locale)}`}</p>
            </div>
          )}
        </div>
      </section>

      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_320px]">
        <div>
          {soon ? (
            <p className="card p-6">{t('track.soonText')}</p>
          ) : (
            <>
              {track.trailerUrl && <VideoPlayer className="mb-8 max-w-2xl" src={track.trailerUrl} poster={posterFor(track.trailerUrl)} title={tr(track.title, locale)} labels={playerLabels(t)} />}
              <RichText text={tr(track.description, locale)} className="mb-8 max-w-2xl text-[17px]" />
              {needsCore && <p className="success mb-6">{t('track.coreRule')}{RULES.placementEnabled && <> <Link href="/teste-posicionamento" className="font-bold underline">{t('placement.title')}</Link></>}</p>}
              {p && u && (
                <div className="mb-8">
                  <Subida ariaLabel={t('subida.aria', { done: p.doneCount, total: p.total })} current={next ? track.modules.findIndex((m) => m.id === next.moduleId) : p.project?.status === 'GRADED' ? -1 : track.modules.length}
                    steps={[...track.modules.map((m) => ({ href: `/percursos/${slug}/modulo/${m.order}`, label: tr(m.title, locale), done: !!p.modules.find((x) => x.moduleId === m.id)?.done })), { href: `/percursos/${slug}/projeto`, label: t('subida.final'), done: p.project?.status === 'GRADED', final: true }]} />
                </div>
              )}
              <h2 className="h2 mb-4">{t('track.program')}</h2>
              <ol className="space-y-3">
                {track.modules.map((m) => {
                  const mp = p?.modules.find((x) => x.moduleId === m.id);
                  return (
                    <li key={m.id}>
                      <Link href={u ? `/percursos/${slug}/modulo/${m.order}` : '/registo'} className="card flex items-center gap-4 p-4 transition hover:border-malaquite">
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold ${mp?.done ? 'bg-malaquite text-areia' : 'bg-areia text-noite'}`}>
                          {mp?.done ? <Icon name="check" /> : m.order}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold">{tr(m.title, locale)}</span>
                          <span className="block truncate text-sm muted">{t('track.deliverable')}: {tr(m.deliverable, locale)}</span>
                        </span>
                        <Icon name="arrow" className="h-5 w-5 shrink-0 text-ardosia" />
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link href={u ? `/percursos/${slug}/projeto` : '/registo'} className="card flex items-center gap-4 border-noite p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-noite text-areia"><Icon name="award" /></span>
                    <span className="flex-1"><span className="block font-extrabold">{t('project.title')}</span><span className="block text-sm muted">{t('project.lead')}</span></span>
                  </Link>
                </li>
              </ol>
            </>
          )}
        </div>
        {!soon && (
          <aside className="space-y-4">
            {p && (
              <div className="card p-5">
                <p className="h3 mb-3">{t('dashboard.progress')}</p>
                <Progress value={p.percent} />
                <p className="mt-2 text-sm muted">{t('dashboard.modulesDone', { done: p.doneCount, total: p.total })}</p>
              </div>
            )}
            <div className="card p-5">
              <p className="h3 mb-4">{t('track.certificates')}</p>
              <ul className="space-y-4">
                {(['CONCLUSAO', 'COMPETENCIA', 'EXCELENCIA'] as const).map((l) => (
                  <li key={l} className="flex items-center gap-3"><DiamondBadge level={l} size={44} /><span className="font-bold">{t('levels.certOf', { level: t(`levels.${l}`) })}</span></li>
                ))}
              </ul>
              <p className="mt-4 text-xs muted">{t('cert.disclaimer')}</p>
            </div>
            {comps.length > 0 && (
              <div className="card p-5"><p className="h3 mb-3">{t('cert.competencies')}</p><ul className="list-disc space-y-1 pl-5 text-sm">{comps.map((c) => <li key={c}>{c}</li>)}</ul></div>
            )}
          </aside>
        )}
      </div>
    </>
  );
}
