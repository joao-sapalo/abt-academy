'use client';
import { useEffect, useState } from 'react';
import { VideoPlayer } from './video';
import type { PlayerLabels } from '@/lib/labels';

export function SwRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return null;
}

export function OfflineBanner({ text }: { text: string }) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const up = () => setOff(!navigator.onLine);
    up();
    window.addEventListener('online', up);
    window.addEventListener('offline', up);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', up); };
  }, []);
  if (!off) return null;
  return <div className="bg-noite px-4 py-2 text-center text-sm font-bold text-areia" role="status">{text}</div>;
}

type Saved = { url: string; title: string; mb?: number; at: number };
const KEY = 'abt-offline-videos';
export function readSaved(): Saved[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
function writeSaved(v: Saved[]) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

export function SaveOffline({ url, title, mb, labels }: { url: string; title: string; mb?: number; labels: { save: string; saved: string; remove: string } }) {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  useEffect(() => {
    if (readSaved().some((s) => s.url === url)) setState('saved');
    const onMsg = (e: MessageEvent) => {
      if (e.data?.url !== url) return;
      if (e.data.type === 'video-saved') { writeSaved([...readSaved().filter((s) => s.url !== url), { url, title, mb, at: Date.now() }]); setState('saved'); }
      if (e.data.type === 'video-error') setState('error');
      if (e.data.type === 'video-removed') { writeSaved(readSaved().filter((s) => s.url !== url)); setState('idle'); }
    };
    navigator.serviceWorker?.addEventListener('message', onMsg);
    return () => navigator.serviceWorker?.removeEventListener('message', onMsg);
  }, [url, title, mb]);
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker?.controller : null;
  if (state === 'saved')
    return (
      <button className="btn-quiet btn-sm" onClick={() => sw?.postMessage({ type: 'remove-video', url })}>
        ✓ {labels.saved} · {labels.remove}
      </button>
    );
  return (
    <button className="btn-quiet btn-sm" disabled={state === 'saving' || !sw} onClick={() => { setState('saving'); sw?.postMessage({ type: 'save-video', url }); }}>
      {state === 'saving' ? '…' : labels.save}{state === 'error' ? ' — erro' : ''}
    </button>
  );
}

export function OfflineList({ labels, player }: { labels: { none: string; remove: string }; player: PlayerLabels }) {
  const [items, setItems] = useState<Saved[]>([]);
  useEffect(() => setItems(readSaved()), []);
  if (!items.length) return <p className="muted">{labels.none}</p>;
  return (
    <ul className="divide-y divide-filete">
      {items.map((s) => (
        <li key={s.url} className="flex items-center justify-between gap-3 py-3">
          <div>
            <p className="font-bold">{s.title}</p>
            {s.mb ? <p className="text-sm muted">{s.mb} MB</p> : null}
            <VideoPlayer src={s.url} title={s.title} labels={player} className="mt-2 max-w-md" />
          </div>
          <button className="btn-quiet btn-sm" onClick={() => { navigator.serviceWorker?.controller?.postMessage({ type: 'remove-video', url: s.url }); writeSaved(readSaved().filter((x) => x.url !== s.url)); setItems(readSaved()); }}>
            {labels.remove}
          </button>
        </li>
      ))}
    </ul>
  );
}

// Evento não normalizado (Chrome/Android): só usamos prompt()
type InstallEvent = Event & { prompt: () => Promise<void> };

export function InstallPrompt({ label }: { label: string }) {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  if (!evt) return null;
  return <button className="btn-secondary" onClick={() => evt.prompt()}>{label}</button>;
}

/** Botão «Sair»: antes de terminar a sessão, apaga as páginas guardadas pelo modo offline (aparelhos partilhados). */
export function LogoutForm({ action, label, className, buttonClassName }: { action: () => Promise<void>; label: string; className?: string; buttonClassName: string }) {
  return (
    <form action={action} className={className} onSubmit={() => navigator.serviceWorker?.controller?.postMessage({ type: 'logout' })}>
      <button className={buttonClassName}>{label}</button>
    </form>
  );
}
