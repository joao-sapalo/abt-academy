import Link from 'next/link';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { reviewSample, resolveAppeal } from '@/app/actions/trainer';
import { PageTitle, Bandeau } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.trainer');
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireRole('TRAINER', 'ADMIN');
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const tab = sp.tab ?? 'projetos';
  const [projects, samples, appeals] = await Promise.all([
    db.finalProject.findMany({ where: { status: 'SUBMITTED' }, orderBy: { submittedAt: 'asc' }, include: { user: { select: { displayName: true } }, track: true } }),
    db.challengeSubmission.findMany({ where: { OR: [{ sampled: true }, { flagged: { not: null } }], reviewedAt: null }, orderBy: { createdAt: 'asc' }, take: 50, include: { challenge: { include: { module: true } }, user: { select: { displayName: true } } } }),
    db.appeal.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: 'asc' }, include: { user: { select: { displayName: true } } } }),
  ]);
  const tabs = [['projetos', t('trainer.queue'), projects.length], ['amostras', t('trainer.samples'), samples.length], ['contestacoes', t('trainer.appeals'), appeals.length]] as const;
  return (
    <div className="wrap py-8">
      <PageTitle title={t('trainer.title')} />
      <nav className="mb-6 flex gap-2 overflow-x-auto">
        {tabs.map(([k, l, n]) => <Link key={k} href={`/formador?tab=${k}`} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${tab === k ? 'bg-noite text-areia' : 'border border-filete bg-white'}`}>{l} · {n}</Link>)}
      </nav>
      {tab === 'projetos' && (
        <ul className="space-y-3">
          {!projects.length && <p className="muted">{t('trainer.empty')}</p>}
          {projects.map((p) => (
            <li key={p.id}><Link href={`/formador/projeto/${p.id}`} className="card flex items-center justify-between gap-3 p-4">
              <span><span className="block font-extrabold">{p.user.displayName}</span><span className="text-sm muted">{tr(p.track.title, locale)} · {t(`project.${p.orientation}`)} · {p.submittedAt?.toLocaleDateString('pt-PT')}</span></span>
              <span className="btn-primary btn-sm">{t('trainer.grade')}</span>
            </Link></li>
          ))}
        </ul>
      )}
      {tab === 'amostras' && (
        <ul className="space-y-4">
          {!samples.length && <p className="muted">{t('trainer.empty')}</p>}
          {samples.map((s) => (
            <li key={s.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2"><Bandeau tone="malaquite">{t('module.module', { n: s.challenge.module.order })}</Bandeau>{s.flagged && <Bandeau tone="laranja">{s.flagged}</Bandeau>}<span className="text-sm muted">{s.user.displayName} · {s.level}</span></div>
              <p className="mt-2 font-extrabold">{tr(s.challenge.title, locale)}</p>
              <dl className="mt-3 space-y-2 text-sm">{Object.entries(s.data as Record<string, string>).map(([k, v]) => <div key={k}><dt className="font-bold text-ardosia">{k}</dt><dd className="whitespace-pre-line">{v}</dd></div>)}</dl>
              <form action={reviewSample} className="mt-4 space-y-2"><input type="hidden" name="id" value={s.id} /><textarea name="note" className="field min-h-[80px]" placeholder={t('trainer.reviewNote')} /><button className="btn-secondary btn-sm">{t('trainer.markReviewed')}</button></form>
            </li>
          ))}
        </ul>
      )}
      {tab === 'contestacoes' && (
        <ul className="space-y-4">
          {!appeals.length && <p className="muted">{t('trainer.empty')}</p>}
          {appeals.map((a) => (
            <li key={a.id} className="card p-5">
              <p className="text-sm muted">{a.user.displayName} · {a.targetType} · {a.createdAt.toLocaleDateString('pt-PT')}</p>
              <p className="mt-2">{a.message}</p>
              <form action={resolveAppeal} className="mt-3 space-y-2"><input type="hidden" name="id" value={a.id} /><textarea name="response" className="field" required /><button className="btn-secondary btn-sm">{t('common.save')}</button></form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
