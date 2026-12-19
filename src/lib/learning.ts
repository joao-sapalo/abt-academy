import 'server-only';
import type { Prisma } from '@prisma/client';
import { db } from './db';
import { tr } from './content';
import { draw, gradeOriginal, pct } from './quiz';
import { RULES, evaluateCertificates } from './rules';
import { sha256 } from './crypto';
import { rateLimit } from './ratelimit';
import { mergeWatch, isWatched, MAX_DURATION } from './watch';

// Regras do estudo (vídeos, exercícios, quiz, desafios), sem cookies nem redirecionamentos.
// Usadas pelas ações do site (src/app/actions/learn.ts) e pela API da aplicação (src/app/api/v1).
// As respostas usam sempre os índices ORIGINAIS das opções (a ordem guardada na base).

type QJson = { type: 'SINGLE' | 'MULTI' | 'ORDER'; prompt: unknown; options: unknown; correct: number | number[] | null; explanation: unknown };
type Locale = string;

/** Resposta plausível: índice ou lista curta de índices inteiros. Evita guardar lixo grande na base. */
export function validAnswer(a: unknown): boolean {
  if (a == null) return true;
  const ok = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 50;
  return ok(a) || (Array.isArray(a) && a.length <= 20 && a.every(ok));
}

export async function setSequenceWatched(userId: string, sequenceId: string, completed: boolean) {
  const seq = await db.sequence.findUnique({ where: { id: sequenceId }, select: { module: { select: { trackId: true } } } });
  if (!seq) return null;
  await db.sequenceView.upsert({
    where: { userId_sequenceId: { userId, sequenceId } },
    create: { userId, sequenceId, completed },
    update: { completed },
  });
  if (completed) await evaluateCertificates(userId, seq.module.trackId);
  return { completed };
}

/**
 * Progresso do vídeo, enviado pelo leitor a cada 15 s, na pausa e no fim.
 * O servidor junta os segundos vistos (sem contar saltos) e marca o vídeo como visto com 90%.
 * firstCompletion: o vídeo acabou de ficar visto neste pedido.
 */
export async function recordVideoProgress(userId: string, sequenceId: string, positionSec: number, durationSec: number, watchedMap: string) {
  if (typeof sequenceId !== 'string' || typeof watchedMap !== 'string' || watchedMap.length > 4000) return null;
  if (!(await rateLimit(`vprog:${userId}`, 40, 60))) return null;
  const seq = await db.sequence.findUnique({ where: { id: sequenceId }, select: { durationSec: true, module: { select: { trackId: true } } } });
  if (!seq) return null;
  // A duração conhecida no servidor (importação) manda; a do aparelho só serve se não houver outra
  const reported = Number.isFinite(durationSec) ? Math.round(durationSec) : 0;
  const dur = seq.durationSec > 0 ? seq.durationSec : Math.min(Math.max(reported, 0), MAX_DURATION);
  if (!dur) return null;
  const pos = Number.isFinite(positionSec) ? Math.min(Math.max(Math.floor(positionSec), 0), dur) : 0;
  const prev = await db.sequenceView.findUnique({ where: { userId_sequenceId: { userId, sequenceId } } });
  const elapsed = prev ? (Date.now() - prev.updatedAt.getTime()) / 1000 : 0;
  const m = mergeWatch(prev?.watchedMap, watchedMap, dur, elapsed);
  const completed = (prev?.completed ?? false) || isWatched(m.watched, dur);
  await db.sequenceView.upsert({
    where: { userId_sequenceId: { userId, sequenceId } },
    create: { userId, sequenceId, positionSec: pos, durationSec: dur, watchedMap: m.map, watchedSec: m.watched, completed },
    update: { positionSec: pos, durationSec: dur, watchedMap: m.map, watchedSec: m.watched, completed },
  });
  const firstCompletion = completed && !prev?.completed;
  if (firstCompletion) await evaluateCertificates(userId, seq.module.trackId);
  return { completed, watchedSec: m.watched, durationSec: dur, firstCompletion };
}

export async function gradeExercise(userId: string, exerciseId: string, answers: unknown[], locale: Locale) {
  if (!Array.isArray(answers) || answers.length > 50 || !answers.every(validAnswer)) return null;
  const ex = await db.exercise.findUnique({ where: { id: exerciseId }, include: { module: true } });
  if (!ex) return null;
  const qs = ex.questions as unknown as QJson[];
  const results = qs.map((q, i) => {
    const n = tr<string[]>(q.options, 'pt').length;
    return { ok: gradeOriginal(q.type, n, q.correct, answers[i]), explanation: tr<string>(q.explanation, locale), correct: q.correct };
  });
  const score = pct(results.filter((r) => r.ok).length, results.length);
  await db.exerciseResult.create({ data: { userId, exerciseId, score, answers: answers.slice(0, qs.length) as Prisma.InputJsonValue } });
  await evaluateCertificates(userId, ex.module.trackId);
  return { score, results };
}

// ---------- Quiz ----------

/** Tentativa em curso do módulo, ou uma nova com perguntas sorteadas. null se o módulo não existir ou não tiver perguntas. */
export async function openQuiz(userId: string, moduleId: string) {
  const mod = await db.module.findUnique({ where: { id: moduleId }, select: { id: true, published: true } });
  if (!mod?.published) return null;
  const open = await db.quizAttempt.findFirst({ where: { userId, moduleId, finishedAt: null }, orderBy: { startedAt: 'desc' } });
  if (open) return open;
  const qs = await db.question.findMany({ where: { moduleId, active: true }, select: { id: true, options: true } });
  if (!qs.length) return null;
  const drawn = draw(qs.map((q) => ({ id: q.id, n: tr<string[]>(q.options, 'pt').length })), RULES.quizDraw);
  return db.quizAttempt.create({ data: { userId, moduleId, questionIds: drawn as unknown as Prisma.InputJsonValue, answers: {} } });
}

const drawnOf = (a: { questionIds: unknown }) => a.questionIds as unknown as { qid: string; perm: number[] }[];

/** Guarda uma resposta logo que é dada (a ligação pode cair a meio). Só perguntas desta tentativa. */
export async function storeQuizAnswer(userId: string, attemptId: string, qid: string, answer: unknown) {
  if (typeof attemptId !== 'string' || typeof qid !== 'string' || !validAnswer(answer)) return false;
  const a = await db.quizAttempt.findFirst({ where: { id: attemptId, userId, finishedAt: null } });
  if (!a || !drawnOf(a).some((d) => d.qid === qid)) return false;
  const answers = { ...((a.answers as Record<string, unknown>) ?? {}), [qid]: answer };
  await db.quizAttempt.update({ where: { id: a.id }, data: { answers: answers as Prisma.InputJsonValue } });
  return true;
}

/** Corrige a tentativa (uma só vez; depois devolve o mesmo resultado). */
export async function closeQuiz(userId: string, attemptId: string, locale: Locale, finalAnswers?: Record<string, unknown>) {
  const a = await db.quizAttempt.findFirst({ where: { id: attemptId, userId } });
  if (!a) return null;
  const drawn = drawnOf(a);
  const allowed = new Set(drawn.map((d) => d.qid));
  const extra = Object.fromEntries(Object.entries(finalAnswers ?? {}).filter(([k, v]) => allowed.has(k) && validAnswer(v)));
  const answers = a.finishedAt ? ((a.answers as Record<string, unknown>) ?? {}) : { ...((a.answers as Record<string, unknown>) ?? {}), ...extra };
  const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const results = drawn.filter(({ qid }) => byId.has(qid)).map(({ qid }) => {
    const q = byId.get(qid)!;
    const n = tr<string[]>(q.options, 'pt').length;
    return { qid, ok: gradeOriginal(q.type, n, q.correct as never, answers[qid]), explanation: tr<string>(q.explanation, locale), correct: q.correct };
  });
  const score = a.finishedAt && a.score != null ? a.score : pct(results.filter((r) => r.ok).length, results.length);
  if (!a.finishedAt) await db.quizAttempt.update({ where: { id: a.id }, data: { answers: answers as Prisma.InputJsonValue, score, finishedAt: new Date() } });
  const mod = await db.module.findUniqueOrThrow({ where: { id: a.moduleId } });
  await evaluateCertificates(userId, mod.trackId);
  return { score, results, pass: score >= RULES.quizPass };
}

// ---------- Desafios ----------

type Field = { key: string; label: unknown; type: string; minLength?: number };
export type ChallengeError = { code: 'notFound' } | { code: 'incomplete'; fields: string[] } | { code: 'duplicate' };

export async function submitChallengeWork(
  userId: string, challengeId: string, level: 'ESSENTIAL' | 'COMPLETE', data: Record<string, unknown>, checklist: unknown[], locale: Locale,
): Promise<{ ok: true } | ({ ok: false } & ChallengeError)> {
  if (level !== 'ESSENTIAL' && level !== 'COMPLETE') return { ok: false, code: 'notFound' };
  const ch = await db.challenge.findUnique({ where: { id: challengeId }, include: { module: true } });
  if (!ch) return { ok: false, code: 'notFound' };
  const ess = (ch.essential as { fields: Field[] }).fields;
  const comp = (ch.complete as { fields: Field[] }).fields;
  const fields = level === 'COMPLETE' ? [...ess, ...comp] : ess;
  const clean: Record<string, string> = {};
  const missing: string[] = [];
  for (const f of fields) {
    const v = String(data?.[f.key] ?? '').trim().slice(0, 8000);
    clean[f.key] = v;
    if (v.length < (f.minLength ?? 1)) missing.push(tr<string>(f.label, locale));
  }
  // Nível 1 — verificação técnica (completude)
  if (missing.length) return { ok: false, code: 'incomplete', fields: missing };
  const contentHash = sha256(Object.values(clean).join('\n').toLowerCase().replace(/\s+/g, ' '));
  const dup = await db.challengeSubmission.findFirst({ where: { contentHash, challengeId, userId: { not: userId } } });
  if (dup) return { ok: false, code: 'duplicate' };

  const sub = await db.challengeSubmission.create({
    data: {
      userId,
      challengeId,
      level,
      data: clean,
      checklist: (Array.isArray(checklist) ? checklist.slice(0, 30).map(Boolean) : []) as Prisma.InputJsonValue,
      complete: true,
      contentHash,
      // Nível 4 — amostra aleatória para controlo humano
      sampled: Math.random() < RULES.sampleRate,
    },
  });

  // Peça do Starter Kit (editável depois pelo jovem)
  const body = fields.map((f) => `### ${tr<string>(f.label, locale)}\n\n${clean[f.key]}`).join('\n\n');
  const existing = await db.kitItem.findUnique({ where: { userId_type: { userId, type: ch.kitType } } });
  if (!existing || level === 'COMPLETE' || existing.sourceId == null) {
    await db.kitItem.upsert({
      where: { userId_type: { userId, type: ch.kitType } },
      create: { userId, type: ch.kitType, title: tr<string>(ch.kitTitle, locale), content: body, moduleOrder: ch.module.order, sourceId: sub.id },
      update: { content: body, sourceId: sub.id },
    });
  }
  await evaluateCertificates(userId, ch.module.trackId);
  return { ok: true };
}
