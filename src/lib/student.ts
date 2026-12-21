import 'server-only';
import { db } from './db';
import { tr } from './content';
import { trackProgress } from './rules';
import { NEXT_STEPS, projectSpec } from './project';
import { hashPassword } from './passwords';
import { audit } from './audit';

// Regras do Starter Kit, do projeto final, da orientação e da conta, sem cookies nem redirecionamentos.
// Usadas pelas ações do site e pela API da aplicação (src/app/api/v1).

export const MAX_PROMPTS = 500;

// ---------- Starter Kit ----------

export async function updateKitItem(userId: string, id: string, content: string) {
  if (typeof id !== 'string' || typeof content !== 'string') return false;
  const r = await db.kitItem.updateMany({ where: { id, userId }, data: { content: content.slice(0, 50000) } });
  return r.count > 0;
}

export type PromptInput = { title?: unknown; category?: unknown; text?: unknown; favorite?: unknown };

const cleanPrompt = (p: PromptInput) => ({
  title: String(p.title ?? '').trim().slice(0, 120) || 'Prompt',
  category: String(p.category ?? 'Vida pessoal').slice(0, 40),
  text: String(p.text ?? '').trim().slice(0, 8000),
});

/** Cria (sem id) ou altera um prompt do jovem. null se o texto estiver vazio, o prompt não for dele ou chegou ao máximo. */
export async function upsertPrompt(userId: string, id: string | null, p: PromptInput) {
  const data = cleanPrompt(p);
  if (!data.text) return null;
  const favorite = typeof p.favorite === 'boolean' ? p.favorite : undefined;
  if (id) {
    const r = await db.promptItem.updateMany({ where: { id, userId }, data: { ...data, favorite } });
    return r.count ? db.promptItem.findUnique({ where: { id } }) : null;
  }
  if ((await db.promptItem.count({ where: { userId } })) >= MAX_PROMPTS) return null;
  return db.promptItem.create({ data: { ...data, favorite: favorite ?? false, userId } });
}

export async function removePrompt(userId: string, id: string) {
  const r = await db.promptItem.deleteMany({ where: { id: String(id), userId } });
  return r.count > 0;
}

/** Copia um prompt da biblioteca para a lista do jovem, na língua dele. */
export async function adoptStarterPrompt(userId: string, starterId: string, locale: string) {
  const s = await db.starterPrompt.findUnique({ where: { id: String(starterId) } });
  if (!s || (await db.promptItem.count({ where: { userId } })) >= MAX_PROMPTS) return null;
  return db.promptItem.create({ data: { userId, title: tr<string>(s.title, locale), category: s.category, text: tr<string>(s.text, locale) } });
}

// ---------- Projeto final ----------

export type ProjectError =
  | { code: 'unknownTrack' }
  | { code: 'orientation' }
  | { code: 'alreadySubmitted' }
  | { code: 'alreadyGraded'; total: number }
  | { code: 'requiresConclusion' }
  | { code: 'incomplete'; fields: string[] };

/** Guarda o rascunho ou entrega o projeto final. Depois de entregue, já não muda. */
export async function saveFinalProject(
  userId: string, trackId: string, intent: 'draft' | 'submit', orientation: string, fields: Record<string, unknown>, locale = 'pt',
): Promise<{ ok: true; status: 'DRAFT' | 'SUBMITTED' } | ({ ok: false } & ProjectError)> {
  const track = await db.track.findUnique({ where: { id: String(trackId) }, select: { slug: true } });
  if (!track) return { ok: false, code: 'unknownTrack' };
  const spec = projectSpec(track.slug, locale);
  if (!spec.orientations.some((o) => o.key === orientation)) return { ok: false, code: 'orientation' };
  const data = Object.fromEntries(spec.fields.map((f) => [f.key, String(fields?.[f.key] ?? '').slice(0, 20000)]));
  const existing = await db.finalProject.findUnique({ where: { userId_trackId: { userId, trackId } } });
  if (existing?.status === 'SUBMITTED') return { ok: false, code: 'alreadySubmitted' };
  if (existing?.status === 'GRADED') return { ok: false, code: 'alreadyGraded', total: existing.total ?? 0 };
  if (intent === 'submit') {
    const p = await trackProgress(userId, trackId);
    if (!p.conclusao) return { ok: false, code: 'requiresConclusion' };
    const missing = spec.fields.filter((f) => data[f.key].trim().length < f.min).map((f) => f.label);
    if (missing.length) return { ok: false, code: 'incomplete', fields: missing };
  }
  const status = intent === 'submit' ? 'SUBMITTED' : 'DRAFT';
  await db.finalProject.upsert({
    where: { userId_trackId: { userId, trackId } },
    create: { userId, trackId, orientation, data, status, submittedAt: status === 'SUBMITTED' ? new Date() : null },
    update: { orientation, data, status, submittedAt: status === 'SUBMITTED' ? new Date() : undefined },
  });
  return { ok: true, status };
}

/** Próximos passos escolhidos no fim do percurso. */
export async function recordOrientation(userId: string, choices: unknown[], note?: unknown) {
  const valid = (Array.isArray(choices) ? choices : []).map(String).filter((c) => (NEXT_STEPS as readonly string[]).includes(c));
  if (!valid.length) return null;
  return db.orientation.create({ data: { userId, choices: [...new Set(valid)], note: note ? String(note).slice(0, 1000) : null } });
}

// ---------- Contestações ----------

export const APPEAL_TARGETS = ['QUIZ', 'PROJECT', 'CHALLENGE'] as const;

/** Contestação de uma nota. Só sobre algo do próprio jovem: tentativa de quiz, projeto final ou entrega de desafio. */
export async function createAppeal(userId: string, targetType: string, targetId: string, message: string) {
  const msg = String(message ?? '').trim();
  if (msg.length < 10 || !(APPEAL_TARGETS as readonly string[]).includes(targetType) || typeof targetId !== 'string') return null;
  const own =
    targetType === 'QUIZ' ? await db.quizAttempt.findFirst({ where: { id: targetId, userId } })
    : targetType === 'PROJECT' ? await db.finalProject.findFirst({ where: { id: targetId, userId } })
    : await db.challengeSubmission.findFirst({ where: { id: targetId, userId } });
  if (!own) return null;
  return db.appeal.create({ data: { userId, targetType, targetId, message: msg.slice(0, 2000) } });
}

// ---------- Conta ----------

/** Muda a palavra-passe e termina TODAS as sessões (site e aplicação). Quem chama abre uma sessão nova. */
export async function setPassword(userId: string, password: string) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) return false;
  await db.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(password) } });
  await db.session.deleteMany({ where: { userId } });
  await audit(userId, 'password.changed');
  return true;
}

/** Direito ao apagamento (Lei n.º 22/11): os dados pessoais são apagados; os certificados emitidos são revogados. */
export async function eraseAccount(userId: string) {
  await audit(null, 'user.deleted', userId);
  await db.certificate.updateMany({ where: { userId }, data: { revokedAt: new Date(), revokeReason: 'Conta apagada pelo titular' } });
  await db.user.delete({ where: { id: userId } }).catch(async () => {
    await db.user.update({ where: { id: userId }, data: { deletedAt: new Date(), displayName: 'Conta apagada', phone: null, email: null } });
    await db.session.deleteMany({ where: { userId } });
  });
}

/** Exportação dos dados pessoais (direito de acesso). */
export function exportUserData(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      displayName: true, phone: true, email: true, birthDate: true, province: true, locale: true, createdAt: true, termsVersion: true, privacyVersion: true, remindersOptIn: true,
      sequenceViews: { select: { sequenceId: true, completed: true, positionSec: true, watchedSec: true, durationSec: true, updatedAt: true } },
      pushSubs: { select: { createdAt: true, lastUsedAt: true } },
      reminders: { select: { stage: true, channels: true, sentAt: true } },
      consents: { select: { parentName: true, relationship: true, grantedAt: true, withdrawnAt: true, mediaConsent: true, textVersion: true } },
      quizAttempts: { select: { moduleId: true, score: true, finishedAt: true } },
      challenges: { select: { challengeId: true, level: true, data: true, createdAt: true } },
      finalProjects: { select: { orientation: true, data: true, status: true, total: true, feedback: true } },
      certificates: { select: { code: true, level: true, issuedAt: true, revokedAt: true } },
      kitItems: { select: { title: true, content: true } },
      prompts: { select: { title: true, category: true, text: true } },
      sessions: { where: { kind: 'app' }, select: { device: true, createdAt: true } },
    },
  });
}
