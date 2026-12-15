'use server';
import { revalidatePath } from 'next/cache';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';
import { db } from '@/lib/db';
import { requireRole, audit, hashPassword } from '@/lib/auth';
import { recoveryCode } from '@/lib/crypto';
import type { FormState } from '@/components/client/form';
import { clearLabelCache } from '@/lib/i18n';
import { issue } from '@/lib/rules';
import type { Prisma, Role, TrackStatus } from '@prisma/client';

const admin = () => requireRole('ADMIN');
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const num = (fd: FormData, k: string) => (s(fd, k) === '' ? null : Number(s(fd, k)));
/** Atualiza só a língua editada num campo { pt, fr, en }. */
const setLang = (cur: unknown, lang: string, v: string) => {
  if (!['pt', 'fr', 'en'].includes(lang)) throw new Error('Língua desconhecida');
  return { ...((cur as object) ?? {}), [lang]: v };
};

export async function updateTrack(fd: FormData) {
  const u = await admin();
  const id = s(fd, 'id');
  const lang = s(fd, 'lang') || 'pt';
  const tk = await db.track.findUniqueOrThrow({ where: { id } });
  await db.track.update({
    where: { id },
    data: {
      status: s(fd, 'status') as TrackStatus,
      order: Number(s(fd, 'order')) || tk.order,
      title: setLang(tk.title, lang, s(fd, 'title')),
      tagline: setLang(tk.tagline, lang, s(fd, 'tagline')),
      description: setLang(tk.description, lang, s(fd, 'description')),
      hoursEssential: s(fd, 'hoursEssential') || null,
      hoursComplete: s(fd, 'hoursComplete') || null,
      trailerUrl: s(fd, 'trailerUrl') || null,
      projectVideoUrl: s(fd, 'projectVideoUrl') || null,
      competencies: setLang(tk.competencies, lang, s(fd, 'competencies').split('\n').map((x) => x.trim()).filter(Boolean) as never) as Prisma.InputJsonValue,
    },
  });
  await audit(u.id, 'track.update', id);
  revalidatePath('/', 'layout');
}

export async function updateModule(fd: FormData) {
  const u = await admin();
  const id = s(fd, 'id');
  const lang = s(fd, 'lang') || 'pt';
  const m = await db.module.findUniqueOrThrow({ where: { id } });
  await db.module.update({
    where: { id },
    data: {
      published: fd.get('published') === 'on',
      title: setLang(m.title, lang, s(fd, 'title')),
      hook: setLang(m.hook, lang, s(fd, 'hook')),
      competency: setLang(m.competency, lang, s(fd, 'competency')),
      process: setLang(m.process, lang, s(fd, 'process')),
      deliverable: setLang(m.deliverable, lang, s(fd, 'deliverable')),
      objectives: setLang(m.objectives, lang, s(fd, 'objectives').split('\n').map((x) => x.trim()).filter(Boolean) as never) as Prisma.InputJsonValue,
      summary: setLang(m.summary, lang, s(fd, 'summary')) as Prisma.InputJsonValue,
    },
  });
  await audit(u.id, 'module.update', id);
  revalidatePath('/', 'layout');
}

export async function saveSequence(fd: FormData) {
  const u = await admin();
  const id = s(fd, 'id');
  const lang = s(fd, 'lang') || 'pt';
  const cur = id ? await db.sequence.findUnique({ where: { id } }) : null;
  const data = {
    title: setLang(cur?.title, lang, s(fd, 'title')),
    durationSec: Math.round((num(fd, 'durationMin') ?? 0) * 60),
    streamUrl: s(fd, 'streamUrl') || null,
    mp4Url240: s(fd, 'mp4Url240') || null,
    mp4Url360: s(fd, 'mp4Url360') || null,
    sizeMb240: num(fd, 'sizeMb240'),
    sizeMb360: num(fd, 'sizeMb360'),
    posterUrl: s(fd, 'posterUrl') || null,
    transcript: setLang(cur?.transcript, lang, s(fd, 'transcript')) as Prisma.InputJsonValue,
  };
  if (cur) await db.sequence.update({ where: { id }, data });
  else {
    const moduleId = s(fd, 'moduleId');
    const last = await db.sequence.findFirst({ where: { moduleId }, orderBy: { order: 'desc' } });
    await db.sequence.create({ data: { ...data, moduleId, order: (last?.order ?? 0) + 1 } });
  }
  await audit(u.id, 'sequence.save', id || s(fd, 'moduleId'));
  revalidatePath('/', 'layout');
}

export async function deleteSequence(fd: FormData) {
  const u = await admin();
  await db.sequence.delete({ where: { id: s(fd, 'id') } });
  await audit(u.id, 'sequence.delete', s(fd, 'id'));
  revalidatePath('/', 'layout');
}

/** Envio de vídeo para o servidor (alternativa a um CDN de vídeo). */
export async function uploadMedia(fd: FormData): Promise<{ url?: string; error?: string }> {
  await admin();
  const f = fd.get('file') as File | null;
  if (!f || !f.size) return { error: 'Ficheiro em falta' };
  if (!/\.(mp4|webm|jpg|jpeg|png|pdf)$/i.test(f.name)) return { error: 'Formato não aceite (mp4, webm, jpg, png, pdf)' };
  const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${randomBytes(4).toString('hex')}-${f.name.replace(/[^\w.-]+/g, '_').toLowerCase()}`;
  await writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
  return { url: `/media/${name}` };
}

export async function toggleQuestion(fd: FormData) {
  await admin();
  const q = await db.question.findUniqueOrThrow({ where: { id: s(fd, 'id') } });
  await db.question.update({ where: { id: q.id }, data: { active: !q.active } });
  revalidatePath('/admin/conteudos');
}

/** Acrescenta ou substitui perguntas a partir de JSON (mesmo formato do ficheiro de sementes). */
export async function importQuestions(fd: FormData): Promise<void> {
  const u = await admin();
  const moduleId = s(fd, 'moduleId') || null;
  const items = JSON.parse(s(fd, 'json')) as { type: string; prompt: string; options: string[]; correct: number | number[] | null; explanation: string }[];
  for (const q of items) {
    await db.question.create({
      data: { moduleId, placement: !moduleId, type: q.type.toUpperCase() as never, prompt: { pt: q.prompt }, options: { pt: q.options }, correct: (q.correct ?? null) as Prisma.InputJsonValue, explanation: { pt: q.explanation } },
    });
  }
  await audit(u.id, 'questions.import', moduleId ?? 'placement', { n: items.length });
  revalidatePath('/admin/conteudos');
}

export async function saveJson(fd: FormData) {
  const u = await admin();
  const kind = s(fd, 'kind');
  const id = s(fd, 'id');
  const value = JSON.parse(s(fd, 'json'));
  if (kind === 'exercise') await db.exercise.update({ where: { id }, data: { questions: value } });
  if (kind === 'challenge') await db.challenge.update({ where: { id }, data: value });
  await audit(u.id, `${kind}.json`, id);
  revalidatePath('/', 'layout');
}

export async function setUser(fd: FormData) {
  const u = await admin();
  const id = s(fd, 'id');
  if (id === u.id) return;
  const role = s(fd, 'role') as Role;
  const status = s(fd, 'status');
  await db.user.update({ where: { id }, data: { ...(role ? { role } : {}), ...(status ? { status: status as never } : {}) } });
  if (status === 'SUSPENDED') await db.session.deleteMany({ where: { userId: id } });
  await audit(u.id, 'user.update', id, { role, status });
  revalidatePath('/admin/utilizadores');
}

/** Palavra-passe temporária para quem perdeu a palavra-passe e o código de recuperação (pedido de ajuda à equipa). */
export async function resetUserPassword(_: FormState, fd: FormData): Promise<FormState> {
  const u = await admin();
  const id = s(fd, 'id');
  if (!id || id === u.id) return { error: 'Use o perfil para mudar a sua própria palavra-passe.' };
  const target = await db.user.findUnique({ where: { id } });
  if (!target || target.deletedAt) return { error: 'Utilizador não encontrado.' };
  const temp = recoveryCode();
  await db.user.update({ where: { id }, data: { passwordHash: await hashPassword(temp) } });
  await db.session.deleteMany({ where: { userId: id } });
  await audit(u.id, 'user.password.reset', id);
  return { ok: `Palavra-passe temporária: ${temp} — comunique-a só à própria pessoa (depois de confirmar a identidade) e peça-lhe que a mude no perfil e gere um novo código de recuperação.` };
}

export async function revokeCert(fd: FormData) {
  const u = await admin();
  await db.certificate.update({ where: { id: s(fd, 'id') }, data: { revokedAt: new Date(), revokeReason: s(fd, 'reason') || 'Revogado pela administração' } });
  await audit(u.id, 'certificate.revoke', s(fd, 'id'));
  revalidatePath('/admin/certificados');
}

/** Excelência: atribuída manualmente depois da decisão do júri. */
export async function awardExcellence(fd: FormData) {
  const u = await admin();
  const p = await db.finalProject.findUniqueOrThrow({ where: { id: s(fd, 'projectId') } });
  await issue(p.userId, p.trackId, 'EXCELENCIA');
  await db.finalProject.update({ where: { id: p.id }, data: { nominated: false } });
  await audit(u.id, 'certificate.excellence', p.id);
  revalidatePath('/admin/certificados');
}

export async function saveLabel(fd: FormData) {
  const u = await admin();
  const key = s(fd, 'key');
  for (const locale of ['pt', 'fr', 'en']) {
    const v = String(fd.get(locale) ?? '');
    if (v.trim()) await db.labelOverride.upsert({ where: { key_locale: { key, locale } }, create: { key, locale, value: v }, update: { value: v } });
    else await db.labelOverride.deleteMany({ where: { key, locale } });
  }
  clearLabelCache();
  await audit(u.id, 'label.save', key);
  revalidatePath('/', 'layout');
}
