'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getT, getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { draw, gradeOriginal, pct } from '@/lib/quiz';
import { RULES } from '@/lib/rules';
import { setSequenceWatched, recordVideoProgress, gradeExercise, openQuiz, storeQuizAnswer, closeQuiz, submitChallengeWork } from '@/lib/learning';
import type { Prisma } from '@prisma/client';

export async function markSequence(sequenceId: string, completed: boolean) {
  const u = await requireUser();
  await setSequenceWatched(u.id, sequenceId, completed);
  revalidatePath('/percursos', 'layout');
}

/** Progresso do vídeo, enviado pelo leitor (regras em src/lib/learning.ts). */
export async function saveVideoProgress(sequenceId: string, positionSec: number, durationSec: number, watchedMap: string): Promise<{ completed: boolean; watchedSec: number } | null> {
  const u = await requireUser();
  const r = await recordVideoProgress(u.id, sequenceId, positionSec, durationSec, watchedMap);
  if (!r) return null;
  if (r.firstCompletion) revalidatePath('/percursos', 'layout');
  return { completed: r.completed, watchedSec: r.watchedSec };
}

export async function submitExercise(exerciseId: string, answers: unknown[]) {
  const u = await requireUser();
  const r = await gradeExercise(u.id, exerciseId, answers, await getLocale());
  if (!r) throw new Error('Exercício inválido');
  revalidatePath('/percursos', 'layout');
  return r;
}

// ---------- Quiz ----------

export async function startQuiz(moduleId: string) {
  const u = await requireUser();
  const a = await openQuiz(u.id, moduleId);
  if (!a) throw new Error('Quiz indisponível');
  return a.id;
}

/** Guarda cada resposta logo que é dada (a ligação pode cair a meio). */
export async function saveQuizAnswer(attemptId: string, qid: string, answer: unknown) {
  const u = await requireUser();
  await storeQuizAnswer(u.id, attemptId, qid, answer);
}

export async function finishQuiz(attemptId: string, finalAnswers?: Record<string, unknown>) {
  const u = await requireUser();
  const r = await closeQuiz(u.id, attemptId, await getLocale(), finalAnswers);
  if (!r) throw new Error('Tentativa desconhecida');
  // sem revalidatePath: a página dinâmica é recalculada na navegação seguinte e os resultados ficam visíveis
  return r;
}

// ---------- Teste de posicionamento ----------

export async function startPlacement() {
  const u = await requireUser();
  const last = await db.placementAttempt.findFirst({ where: { userId: u.id }, orderBy: { startedAt: 'desc' } });
  if (last && !last.finishedAt) return last.id;
  if (last?.finishedAt && Date.now() - last.finishedAt.getTime() < RULES.placementRetryDays * 864e5) return null;
  const qs = await db.question.findMany({ where: { placement: true, active: true }, select: { id: true, options: true } });
  const drawn = draw(qs.map((q) => ({ id: q.id, n: tr<string[]>(q.options, 'pt').length })), RULES.placementDraw);
  const a = await db.placementAttempt.create({ data: { userId: u.id, questionIds: drawn as unknown as Prisma.InputJsonValue, answers: {} } });
  return a.id;
}
export async function savePlacementAnswer(attemptId: string, qid: string, answer: unknown) {
  const u = await requireUser();
  const a = await db.placementAttempt.findFirst({ where: { id: attemptId, userId: u.id, finishedAt: null } });
  if (!a) return;
  await db.placementAttempt.update({ where: { id: a.id }, data: { answers: { ...((a.answers as object) ?? {}), [qid]: answer } as Prisma.InputJsonValue } });
}
export async function finishPlacement(attemptId: string, finalAnswers?: Record<string, unknown>) {
  const u = await requireUser();
  const locale = await getLocale();
  const a = await db.placementAttempt.findFirstOrThrow({ where: { id: attemptId, userId: u.id } });
  const answers = { ...((a.answers as Record<string, unknown>) ?? {}), ...(finalAnswers ?? {}) };
  const drawn = a.questionIds as unknown as { qid: string }[];
  const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const results = drawn.map(({ qid }) => {
    const q = byId.get(qid)!;
    return { qid, ok: gradeOriginal(q.type, tr<string[]>(q.options, 'pt').length, q.correct as never, answers[qid]), explanation: tr<string>(q.explanation, locale), correct: q.correct };
  });
  const score = pct(results.filter((r) => r.ok).length, results.length);
  const passed = score >= RULES.placementPass;
  if (!a.finishedAt) await db.placementAttempt.update({ where: { id: a.id }, data: { answers: answers as Prisma.InputJsonValue, score, passed, finishedAt: new Date() } });
  return { score, results, pass: passed };
}

// ---------- Desafios ----------

export async function submitChallenge(challengeId: string, level: 'ESSENTIAL' | 'COMPLETE', data: Record<string, string>, checklist: boolean[]) {
  const u = await requireUser();
  const t = await getT();
  const r = await submitChallengeWork(u.id, challengeId, level, data, checklist, await getLocale());
  if (!r.ok) {
    if (r.code === 'incomplete') return { ok: false, error: t('challenge.incomplete', { fields: r.fields.join(', ') }) };
    if (r.code === 'duplicate') return { ok: false, error: t('challenge.duplicate') };
    throw new Error('Desafio desconhecido');
  }
  revalidatePath('/percursos', 'layout');
  revalidatePath('/kit');
  return { ok: true };
}

export async function appeal(targetType: string, targetId: string, message: string) {
  const u = await requireUser();
  if (message.trim().length < 10) return { ok: false };
  if (!(await rateLimit(`appeal:${u.id}`, 10, 86400))) return { ok: false };
  await db.appeal.create({ data: { userId: u.id, targetType, targetId, message: message.slice(0, 2000) } });
  return { ok: true };
}

import { redirect } from 'next/navigation';
export async function startQuizForm(fd: FormData) {
  const moduleId = String(fd.get('moduleId'));
  const id = await startQuiz(moduleId);
  // O regresso é calculado no servidor: um endereço vindo do formulário permitiria redirecionar para outro site
  const mod = await db.module.findUniqueOrThrow({ where: { id: moduleId }, select: { order: true, track: { select: { slug: true } } } });
  redirect(`/percursos/${mod.track.slug}/modulo/${mod.order}?tab=quiz&a=${id}`);
}
export async function startPlacementForm() {
  const id = await startPlacement();
  redirect(id ? `/teste-posicionamento?a=${id}` : '/teste-posicionamento');
}
