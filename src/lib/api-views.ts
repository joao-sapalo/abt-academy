import 'server-only';
import type { Certificate, QuizAttempt, Track, User } from '@prisma/client';
import { db } from './db';
import { tr } from './content';
import { shuffle } from './quiz';
import { RULES, trackProgress, coreSatisfied } from './rules';
import { getModule, getTrack } from './queries';
import { posterFor } from './media';
import { kitName } from './tracks';
import { streak } from './engagement';
import { pendingItems } from './report';
import { absolute } from './api';
import { ageOn } from './validate';
import type { Locale } from './i18n';

// Formato das respostas da API /api/v1: textos já na língua pedida, endereços absolutos, sem respostas certas.

export async function userView(u: User) {
  return {
    id: u.id,
    displayName: u.displayName,
    phone: u.phone,
    email: u.email,
    role: u.role,
    status: u.status,
    locale: u.locale,
    province: u.province,
    dataSaver: u.dataSaver,
    goal: u.goal,
    onboarded: !!u.onboardedAt,
    remindersOptIn: u.remindersOptIn,
    remindersAllowed: ageOn(u.birthDate) >= 18, // lembretes por SMS/e-mail só a partir dos 18 anos
    createdAt: u.createdAt,
  };
}

export async function meView(u: User) {
  return { ...(await userView(u)), streakDays: await streak(u.id) };
}

const trackBase = (req: Request, t: Track, locale: Locale) => ({
  id: t.id,
  slug: t.slug,
  title: tr<string>(t.title, locale),
  tagline: tr<string>(t.tagline, locale),
  icon: t.icon,
  status: t.status,
  isCore: t.isCore,
  order: t.order,
  hoursEssential: t.hoursEssential,
  hoursComplete: t.hoursComplete,
  trailerUrl: absolute(req, t.trailerUrl),
});

export async function tracksView(req: Request, userId: string, locale: Locale) {
  const tracks = await db.track.findMany({ where: { status: { not: 'HIDDEN' } }, orderBy: { order: 'asc' }, include: { _count: { select: { modules: true } } } });
  return Promise.all(
    tracks.map(async (t) => {
      const p = t.status === 'AVAILABLE' ? await trackProgress(userId, t.id) : null;
      return { ...trackBase(req, t, locale), moduleCount: t._count.modules, progress: p ? { percent: p.percent, doneCount: p.doneCount, total: p.total } : null };
    }),
  );
}

export async function trackView(req: Request, userId: string, slug: string, locale: Locale) {
  const track = await getTrack(slug);
  if (!track || track.status === 'HIDDEN') return null;
  const p = track.status === 'AVAILABLE' ? await trackProgress(userId, track.id) : null;
  const byId = new Map(p?.modules.map((m) => [m.moduleId, m]));
  return {
    ...trackBase(req, track, locale),
    description: tr<string>(track.description, locale),
    competencies: tr<string[]>(track.competencies, locale) || [],
    kitName: kitName(track.slug),
    needsCore: !track.isCore && track.status === 'AVAILABLE' ? !(await coreSatisfied(userId)) : false,
    progress: p ? { percent: p.percent, doneCount: p.doneCount, total: p.total, quizAvg: p.quizAvg, conclusao: p.conclusao, competencia: p.competencia, allOpen: p.allOpen } : null,
    nextModuleOrder: p?.modules.find((m) => !m.done)?.order ?? null,
    modules: track.modules.map((m) => {
      const mp = byId.get(m.id);
      return {
        id: m.id,
        order: m.order,
        title: tr<string>(m.title, locale),
        hook: tr<string>(m.hook, locale),
        durationSec: m.sequences.reduce((a, s) => a + s.durationSec, 0),
        hasVideo: m.sequences.some((s) => s.mp4Url240 || s.mp4Url360 || s.streamUrl),
        exerciseCount: m.exercises.length,
        hasQuiz: m._count.questions > 0,
        hasChallenge: !!m.challenge,
        progress: mp ? { done: mp.done, seqDone: mp.seqDone, seqTotal: mp.seqTotal, exDone: mp.exDone, exTotal: mp.exTotal, quizBest: mp.quizBest, essential: mp.essential, complete: mp.complete } : null,
      };
    }),
  };
}

type QJson = { type: 'SINGLE' | 'MULTI' | 'ORDER'; prompt: unknown; options: unknown };
type Fd = { key: string; label: unknown; type: string; minLength?: number; help?: unknown };

export async function moduleView(req: Request, user: User, slug: string, order: number, locale: Locale) {
  if (!Number.isInteger(order) || order < 1 || order > 100) return null;
  const data = await getModule(slug, order);
  if (!data || data.track.status === 'HIDDEN') return null;
  const { track, mod, count } = data;
  const uid = user.id;
  const [prog, views, exResults, quizzes, subs, questionCount] = await Promise.all([
    trackProgress(uid, track.id),
    db.sequenceView.findMany({ where: { userId: uid, sequenceId: { in: mod.sequences.map((s) => s.id) } } }),
    db.exerciseResult.findMany({ where: { userId: uid, exerciseId: { in: mod.exercises.map((e) => e.id) } }, orderBy: { createdAt: 'desc' } }),
    db.quizAttempt.findMany({ where: { userId: uid, moduleId: mod.id }, orderBy: { startedAt: 'desc' }, select: { id: true, score: true, finishedAt: true } }),
    mod.challenge ? db.challengeSubmission.findMany({ where: { userId: uid, challengeId: mod.challenge.id }, orderBy: { createdAt: 'desc' }, select: { level: true, createdAt: true } }) : [],
    db.question.count({ where: { moduleId: mod.id, active: true } }),
  ]);
  const mp = prog.modules.find((m) => m.moduleId === mod.id)!;
  const ch = mod.challenge;
  const mapFields = (fs: Fd[]) => fs.map((f) => ({ key: f.key, type: f.type, minLength: f.minLength ?? 1, label: tr<string>(f.label, locale), help: tr<string>(f.help, locale) || null }));
  const finished = quizzes.filter((q) => q.finishedAt);

  return {
    track: { slug: track.slug, title: tr<string>(track.title, locale) },
    moduleCount: count,
    module: {
      id: mod.id,
      order: mod.order,
      title: tr<string>(mod.title, locale),
      hook: tr<string>(mod.hook, locale),
      competency: tr<string>(mod.competency, locale),
      objectives: tr<string[]>(mod.objectives, locale) || [],
      process: tr<string>(mod.process, locale).split('→').map((x) => x.trim()).filter(Boolean),
      deliverable: tr<string>(mod.deliverable, locale),
      summaryMarkdown: mod.summary ? tr<string>(mod.summary, locale) : null,
      progress: { done: mp.done, seqDone: mp.seqDone, seqTotal: mp.seqTotal, exDone: mp.exDone, exTotal: mp.exTotal, quizBest: mp.quizBest, essential: mp.essential, complete: mp.complete },
    },
    sequences: mod.sequences.map((s) => {
      const v = views.find((x) => x.sequenceId === s.id);
      const main = user.dataSaver ? s.mp4Url240 ?? s.mp4Url360 : s.mp4Url360 ?? s.mp4Url240;
      return {
        id: s.id,
        order: s.order,
        title: tr<string>(s.title, locale),
        durationSec: s.durationSec,
        videoUrl: absolute(req, main ?? s.streamUrl),
        downloads: [
          s.mp4Url240 && { url: absolute(req, s.mp4Url240), sizeMb: s.sizeMb240, label: /-(\d{3,4}p)-/.exec(s.mp4Url240)?.[1] ?? '240p' },
          s.mp4Url360 && { url: absolute(req, s.mp4Url360), sizeMb: s.sizeMb360, label: /-(\d{3,4}p)-/.exec(s.mp4Url360)?.[1] ?? '360p' },
        ].filter(Boolean),
        posterUrl: absolute(req, s.posterUrl ?? posterFor(main ?? s.streamUrl)),
        transcriptMarkdown: s.transcript ? tr<string>(s.transcript, locale) : null,
        view: v ? { positionSec: v.positionSec, watchedSec: v.watchedSec, completed: v.completed } : { positionSec: 0, watchedSec: 0, completed: false },
      };
    }),
    exercises: mod.exercises.map((ex) => ({
      id: ex.id,
      order: ex.order,
      kind: ex.kind,
      title: tr<string>(ex.title, locale),
      instructions: tr<string>(ex.instructions, locale),
      questions: (ex.questions as unknown as QJson[]).map((q, i) => {
        const options = tr<string[]>(q.options, locale) || [];
        return { index: i, type: q.type, prompt: tr<string>(q.prompt, locale), options, perm: q.type === 'ORDER' || options.length > 2 ? shuffle([...options.keys()]) : [...options.keys()] };
      }),
      lastScore: exResults.find((r) => r.exerciseId === ex.id)?.score ?? null,
    })),
    quiz: {
      questionCount: Math.min(questionCount, RULES.quizDraw),
      passScore: RULES.quizPass,
      bestScore: mp.quizBest,
      attempts: finished.length,
      openAttemptId: quizzes.find((q) => !q.finishedAt)?.id ?? null,
    },
    challenge: ch
      ? {
          id: ch.id,
          title: tr<string>(ch.title, locale),
          instructionsMarkdown: tr<string>(ch.instructions, locale),
          essential: { minutes: (ch.essential as { minutes: number }).minutes, fields: mapFields((ch.essential as { fields: Fd[] }).fields) },
          complete: { minutes: (ch.complete as { minutes: number }).minutes, fields: mapFields((ch.complete as { fields: Fd[] }).fields) },
          checklist: tr<string[]>(ch.checklist, locale) || [],
          reference: tr<string>(ch.reference, locale),
          submissions: subs,
        }
      : null,
  };
}

/** Tentativa de quiz: perguntas na língua pedida, sem as respostas certas. */
export async function attemptView(a: QuizAttempt, locale: Locale) {
  const drawn = a.questionIds as unknown as { qid: string; perm: number[] }[];
  const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
  const byId = new Map(qs.map((q) => [q.id, q]));
  return {
    id: a.id,
    moduleId: a.moduleId,
    startedAt: a.startedAt,
    finishedAt: a.finishedAt,
    score: a.score,
    passScore: RULES.quizPass,
    answers: (a.answers as Record<string, unknown>) ?? {},
    questions: drawn.filter((d) => byId.has(d.qid)).map((d) => {
      const q = byId.get(d.qid)!;
      return { id: q.id, type: q.type, prompt: tr<string>(q.prompt, locale), options: tr<string[]>(q.options, locale) || [], perm: d.perm };
    }),
  };
}

export async function pendingView(userId: string, locale: Locale) {
  const items = await pendingItems(userId, 10);
  return items.map((p) => {
    const q = new URL(p.href, 'http://x').searchParams;
    return {
      kind: p.kind,
      track: { slug: p.trackSlug, title: tr<string>(p.trackTitle, locale) },
      module: { order: p.moduleOrder, title: tr<string>(p.moduleTitle, locale) },
      percent: p.pct ?? null,
      sequenceId: p.kind === 'video' ? q.get('s') : null,
      attemptId: p.kind === 'quiz' ? q.get('a') : null,
      at: p.at,
    };
  });
}

export function certificateView(req: Request, c: Certificate & { track: Track }, locale: Locale) {
  return {
    code: c.code,
    level: c.level,
    track: { slug: c.track.slug, title: tr<string>(c.track.title, locale) },
    holderName: c.holderName,
    issuedAt: c.issuedAt,
    revoked: !!c.revokedAt,
    pdfUrl: absolute(req, `/api/v1/certificates/${encodeURIComponent(c.code)}/pdf`), // com Authorization: Bearer
    verifyUrl: absolute(req, `/v/${encodeURIComponent(c.code)}`),
  };
}
