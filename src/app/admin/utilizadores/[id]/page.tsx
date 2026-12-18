import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';
import { ageOn } from '@/lib/validate';
import { trackProgress } from '@/lib/rules';
import { activity, pendingItems, lastActivityAt } from '@/lib/report';
import { streak } from '@/lib/engagement';

const d = (x: Date | null | undefined) => (x ? x.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');
const ago = (x: Date | null | undefined) => {
  if (!x) return '—';
  const days = Math.floor((Date.now() - x.getTime()) / 864e5);
  return days === 0 ? 'hoje' : days === 1 ? 'ontem' : `há ${days} dias`;
};
const KIND = { video: 'Vídeo a meio', quiz: 'Quiz por acabar', module: 'Módulo por acabar' } as const;

/** Ficha do aluno: progresso módulo a módulo, o que ficou a meio e a última atividade. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN');
  const { id } = await params;
  const u = await db.user.findUnique({
    where: { id },
    include: { certificates: { include: { track: { select: { title: true } } }, orderBy: { issuedAt: 'asc' } }, finalProjects: { include: { track: { select: { title: true } } } } },
  });
  if (!u || u.deletedAt) notFound();

  const [a, pending, last, days] = await Promise.all([activity(u.id), pendingItems(u.id, 10), lastActivityAt(u.id), streak(u.id)]);
  const trackIds = [...new Set(a.modules.map((m) => m.trackId))];
  const tracks = await db.track.findMany({ where: { id: { in: trackIds } }, orderBy: { order: 'asc' }, include: { modules: { where: { published: true }, orderBy: { order: 'asc' }, select: { id: true, order: true, title: true } } } });
  const progress = await Promise.all(tracks.map((t) => trackProgress(u.id, t.id)));

  return (
    <div className="space-y-8">
      <Link href="/admin/utilizadores" className="text-sm font-bold text-ardosia">← Utilizadores</Link>
      <header>
        <h1 className="h2">{u.displayName}</h1>
        <p className="mt-1 text-sm text-ardosia">
          {u.phone ?? u.email} · {ageOn(u.birthDate)} anos{u.province ? ` · ${u.province}` : ''}{u.goal ? ` · objetivo: ${u.goal.toLowerCase()}` : ''} · {u.role} · {u.status}
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-4">
        {[
          ['Inscrição', d(u.createdAt)],
          ['Última visita', ago(u.lastSeenAt)],
          ['Última atividade de estudo', ago(last)],
          ['Dias seguidos', String(days)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-filete bg-white p-4"><p className="text-xs font-bold uppercase tracking-wide text-ardosia">{k}</p><p className="mt-1 text-lg font-bold">{v}</p></div>
        ))}
      </section>

      <section>
        <h2 className="h3 mb-3">Começou e não acabou</h2>
        {pending.length === 0 ? <p className="text-sm text-ardosia">Nada pendente.</p> : (
          <ul className="space-y-1 text-sm">
            {pending.map((p) => (
              <li key={p.href}><span className="bandeau b-areia mr-2">{KIND[p.kind]}</span>{tr(p.trackTitle, 'pt')} · Módulo {p.moduleOrder}: {tr(p.moduleTitle, 'pt')}{p.pct != null ? ` (${p.pct}% visto)` : ''} · {ago(p.at)}</li>
            ))}
          </ul>
        )}
      </section>

      {tracks.length === 0 && <p className="text-sm text-ardosia">Ainda sem atividade em nenhum percurso.</p>}
      {tracks.map((t, i) => {
        const p = progress[i];
        return (
          <section key={t.id}>
            <h2 className="h3 mb-1">{tr(t.title, 'pt')}</h2>
            <p className="mb-3 text-sm text-ardosia">{p.doneCount} de {p.total} módulos realizados ({p.percent}%) · média dos quizzes {p.quizAvg}%{p.project ? ` · projeto final: ${p.project.status}${p.project.total != null ? ` (${p.project.total})` : ''}` : ''}</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead><tr className="border-b border-filete text-left text-ardosia"><th className="py-2">Módulo</th><th>Vídeo visto</th><th>Exercícios</th><th>Quiz (melhor · tentativas)</th><th>Desafio</th><th>Estado</th><th>Última atividade</th></tr></thead>
                <tbody>
                  {t.modules.map((m) => {
                    const mp = p.modules.find((x) => x.moduleId === m.id);
                    const views = a.views.filter((v) => v.sequence.moduleId === m.id);
                    const watched = views.reduce((s, v) => s + v.watchedSec, 0);
                    const total = views.reduce((s, v) => s + v.durationSec, 0);
                    const qs = a.quizzes.filter((q) => q.moduleId === m.id);
                    const open = qs.some((q) => !q.finishedAt);
                    const lastAt = [...views.map((v) => v.updatedAt), ...a.ex.filter((e) => e.exercise.moduleId === m.id).map((e) => e.createdAt), ...qs.map((q) => q.finishedAt ?? q.startedAt), ...a.subs.filter((s) => s.challenge.moduleId === m.id).map((s) => s.createdAt)].sort((x, y) => y.getTime() - x.getTime())[0];
                    const state = mp?.done ? 'Realizado' : lastAt ? 'Em curso' : 'Por começar';
                    return (
                      <tr key={m.id} className="border-b border-filete">
                        <td className="py-2 font-bold">{m.order}. {tr(m.title, 'pt')}</td>
                        <td>{mp && mp.seqDone === mp.seqTotal && mp.seqTotal > 0 ? '✓ ' : ''}{total ? `${Math.round((watched / total) * 100)}%` : '—'}</td>
                        <td>{mp ? `${mp.exDone}/${mp.exTotal}` : '—'}</td>
                        <td>{mp?.quizBest != null ? `${mp.quizBest}%` : '—'} · {qs.length}{open ? ' · em curso' : ''}</td>
                        <td>{mp?.complete ? 'Completo' : mp?.essential ? 'Essencial' : '—'}</td>
                        <td><span className={`bandeau ${mp?.done ? 'b-noite' : lastAt ? 'b-areia' : 'b-filete'}`}>{state}</span></td>
                        <td>{ago(lastAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section>
        <h2 className="h3 mb-3">Certificados</h2>
        {u.certificates.length === 0 ? <p className="text-sm text-ardosia">Nenhum.</p> : (
          <ul className="space-y-1 text-sm">{u.certificates.map((c) => <li key={c.id}>{tr(c.track.title, 'pt')} · {c.level} · {d(c.issuedAt)}{c.revokedAt ? ' · revogado' : ''} · <Link className="underline" href={`/v/${c.code}`}>{c.code}</Link></li>)}</ul>
        )}
      </section>
    </div>
  );
}
