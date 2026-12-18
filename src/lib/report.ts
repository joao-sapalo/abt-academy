import 'server-only';
import { db } from './db';
import { trackProgress } from './rules';

/** Algo que o jovem começou e não acabou, com o endereço para continuar. */
export type Pending = {
  kind: 'video' | 'quiz' | 'module';
  trackId: string;
  trackSlug: string;
  trackTitle: unknown;
  moduleOrder: number;
  moduleTitle: unknown;
  /** Vídeo: percentagem realmente vista */
  pct?: number;
  href: string;
  at: Date;
};

const maxDate = (...d: (Date | null | undefined)[]) => d.reduce<Date | null>((a, b) => (b && (!a || b > a) ? b : a), null);

/**
 * Atividade de um jovem, módulo a módulo: o que viu, fez e deixou a meio.
 * Base da ficha do aluno (administração), do aviso no painel e dos lembretes.
 */
export async function activity(userId: string) {
  const [views, ex, quizzes, subs] = await Promise.all([
    db.sequenceView.findMany({ where: { userId }, include: { sequence: { select: { moduleId: true, order: true, title: true } } } }),
    db.exerciseResult.findMany({ where: { userId }, select: { createdAt: true, score: true, exercise: { select: { moduleId: true } } } }),
    db.quizAttempt.findMany({ where: { userId }, select: { id: true, moduleId: true, score: true, startedAt: true, finishedAt: true }, orderBy: { startedAt: 'desc' } }),
    db.challengeSubmission.findMany({ where: { userId }, select: { createdAt: true, level: true, complete: true, challenge: { select: { moduleId: true } } } }),
  ]);
  const moduleIds = new Set<string>([
    ...views.map((v) => v.sequence.moduleId),
    ...ex.map((e) => e.exercise.moduleId),
    ...quizzes.map((q) => q.moduleId),
    ...subs.map((s) => s.challenge.moduleId),
  ]);
  const modules = await db.module.findMany({
    where: { id: { in: [...moduleIds] } },
    select: { id: true, order: true, title: true, trackId: true, track: { select: { slug: true, title: true, order: true } } },
  });
  return { views, ex, quizzes, subs, modules };
}

/** Coisas começadas e por acabar, das mais recentes para as mais antigas (no máximo uma por módulo). */
export async function pendingItems(userId: string, limit = 3): Promise<Pending[]> {
  const a = await activity(userId);
  const done = new Map<string, Set<number>>(); // trackId → módulos realizados
  for (const trackId of new Set(a.modules.map((m) => m.trackId))) {
    const p = await trackProgress(userId, trackId);
    done.set(trackId, new Set(p.modules.filter((m) => m.done).map((m) => m.order)));
  }
  const out: Pending[] = [];
  for (const m of a.modules) {
    if (done.get(m.trackId)?.has(m.order)) continue;
    const base = `/percursos/${m.track.slug}/modulo/${m.order}`;
    const common = { trackId: m.trackId, trackSlug: m.track.slug, trackTitle: m.track.title, moduleOrder: m.order, moduleTitle: m.title };
    const quiz = a.quizzes.find((q) => q.moduleId === m.id && !q.finishedAt);
    const video = a.views
      .filter((v) => v.sequence.moduleId === m.id && !v.completed && v.watchedSec > 0 && v.durationSec > 0)
      .sort((x, y) => y.updatedAt.getTime() - x.updatedAt.getTime())[0];
    if (quiz) out.push({ ...common, kind: 'quiz', href: `${base}?tab=quiz&a=${quiz.id}`, at: quiz.startedAt });
    else if (video) out.push({ ...common, kind: 'video', pct: Math.round((video.watchedSec / video.durationSec) * 100), href: `${base}?tab=video&s=${video.sequenceId}`, at: video.updatedAt });
    else {
      const last = maxDate(
        ...a.views.filter((v) => v.sequence.moduleId === m.id).map((v) => v.updatedAt),
        ...a.ex.filter((e) => e.exercise.moduleId === m.id).map((e) => e.createdAt),
        ...a.quizzes.filter((q) => q.moduleId === m.id).map((q) => q.finishedAt ?? q.startedAt),
        ...a.subs.filter((s) => s.challenge.moduleId === m.id).map((s) => s.createdAt),
      );
      if (last) out.push({ ...common, kind: 'module', href: base, at: last });
    }
  }
  return out.sort((x, y) => y.at.getTime() - x.at.getTime()).slice(0, limit);
}

/** Data da última atividade de estudo (vídeo, exercício, quiz, desafio ou projeto). */
export async function lastActivityAt(userId: string) {
  const [v, e, q, s, p] = await Promise.all([
    db.sequenceView.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
    db.exerciseResult.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
    db.quizAttempt.findFirst({ where: { userId }, orderBy: { startedAt: 'desc' }, select: { startedAt: true, finishedAt: true } }),
    db.challengeSubmission.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
    db.finalProject.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
  ]);
  return maxDate(v?.updatedAt, e?.createdAt, q?.finishedAt ?? q?.startedAt, s?.createdAt, p?.updatedAt);
}
