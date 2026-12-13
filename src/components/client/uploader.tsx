'use client';
import { useState, useTransition } from 'react';
import { uploadMedia } from '@/app/actions/admin';

export function Uploader() {
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [p, start] = useTransition();
  return (
    <form className="flex flex-wrap items-center gap-3 rounded-xl bg-areia p-3" action={(fd) => start(async () => { const r = await uploadMedia(fd); setUrl(r.url ?? null); setErr(r.error ?? null); })}>
      <input type="file" name="file" accept="video/mp4,video/webm,image/*,application/pdf" className="text-sm" />
      <button className="btn-quiet btn-sm" disabled={p}>{p ? 'A enviar…' : 'Enviar para o servidor'}</button>
      {url && <code className="select-all rounded bg-white px-2 py-1 text-xs">{url}</code>}
      {err && <span className="text-sm text-laranja-texto">{err}</span>}
    </form>
  );
}
