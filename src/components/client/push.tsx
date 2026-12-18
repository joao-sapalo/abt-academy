'use client';
import { useEffect, useState } from 'react';
import { savePushSubscription, removePushSubscription } from '@/app/actions/profile';

type Labels = { on: string; off: string; enabled: string; blocked: string; unsupported: string };

const keyBytes = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/** Ativa ou desativa as notificações neste aparelho (lembretes quando o jovem para de estudar). */
export function PushToggle({ publicKey, labels }: { publicKey: string; labels: Labels }) {
  const [state, setState] = useState<'loading' | 'unsupported' | 'blocked' | 'on' | 'off'>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { setState('unsupported'); return; }
    if (Notification.permission === 'denied') { setState('blocked'); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setState(s ? 'on' : 'off')).catch(() => setState('unsupported'));
  }, []);

  const turnOn = async () => {
    setBusy(true);
    try {
      if ((await Notification.requestPermission()) !== 'granted') { setState('blocked'); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
      const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
      setState((await savePushSubscription(j)) ? 'on' : 'off');
    } catch { setState('off'); } finally { setBusy(false); }
  };
  const turnOff = async () => {
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe(); }
      setState('off');
    } finally { setBusy(false); }
  };

  if (state === 'loading') return null;
  if (state === 'unsupported') return <p className="text-sm muted">{labels.unsupported}</p>;
  if (state === 'blocked') return <p className="text-sm muted">{labels.blocked}</p>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {state === 'on' && <span className="bandeau b-noite">✓ {labels.enabled}</span>}
      <button type="button" className={state === 'on' ? 'btn-quiet btn-sm' : 'btn-secondary btn-sm'} disabled={busy} onClick={state === 'on' ? turnOff : turnOn}>{state === 'on' ? labels.off : labels.on}</button>
    </div>
  );
}
