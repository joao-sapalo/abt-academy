import 'server-only';
import webpush from 'web-push';
import { db } from './db';

// Notificações no telemóvel (Web Push). Chaves VAPID no .env: gere com «npx web-push generate-vapid-keys».

export const pushPublicKey = () => process.env.VAPID_PUBLIC_KEY || null;

let ready: boolean | null = null;
function setup() {
  if (ready !== null) return ready;
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  ready = !!(pub && priv);
  if (ready) webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:academy@africabuildstech.ao', pub!, priv!);
  return ready;
}

export type PushPayload = { title: string; body: string; url: string };

/** Envia para todos os aparelhos do jovem; apaga as inscrições que o navegador já não aceita. Devolve quantos receberam. */
export async function sendPush(userId: string, payload: PushPayload) {
  if (!setup()) return 0;
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  let ok = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 86400, urgency: 'normal' });
      await db.pushSubscription.update({ where: { id: s.id }, data: { lastUsedAt: new Date() } });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => undefined);
      else console.error('push falhou', code ?? e);
    }
  }
  return ok;
}
