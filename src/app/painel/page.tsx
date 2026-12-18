import { RULES } from '@/lib/rules';
import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { trackProgress } from '@/lib/rules';
import { Bandeau, Icon, Progress, DiamondBadge, TrackIcon, ButtonLink } from '@/components/ui';
import { InstallPrompt } from '@/components/client/pwa';
import { redirect } from 'next/navigation';
import { Subida } from '@/components/subida';
import { Personagem } from '@/components/personagem';
import { streak, GOAL_MODULE } from '@/lib/engagement';
import { pendingItems } from '@/lib/report';

export const generateMetadata = pageMetadata('meta.dashboard');
export default async function Page({ searchParams }: { searchParams: Promise<{ bemvindo?: string }> }) {
  const u = await requireUser();
  if (u.role === 'LEARNER' && !u.onboardedAt) redirect('/boas-vindas');
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const tracks = await db.track.findMany({ where: { status: 'AVAILABLE' }, orderBy: { order: 'asc' }, include: { modules: { where: { published: true }, orderBy: { order: 'asc' }, select: { id: true, order: true, title: true, deliverable: true } } } });
  const [progress, pending] = await Promise.all([Promise.all(tracks.map(async (tk) => ({ tk, p: await trackProgress(u.id, tk.id) }))), pendingItems(u.id, 3)]);
  // Percurso em curso: o da última coisa deixada a meio; senão, o primeiro começado e não acabado
  const active = progress.find(({ tk, p }) => tk.id === pending[0]?.trackId && p.doneCount < p.total) ?? progress.find(({ p }) => p.doneCount > 0 && p.doneCount < p.total) ?? progress[0];
  const nextMod = active ? active.tk.modules.find((m) => !active.p.modules.find((x) => x.moduleId === m.id)?.done) : null;
  const goalOrder = GOAL_MODULE[u.goal ?? 'EXPLORAR'] ?? 1;
  const goalMod = active?.tk.modules.find((m) => m.order === goalOrder);
  const [days, kitCount, certs, placement] = await Promise.all([
    streak(u.id),
    db.kitItem.count({ where: { userId: u.id } }),
    db.certificate.findMany({ where: { userId: u.id, revokedAt: null }, include: { track: true }, orderBy: { issuedAt: 'desc' } }),
    db.placementAttempt.findFirst({ where: { userId: u.id, finishedAt: { not: null } }, orderBy: { finishedAt: 'desc' } }),
  ]);

  return (
    <div className="wrap py-8 sm:py-10">
      <p className="eyebrow mb-1">{t('brand.slogan')}</p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h2">{t('dashboard.hello', { name: u.displayName })}</h1>
        <span className={`bandeau ${days > 0 ? 'b-noite' : 'b-filete'}`}>{days > 1 ? t('engage.streak', { n: days }) : days === 1 ? t('engage.streakOne') : t('engage.streakZero')}</span>
      </div>
      {sp.bemvindo && <p className="success mt-4">{t('home.lead')}</p>}

      {active && nextMod && (
        <section className="relative mt-6 overflow-hidden rounded-3xl bg-malaquite text-areia">
          <Personagem quem="formadora" pose="telemovel" className="absolute -bottom-2 right-0 hidden h-56 w-auto sm:block" />
          <div className="p-6 sm:p-8 sm:pr-56">
            <Bandeau tone="areia">{t('dashboard.continue')}</Bandeau>
            <p className="mt-4 text-sm font-bold uppercase tracking-[0.12em] text-areia/80">{tr(active.tk.title, locale)} · {t('module.module', { n: nextMod.order })}</p>
            <h2 className="h2 mt-1 !text-areia">{tr(nextMod.title, locale)}</h2>
            <div className="mt-5 max-w-md"><div className="h-2.5 overflow-hidden rounded-full bg-malaquite-900/40"><div className="h-full rounded-full bg-areia" style={{ width: `${active.p.percent}%` }} /></div></div>
            <p className="mt-2 text-sm text-areia/80">{t('dashboard.modulesDone', { done: active.p.doneCount, total: active.p.total })}</p>
            <ButtonLink href={`/percursos/${active.tk.slug}/modulo/${nextMod.order}`} className="mt-6">{t('track.continue')} <Icon name="arrow" /></ButtonLink>
          </div>
        </section>
      )}
      {pending.length > 0 && (
        <section className="mt-6 card p-5 sm:p-6" aria-labelledby="pendentes">
          <h2 id="pendentes" className="h3">{t('pending.title')}</h2>
          <ul className="mt-3 divide-y divide-filete">
            {pending.map((p) => (
              <li key={p.href} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-ardosia">{tr(p.trackTitle, locale)} · {t('module.module', { n: p.moduleOrder })}</p>
                  <p className="font-bold">{p.kind === 'video' ? t('pending.video', { pct: p.pct ?? 0 }) : p.kind === 'quiz' ? t('pending.quiz') : t('pending.module')}: {tr(p.moduleTitle, locale)}</p>
                  {p.kind === 'video' && <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-filete"><div className="h-full rounded-full bg-malaquite" style={{ width: `${p.pct ?? 0}%` }} /></div>}
                </div>
                <ButtonLink href={p.href} className="btn-sm">{t('pending.go')} <Icon name="arrow" /></ButtonLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      {active && !nextMod && (
        <section className="mt-6 card p-6"><p className="h3">{tr(active.tk.title, locale)}</p><p className="mt-1 muted">{t('project.lead')}</p><ButtonLink href={`/percursos/${active.tk.slug}/projeto`} className="mt-4">{t('track.finalProject')}</ButtonLink></section>
      )}

      {active && (
        <section className="mt-8">
          <h2 className="h3 mb-3">{t('subida.title')}</h2>
          <Subida
            ariaLabel={t('subida.aria', { done: active.p.doneCount, total: active.p.total })}
            current={nextMod ? active.tk.modules.indexOf(nextMod) : active.p.project?.status === 'GRADED' ? -1 : active.tk.modules.length}
            steps={[
              ...active.tk.modules.map((m) => ({ href: `/percursos/${active.tk.slug}/modulo/${m.order}`, label: `${t('module.module', { n: m.order })}: ${tr(m.title, locale)}`, done: !!active.p.modules.find((x) => x.moduleId === m.id)?.done })),
              { href: `/percursos/${active.tk.slug}/projeto`, label: t('subida.final'), done: active.p.project?.status === 'GRADED', final: true },
            ]}
          />
          {goalMod && !active.p.modules.find((x) => x.moduleId === goalMod.id)?.done && (
            <Link href={`/percursos/${active.tk.slug}/modulo/${goalMod.order}`} className="mt-3 flex items-center gap-3 rounded-2xl bg-areia p-4">
              <span className="bandeau b-malaquite shrink-0">{t('engage.forGoal')}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{t('module.module', { n: goalMod.order })} · {tr(goalMod.title, locale)}</span>
              <Icon name="arrow" className="h-5 w-5 shrink-0" />
            </Link>
          )}
        </section>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link href="/kit" className="card p-5 transition hover:border-malaquite">
          <Icon name="kit" className="h-7 w-7 text-malaquite" />
          <p className="h3 mt-3">{t('dashboard.kit')}</p>
          <p className="mt-1 text-3xl font-extrabold">{kitCount}<span className="text-base font-bold text-ardosia">/9</span></p>
        </Link>
        <Link href="/certificados" className="card p-5 transition hover:border-malaquite">
          <div className="flex gap-1">{certs.length ? certs.slice(0, 3).map((c) => <DiamondBadge key={c.id} level={c.level} size={36} />) : <Icon name="award" className="h-7 w-7 text-malaquite" />}</div>
          <p className="h3 mt-3">{t('dashboard.certificates')}</p>
          <p className="mt-1 text-sm muted">{certs.length ? certs.map((c) => t(`levels.${c.level}`)).join(' · ') : t('cert.none')}</p>
        </Link>
        {RULES.placementEnabled && (
        <div className="card p-5">
          <Icon name="chart" className="h-7 w-7 text-malaquite" />
          <p className="h3 mt-3">{t('placement.title')}</p>
          {placement ? (
            <p className="mt-1 text-sm">{placement.passed ? t('placement.passed') : `${placement.score} %`}</p>
          ) : (
            <><p className="mt-1 text-sm muted">{t('dashboard.placement')}</p><Link href="/teste-posicionamento" className="mt-3 inline-block text-sm font-bold text-malaquite underline">{t('dashboard.placementCta')}</Link></>
          )}
        </div>
        )}
      </div>

      <h2 className="h3 mb-3 mt-10">{t('dashboard.progress')}</h2>
      <div className="space-y-3">
        {progress.map(({ tk, p }) => (
          <Link key={tk.id} href={`/percursos/${tk.slug}`} className="card flex items-center gap-4 p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-malaquite-50 text-malaquite"><TrackIcon name={tk.icon} className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold">{tr(tk.title, locale)}</p>
              <div className="mt-2"><Progress value={p.percent} /></div>
            </div>
            <span className="text-sm font-bold">{p.percent} %</span>
          </Link>
        ))}
      </div>

      <h2 className="h3 mb-3 mt-10">{t('dashboard.soon')}</h2>
      <div className="flex flex-wrap gap-2">
        {['assistant', 'portfolio', 'mentors', 'accelerator', 'studio', 'desafios'].map((k) => (
          <Link key={k} href={`/brevemente/${k}`} className="rounded-full border border-filete bg-white px-3 py-1.5 text-sm font-bold text-ardosia">{t(`soon.${k}`)}</Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <InstallPrompt label={t('downloads.install')} />
        <Link href="/offline-videos" className="btn-quiet"><Icon name="wifi" className="h-4 w-4" />{t('downloads.title')}</Link>
      </div>
    </div>
  );
}
