import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import type { Role, User } from '@prisma/client';
import { db } from './db';
import { sha256, token } from './crypto';

const COOKIE = 'abt_session';
const DAYS = 30;

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 11);
}
export async function checkPassword(p: string, h: string) {
  return bcrypt.compare(p, h);
}

export async function createSession(userId: string) {
  const t = token();
  await db.session.create({
    data: { id: sha256(t), userId, expiresAt: new Date(Date.now() + DAYS * 864e5) },
  });
  (await cookies()).set(COOKIE, t, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DAYS * 86400,
  });
}

export async function destroySession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await db.session.deleteMany({ where: { id: sha256(t) } });
  c.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const s = await db.session.findUnique({ where: { id: sha256(t) }, include: { user: true } });
  if (!s || s.expiresAt < new Date() || s.user.deletedAt) return null;
  if (!s.user.lastSeenAt || Date.now() - s.user.lastSeenAt.getTime() > 3600e3) {
    await db.user.update({ where: { id: s.user.id }, data: { lastSeenAt: new Date() } });
  }
  return s.user;
}

/** Utilizador ativo obrigatório; encaminha para o passo em falta (consentimento parental, suspensão). */
export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) redirect('/entrar');
  if (u.status === 'PENDING_CONSENT') redirect('/registo/consentimento');
  if (u.status === 'SUSPENDED') redirect('/conta-suspensa');
  return u;
}

export async function requireRole(...roles: Role[]): Promise<User> {
  const u = await requireUser();
  if (!roles.includes(u.role)) redirect('/painel');
  return u;
}

export async function audit(actorId: string | null, action: string, target?: string, meta?: object) {
  await db.auditLog.create({ data: { actorId, action, target, meta: meta as never } });
}
