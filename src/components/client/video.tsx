'use client';
import { useTransition, useState } from 'react';
import { markSequence } from '@/app/actions/learn';

export function WatchedButton({ id, done, labels }: { id: string; done: boolean; labels: { mark: string; watched: string } }) {
  const [v, setV] = useState(done);
  const [p, start] = useTransition();
  return (
    <button className={v ? 'btn-quiet btn-sm' : 'btn-secondary btn-sm'} disabled={p} onClick={() => start(async () => { await markSequence(id, !v); setV(!v); })}>
      {v ? `✓ ${labels.watched}` : labels.mark}
    </button>
  );
}

/** Leitor leve: sem pré-carregamento (poupa dados); marca como visto no fim. */
export function Player({ id, src, poster }: { id: string; src: string; poster?: string | null }) {
  return (
    <video
      key={src}
      className="aspect-video w-full rounded-2xl bg-noite"
      controls
      preload="none"
      playsInline
      poster={poster ?? undefined}
      onEnded={() => markSequence(id, true)}
      controlsList="nodownload"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
