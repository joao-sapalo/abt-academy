import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { DiamondBadge } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.admin');
function Stat({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return <div className="card p-5"><p className="text-sm font-bold text-ardosia">{label}</p><p className="mt-1 text-3xl font-extrabold">{value}</p>{sub && <p className="text-xs muted">{sub}</p>}</div>;
}
function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return <ul className="space-y-2">{rows.map(([k, v]) => <li key={k} className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-sm"><span className="truncate">{k}</span><span className="h-3 rounded-full bg-areia"><span className="block h-3 rounded-full bg-malaquite" style={{ width: `${(v / max) * 100}%` }} /></span><span className="text-right font-bold">{v}</span></li>)}</ul>;
}

// Indicadores de impacto (arquitetura v2): inscritos, ativos, certificados, progressão, projetos, orientação
export default async function Page() {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const since = new Date(Date.now() - 30 * 864e5);
  const [users, active, certs, projects, orientations, provinces, placement, quizzes, submissions, tracks] = await Promise.all([
    db.user.count({ where: { role: 'LEARNER', deletedAt: null } }),
    db.user.count({ where: { role: 'LEARNER', lastSeenAt: { gte: since } } }),
    db.certificate.groupBy({ by: ['level'], where: { revokedAt: null }, _count: true }),
    db.finalProject.groupBy({ by: ['orientation', 'status'], _count: true }),
    db.orientation.findMany({ select: { choices: true } }),
    db.user.groupBy({ by: ['province'], where: { role: 'LEARNER' }, _count: true }),
    db.placementAttempt.groupBy({ by: ['passed'], where: { finishedAt: { not: null } }, _count: true }),
    db.quizAttempt.aggregate({ where: { score: { not: null } }, _avg: { score: true }, _count: true }),
    db.challengeSubmission.count(),
    db.track.findMany({ where: { status: 'AVAILABLE' }, include: { modules: { select: { id: true, order: true, title: true } } } }),
  ]);
  const certN = (l: string) => certs.find((c) => c.level === l)?._count ?? 0;
  const orientCount = new Map<string, number>();
  orientations.forEach((o) => (o.choices as string[]).forEach((c) => orientCount.set(c, (orientCount.get(c) ?? 0) + 1)));
  const projByOrient = new Map<string, number>();
  projects.forEach((p) => projByOrient.set(p.orientation, (projByOrient.get(p.orientation) ?? 0) + p._count));
  const modStats = await Promise.all(
    tracks.flatMap((tk) => tk.modules.sort((a, b) => a.order - b.order).map(async (m) => [`${tr(tk.title, locale).slice(0, 12)} · M${m.order}`, await db.quizAttempt.groupBy({ by: ['userId'], where: { moduleId: m.id, score: { gte: 60 } } }).then((r) => r.length)] as [string, number])),
  );
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h2">{t('admin.stats')}</h1><a href="/admin/exportar" className="btn-quiet btn-sm">CSV</a></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Inscritos" value={users} />
        <Stat label="Ativos (30 dias)" value={active} />
        <Stat label="Média dos quizzes" value={`${Math.round(quizzes._avg.score ?? 0)} %`} sub={`${quizzes._count} tentativas`} />
        <Stat label="Desafios submetidos" value={submissions} />
      </div>
      <section><h2 className="h3 mb-4">Certificados</h2>
        <div className="grid gap-4 sm:grid-cols-3">{(['CONCLUSAO', 'COMPETENCIA', 'EXCELENCIA'] as const).map((l) => <div key={l} className="card flex items-center gap-4 p-5"><DiamondBadge level={l} size={52} /><div><p className="text-sm font-bold text-ardosia">{t(`levels.${l}`)}</p><p className="text-3xl font-extrabold">{certN(l)}</p></div></div>)}</div>
      </section>
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="card p-5"><h2 className="h3 mb-4">Módulos validados no quiz (jovens)</h2><Bars rows={modStats} /></section>
        <section className="card p-5"><h2 className="h3 mb-4">Projetos finais por orientação</h2><Bars rows={[...projByOrient].map(([k, v]) => [t(`project.${k}`), v])} />
          <p className="mt-3 text-sm muted">Por avaliar: {projects.filter((p) => p.status === 'SUBMITTED').reduce((a, p) => a + p._count, 0)}</p></section>
        <section className="card p-5"><h2 className="h3 mb-4">Orientação depois do percurso</h2><Bars rows={[...orientCount].map(([k, v]) => [t(`orientation.${k}`), v])} /></section>
        <section className="card p-5"><h2 className="h3 mb-4">Províncias</h2><Bars rows={provinces.map((p) => [p.province ?? '—', p._count] as [string, number]).sort((a, b) => b[1] - a[1]).slice(0, 12)} />
          <p className="mt-3 text-sm muted">Teste de posicionamento: {placement.find((p) => p.passed)?._count ?? 0} aprovados / {placement.reduce((a, p) => a + p._count, 0)}</p></section>
      </div>
    </div>
  );
}
