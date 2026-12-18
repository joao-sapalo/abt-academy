import 'server-only';
import { db } from './db';
import { getT, LOCALES, type Locale } from './i18n';
import { tr } from './content';
import { appUrl, ageOn } from './validate';
import { trackProgress } from './rules';
import { pendingItems, lastActivityAt } from './report';
import { sendPush } from './push';
import { sendTo } from './notify';
import { dueStage, daysBetween, dayStart, REMINDER_STAGES, REMINDER_MAX_DAYS } from './reminders-core';

type Plan = { userId: string; name: string; stage: number; inactiveSince: Date; text: string; url: string; channels: string[] };

const maxDate = (...d: (Date | null | undefined)[]) => d.reduce<Date | null>((a, b) => (b && (!a || b > a) ? b : a), null);

/** O que dizer ao jovem: a coisa deixada a meio mais recente ou, se não houver, o próximo módulo. */
async function message(u: { id: string; displayName: string; locale: string }) {
  const locale = ((LOCALES as readonly string[]).includes(u.locale) ? u.locale : 'pt') as Locale;
  const t = await getT(locale);
  const name = u.displayName.split(/\s+/)[0];
  const [p] = await pendingItems(u.id, 1);
  if (p) {
    const vars = { name, n: p.moduleOrder, module: tr(p.moduleTitle, locale), pct: p.pct ?? 0 };
    const key = p.kind === 'video' ? 'reminder.pendingVideo' : p.kind === 'quiz' ? 'reminder.pendingQuiz' : 'reminder.pendingModule';
    return { t, text: t(key, vars), path: p.href };
  }
  const tracks = await db.track.findMany({ where: { status: 'AVAILABLE' }, orderBy: { order: 'asc' }, include: { modules: { where: { published: true }, orderBy: { order: 'asc' }, select: { id: true, order: true, title: true } } } });
  for (const tk of tracks) {
    const pr = await trackProgress(u.id, tk.id);
    const next = tk.modules.find((m) => !pr.modules.find((x) => x.moduleId === m.id)?.done);
    if (next) return { t, text: t('reminder.start', { name, n: next.order, track: tr(tk.title, locale) }), path: `/percursos/${tk.slug}/modulo/${next.order}` };
  }
  return null; // tudo feito: nada a lembrar
}

/**
 * Lembretes a quem parou de estudar há 3, 7 e 14 dias (no máximo 30), um por etapa e por pausa.
 * Push para quem ativou as notificações; SMS/e-mail só para quem aceitou no perfil. Nunca a menores.
 */
export async function runReminders({ now = new Date(), dryRun = false, limit = 500 } = {}) {
  const minIdle = new Date(now.getTime() - REMINDER_STAGES[0] * 864e5);
  const users = await db.user.findMany({
    where: {
      role: 'LEARNER', status: 'ACTIVE', deletedAt: null, onboardedAt: { not: null },
      createdAt: { lt: minIdle },
      OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: minIdle } }],
    },
    select: { id: true, displayName: true, locale: true, phone: true, email: true, birthDate: true, createdAt: true, lastSeenAt: true, remindersOptIn: true, _count: { select: { pushSubs: true } } },
    orderBy: { lastSeenAt: 'asc' },
  });
  const plans: Plan[] = [];
  const stats = { checked: users.length, sent: 0, skipped: 0, push: 0, sms: 0, email: 0 };
  for (const u of users) {
    if (plans.length >= limit) break;
    if (ageOn(u.birthDate, now) < 18) { stats.skipped++; continue; }
    const contact = u.remindersOptIn ? (u.phone ?? u.email) : null;
    if (!u._count.pushSubs && !contact) { stats.skipped++; continue; }
    const last = maxDate(await lastActivityAt(u.id), u.lastSeenAt, u.createdAt)!;
    const days = daysBetween(last, now);
    const stage = dueStage(days);
    if (!stage || days > REMINDER_MAX_DAYS) { stats.skipped++; continue; }
    const inactiveSince = dayStart(last);
    if (await db.reminder.findUnique({ where: { userId_inactiveSince_stage: { userId: u.id, inactiveSince, stage } } })) { stats.skipped++; continue; }
    const m = await message(u);
    if (!m) { stats.skipped++; continue; }
    const url = `${appUrl()}${m.path}`;
    const channels: string[] = [];
    if (!dryRun) {
      if (u._count.pushSubs && (await sendPush(u.id, { title: m.t('reminder.title'), body: m.text, url: m.path })) > 0) { channels.push('push'); stats.push++; }
      if (contact) {
        const ok = await sendTo(contact, m.t('reminder.title'), `${m.text} ${url}\n${m.t('reminder.stop')}`).catch(() => false);
        if (ok) { const c = contact.includes('@') ? 'email' : 'sms'; channels.push(c); stats[c]++; }
      }
      if (!channels.length) { stats.skipped++; continue; }
      await db.reminder.create({ data: { userId: u.id, stage, inactiveSince, channels: channels.join(',') } });
    }
    stats.sent++;
    plans.push({ userId: u.id, name: u.displayName, stage, inactiveSince, text: m.text, url, channels: dryRun ? [u._count.pushSubs ? 'push' : '', contact ? (contact.includes('@') ? 'email' : 'sms') : ''].filter(Boolean) : channels });
  }
  return { stats, plans };
}
