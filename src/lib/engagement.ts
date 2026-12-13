import 'server-only';
import { db } from './db';

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Série de jours consécutifs avec au moins une activité (jusqu'à aujourd'hui ou hier). */
export async function streak(userId: string) {
  const since = new Date(Date.now() - 60 * 864e5);
  const [a, b, c, d] = await Promise.all([
    db.exerciseResult.findMany({ where: { userId, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.quizAttempt.findMany({ where: { userId, finishedAt: { gte: since } }, select: { finishedAt: true } }),
    db.challengeSubmission.findMany({ where: { userId, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.sequenceView.findMany({ where: { userId, updatedAt: { gte: since } }, select: { updatedAt: true } }),
  ]);
  const days = new Set([...a.map((x) => day(x.createdAt)), ...b.map((x) => day(x.finishedAt!)), ...c.map((x) => day(x.createdAt)), ...d.map((x) => day(x.updatedAt))]);
  let n = 0;
  const cur = new Date();
  if (!days.has(day(cur))) cur.setDate(cur.getDate() - 1);
  while (days.has(day(cur))) { n++; cur.setDate(cur.getDate() - 1); }
  return n;
}

/** Nombre de jeunes ayant validé le quiz d'un module ces 7 derniers jours (affiché seulement à partir de 5, pour l'anonymat). */
export async function weeklyValidations(moduleId: string) {
  const rows = await db.quizAttempt.groupBy({ by: ['userId'], where: { moduleId, score: { gte: 60 }, finishedAt: { gte: new Date(Date.now() - 7 * 864e5) } } });
  return rows.length >= 5 ? rows.length : null;
}

export const GOAL_MODULE: Record<string, number> = { ESTUDAR: 3, EMPREGO: 5, NEGOCIO: 7, EXPLORAR: 1 };
