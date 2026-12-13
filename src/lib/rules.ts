import 'server-only';
import { db } from './db';
import { certCode } from './crypto';
import type { CertLevel } from '@prisma/client';
import { RULES, moduleDone, summarize, type ModuleProgress } from './rules-core';

export { RULES, type ModuleProgress };

export async function trackProgress(userId: string, trackId: string) {
  const modules = await db.module.findMany({
    where: { trackId, published: true },
    orderBy: { order: 'asc' },
    include: { sequences: { select: { id: true } }, exercises: { select: { id: true } }, challenge: { select: { id: true } } },
  });
  const seqIds = modules.flatMap((m) => m.sequences.map((s) => s.id));
  const exIds = modules.flatMap((m) => m.exercises.map((e) => e.id));
  const chIds = modules.flatMap((m) => (m.challenge ? [m.challenge.id] : []));
  // Abertura progressiva: enquanto houver módulos por publicar, não há Conclusão, projeto final nem certificados.
  const allOpen = (await db.module.count({ where: { trackId } })) === modules.length;
  const [views, exRes, quizzes, subs, project] = await Promise.all([
    db.sequenceView.findMany({ where: { userId, sequenceId: { in: seqIds }, completed: true }, select: { sequenceId: true } }),
    db.exerciseResult.findMany({ where: { userId, exerciseId: { in: exIds } }, select: { exerciseId: true } }),
    db.quizAttempt.groupBy({ by: ['moduleId'], where: { userId, score: { not: null } }, _max: { score: true } }),
    db.challengeSubmission.findMany({ where: { userId, challengeId: { in: chIds }, complete: true }, select: { challengeId: true, level: true } }),
    db.finalProject.findUnique({ where: { userId_trackId: { userId, trackId } } }),
  ]);
  const viewSet = new Set(views.map((v) => v.sequenceId));
  const exSet = new Set(exRes.map((e) => e.exerciseId));
  const quizMap = new Map(quizzes.map((q) => [q.moduleId, q._max.score]));

  const mods: ModuleProgress[] = modules.map((m) => {
    const ess = !!m.challenge && subs.some((s) => s.challengeId === m.challenge!.id);
    const comp = !!m.challenge && subs.some((s) => s.challengeId === m.challenge!.id && s.level === 'COMPLETE');
    const exDone = m.exercises.filter((e) => exSet.has(e.id)).length;
    const quizBest = quizMap.get(m.id) ?? null;
    return {
      moduleId: m.id,
      order: m.order,
      seqTotal: m.sequences.length,
      seqDone: m.sequences.filter((s) => viewSet.has(s.id)).length,
      exTotal: m.exercises.length,
      exDone,
      quizBest,
      essential: ess,
      complete: comp,
      done: moduleDone({ exTotal: m.exercises.length, exDone, quizBest, hasChallenge: !!m.challenge, essential: ess }),
    };
  });
  return summarize(mods, allOpen, project);
}

/** Dispensa do tronco comum: certificado de Competência do tronco comum ou teste de posicionamento aprovado. */
export async function coreSatisfied(userId: string) {
  if (RULES.placementEnabled) {
    const placement = await db.placementAttempt.findFirst({ where: { userId, passed: true } });
    if (placement) return true;
  }
  const core = await db.track.findFirst({ where: { isCore: true } });
  if (!core) return true;
  const cert = await db.certificate.findFirst({
    where: { userId, trackId: core.id, level: { in: ['COMPETENCIA', 'EXCELENCIA'] }, revokedAt: null },
  });
  return !!cert;
}

export async function issue(userId: string, trackId: string, level: CertLevel) {
  const exists = await db.certificate.findUnique({ where: { userId_trackId_level: { userId, trackId, level } } });
  if (exists) return exists;
  const [user, track] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: userId } }),
    db.track.findUniqueOrThrow({ where: { id: trackId } }),
  ]);
  return db.certificate.create({
    data: {
      code: certCode(),
      userId,
      trackId,
      level,
      holderName: user.displayName,
      competencies: track.competencies ?? {},
      signerName: process.env.CERT_SIGNER_NAME || 'Diretora-Geral',
      signerTitle: process.env.CERT_SIGNER_TITLE || 'ABT Foundation',
    },
  });
}

/** Chamado depois de cada evento de progresso: emite automaticamente Conclusão e Competência. */
export async function evaluateCertificates(userId: string, trackId: string) {
  const p = await trackProgress(userId, trackId);
  const track = await db.track.findUniqueOrThrow({ where: { id: trackId } });
  const issued: CertLevel[] = [];
  if (p.conclusao) {
    await issue(userId, trackId, 'CONCLUSAO');
    issued.push('CONCLUSAO');
  }
  if (p.competencia && (track.isCore || (await coreSatisfied(userId)))) {
    await issue(userId, trackId, 'COMPETENCIA');
    issued.push('COMPETENCIA');
  }
  return issued;
}
