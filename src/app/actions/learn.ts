'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getT, getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { draw, gradeOriginal, pct } from '@/lib/quiz';
import { RULES, evaluateCertificates } from '@/lib/rules';
import { sha256 } from '@/lib/crypto';
import { mergeWatch, isWatched, MAX_DURATION } from '@/lib/watch';
import type { Prisma } from '@prisma/client';

type QJson = { type: 'SINGLE' | 'MULTI' | 'ORDER'; prompt: unknown; options: unknown; correct: number | number[] | null; explanation: unknown };

export async function markSequence(sequenceId: string, completed: boolean) {
  const u = await requireUser();
  await db.sequenceView.upsert({
    where: { userId_sequenceId: { userId: u.id, sequenceId } },
    create: { userId: u.id, sequenceId, completed },
    update: { completed },
  });
  revalidatePath('/percursos', 'layout');
}

/**
 * Progresso do vídeo, enviado pelo leitor a cada 15 s, na pausa e no fim.
 * O servidor junta os segundos vistos (sem contar saltos) e marca o vídeo como visto com 90%.
 */
export async function saveVideoProgress(sequenceId: string, positionSec: number, durationSec: number, watchedMap: string): Promise<{ completed: boolean; watchedSec: number } | null> {
  const u = await requireUser();
  if (typeof sequenceId !== 'string' || typeof watchedMap !== 'string' || watchedMap.length > 4000) return null;
  if (!(await rateLimit(`vprog:${u.id}`, 40, 60))) return null;
  const seq = await db.sequence.findUnique({ where: { id: sequenceId }, select: { durationSec: true, module: { select: { trackId: true } } } });
  if (!seq) return null;
  // A duração conhecida no servidor (importação) manda; a do aparelho só serve se não houver outra
  const reported = Number.isFinite(durationSec) ? Math.round(durationSec) : 0;
  const dur = seq.durationSec > 0 ? seq.durationSec : Math.min(Math.max(reported, 0), MAX_DURATION);
  if (!dur) return null;
  const pos = Number.isFinite(positionSec) ? Math.min(Math.max(Math.floor(positionSec), 0), dur) : 0;
  const prev = await db.sequenceView.findUnique({ where: { userId_sequenceId: { userId: u.id, sequenceId } } });
  const elapsed = prev ? (Date.now() - prev.updatedAt.getTime()) / 1000 : 0;
  const m = mergeWatch(prev?.watchedMap, watchedMap, dur, elapsed);
  const completed = (prev?.completed ?? false) || isWatched(m.watched, dur);
  await db.sequenceView.upsert({
    where: { userId_sequenceId: { userId: u.id, sequenceId } },
    create: { userId: u.id, sequenceId, positionSec: pos, durationSec: dur, watchedMap: m.map, watchedSec: m.watched, completed },
    update: { positionSec: pos, durationSec: dur, watchedMap: m.map, watchedSec: m.watched, completed },
  });
  if (completed && !prev?.completed) {
    await evaluateCertificates(u.id, seq.module.trackId);
    revalidatePath('/percursos', 'layout');
  }
  return { completed, watchedSec: m.watched };
}

export async function submitExercise(exerciseId: string, answers: unknown[]) {
  const u = await requireUser();
  const locale = await getLocale();
  const ex = await db.exercise.findUniqueOrThrow({ where: { id: exerciseId }, include: { module: true } });
  const qs = ex.questions as unknown as QJson[];
  const results = qs.map((q, i) => {
    const n = tr<string[]>(q.options, 'pt').length;
    return { ok: gradeOriginal(q.type, n, q.correct, answers[i]), explanation: tr<string>(q.explanation, locale), correct: q.correct };
  });
  const score = pct(results.filter((r) => r.ok).length, results.length);
  await db.exerciseResult.create({ data: { userId: u.id, exerciseId, score, answers: answers as Prisma.InputJsonValue } });
  await evaluateCertificates(u.id, ex.module.trackId);
  revalidatePath('/percursos', 'layout');
  return { score, results };
}

// ---------- Quiz ----------

export async function startQuiz(moduleId: string) {
  const u = await requireUser();
  const open = await db.quizAttempt.findFirst({ where: { userId: u.id, moduleId, finishedAt: null }, orderBy: { startedAt: 'desc' } });
  if (open) return open.id;
  const qs = await db.question.findMany({ where: { moduleId, active: true }, select: { id: true, options: true } });
  const drawn = draw(qs.map((q) => ({ id: q.id, n: tr<string[]>(q.options, 'pt').length })), RULES.quizDraw);
  const a = await db.quizAttempt.create({ data: { userId: u.id, moduleId, questionIds: drawn as unknown as Prisma.InputJsonValue, answers: {} } });
  return a.id;
}

/** Guarda cada resposta logo que é dada (a ligação pode cair a meio). */
export async function saveQuizAnswer(attemptId: string, qid: string, answer: unknown) {
  const u = await requireUser();
  const a = await db.quizAttempt.findFirst({ where: { id: attemptId, userId: u.id, finishedAt: null } });
  if (!a) return;
  const answers = { ...((a.answers as Record<string, unknown>) ?? {}), [qid]: answer };
  await db.quizAttempt.update({ where: { id: a.id }, data: { answers: answers as Prisma.InputJsonValue } });
}

export async function finishQuiz(attemptId: string, finalAnswers?: Record<string, unknown>) {
  const u = await requireUser();
  const locale = await getLocale();
  const a = await db.quizAttempt.findFirstOrThrow({ where: { id: attemptId, userId: u.id } });
  const answers = { ...((a.answers as Record<string, unknown>) ?? {}), ...(finalAnswers ?? {}) };
  const drawn = a.questionIds as unknown as { qid: string }[];
  const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const results = drawn.map(({ qid }) => {
    const q = byId.get(qid)!;
    const n = tr<string[]>(q.options, 'pt').length;
    return { qid, ok: gradeOriginal(q.type, n, q.correct as never, answers[qid]), explanation: tr<string>(q.explanation, locale), correct: q.correct };
  });
  const score = pct(results.filter((r) => r.ok).length, results.length);
  if (!a.finishedAt) await db.quizAttempt.update({ where: { id: a.id }, data: { answers: answers as Prisma.InputJsonValue, score, finishedAt: new Date() } });
  const mod = await db.module.findUniqueOrThrow({ where: { id: a.moduleId } });
  await evaluateCertificates(u.id, mod.trackId);
  // sem revalidatePath: a página dinâmica é recalculada na navegação seguinte e os resultados ficam visíveis
  return { score, results, pass: score >= RULES.quizPass };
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

type Field = { key: string; label: unknown; type: string; minLength?: number };

export async function submitChallenge(challengeId: string, level: 'ESSENTIAL' | 'COMPLETE', data: Record<string, string>, checklist: boolean[]) {
  const u = await requireUser();
  const t = await getT();
  const locale = await getLocale();
  const ch = await db.challenge.findUniqueOrThrow({ where: { id: challengeId }, include: { module: true } });
  const ess = (ch.essential as { fields: Field[] }).fields;
  const comp = (ch.complete as { fields: Field[] }).fields;
  const fields = level === 'COMPLETE' ? [...ess, ...comp] : ess;
  const clean: Record<string, string> = {};
  const missing: string[] = [];
  for (const f of fields) {
    const v = String(data[f.key] ?? '').trim().slice(0, 8000);
    clean[f.key] = v;
    if (v.length < (f.minLength ?? 1)) missing.push(tr<string>(f.label, locale));
  }
  // Nível 1 — verificação técnica (completude)
  if (missing.length) return { ok: false, error: t('challenge.incomplete', { fields: missing.join(', ') }) };
  const contentHash = sha256(Object.values(clean).join('\n').toLowerCase().replace(/\s+/g, ' '));
  const dup = await db.challengeSubmission.findFirst({ where: { contentHash, challengeId, userId: { not: u.id } } });
  if (dup) return { ok: false, error: t('challenge.duplicate') };

  const sub = await db.challengeSubmission.create({
    data: {
      userId: u.id,
      challengeId,
      level,
      data: clean,
      checklist: checklist as Prisma.InputJsonValue,
      complete: true,
      contentHash,
      // Nível 4 — amostra aleatória para controlo humano
      sampled: Math.random() < RULES.sampleRate,
    },
  });

  // Peça do Starter Kit (editável depois pelo jovem)
  const body = fields.map((f) => `### ${tr<string>(f.label, locale)}\n\n${clean[f.key]}`).join('\n\n');
  const existing = await db.kitItem.findUnique({ where: { userId_type: { userId: u.id, type: ch.kitType } } });
  if (!existing || level === 'COMPLETE' || existing.sourceId == null) {
    await db.kitItem.upsert({
      where: { userId_type: { userId: u.id, type: ch.kitType } },
      create: { userId: u.id, type: ch.kitType, title: tr<string>(ch.kitTitle, locale), content: body, moduleOrder: ch.module.order, sourceId: sub.id },
      update: { content: body, sourceId: sub.id },
    });
  }
  await evaluateCertificates(u.id, ch.module.trackId);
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
