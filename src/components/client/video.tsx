'use client';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { markSequence, saveVideoProgress } from '@/app/actions/learn';
import type { PlayerLabels } from '@/lib/labels';

export function WatchedButton({ id, done, labels }: { id: string; done: boolean; labels: { mark: string; watched: string } }) {
  const [v, setV] = useState(done);
  const [p, start] = useTransition();
  return (
    <button className={v ? 'btn-quiet btn-sm' : 'btn-secondary btn-sm'} disabled={p} onClick={() => start(async () => { await markSequence(id, !v); setV(!v); })}>
      {v ? `✓ ${labels.watched}` : labels.mark}
    </button>
  );
}

/**
 * Vídeo de uma sequência de módulo. O progresso vai para o servidor (retoma noutro aparelho)
 * e o vídeo fica visto quando 90% dos segundos foram realmente vistos.
 */
export function Player({ id, src, poster, title, labels, resumeAt = 0, done = false }: { id: string; src: string; poster?: string | null; title?: string; labels: PlayerLabels; resumeAt?: number; done?: boolean }) {
  const router = useRouter();
  const wasDone = useRef(done);
  const save = useCallback(async (pos: number, dur: number, map: string) => {
    const r = await saveVideoProgress(id, pos, dur, map).catch(() => null);
    if (r?.completed && !wasDone.current) { wasDone.current = true; router.refresh(); }
  }, [id, router]);
  return <VideoPlayer key={src} src={src} poster={poster} title={title} labels={labels} tracking={{ resumeAt, save }} />;
}

type Tracking = { resumeAt: number; save: (positionSec: number, durationSec: number, watchedMap: string) => Promise<void> };

const toB64 = (m: Uint8Array) => { let x = ''; for (const b of m) x += String.fromCharCode(b); return btoa(x); };

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
};

function Glyph({ d, className = 'h-5 w-5' }: { d: React.ReactNode; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>{d}</svg>;
}
const G = {
  play: <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />,
  pause: <><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></>,
  back: <><path d="M5.1 8.5A8 8 0 1 1 4 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M2.6 4.6 3.4 10l5.2-1.5Z" /><text x="12.6" y="15.6" textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily="var(--font-montserrat), sans-serif">10</text></>,
  fwd: <><path d="M18.9 8.5A8 8 0 1 0 20 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M21.4 4.6 20.6 10l-5.2-1.5Z" /><text x="11.4" y="15.6" textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily="var(--font-montserrat), sans-serif">10</text></>,
  vol: <path d="M4 9h3l5-4v14l-5-4H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z" />,
  mute: <path d="M4 9h3l5-4v14l-5-4H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Zm11.3.3 1.4-1.4L19 10.2l2.3-2.3 1.4 1.4-2.3 2.3 2.3 2.3-1.4 1.4-2.3-2.3-2.3 2.3-1.4-1.4 2.3-2.3Z" />,
  full: <path d="M4 4h6v2H6v4H4V4Zm10 0h6v6h-2V6h-4V4ZM4 14h2v4h4v2H4v-6Zm14 0h2v6h-6v-2h4v-4Z" />,
  exit: <path d="M8 4h2v6H4V8h4V4Zm6 0h2v4h4v2h-6V4ZM4 14h6v6H8v-4H4v-2Zm10 0h6v2h-4v4h-2v-6Z" />,
  replay: <path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8Z" />,
  check: <path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" />,
};

/**
 * Leitor de vídeo da ABT Academy: controlos próprios nas cores da marca, grandes para o dedo.
 * Sem pré-carregamento (poupa dados) até o jovem carregar em «Ver vídeo». Retoma onde parou (guardado no aparelho).
 * Teclado: espaço/K pausa, ←/→ 10 s, M som, F ecrã inteiro. Toque duplo à esquerda/direita: ±10 s.
 */
export function VideoPlayer({ src, poster, title, labels, onEnded, tracking, className = '' }: { src: string; poster?: string | null; title?: string; labels: PlayerLabels; onEnded?: () => void; tracking?: Tracking; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [full, setFull] = useState(false);
  const [show, setShow] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [flash, setFlash] = useState<'back' | 'fwd' | null>(null);
  const key = `abt-video-pos:${src}`;
  // Segundos realmente vistos nesta sessão (1 bit por segundo); um salto na barra não marca nada
  const seen = useRef<Uint8Array | null>(null);
  const lastSec = useRef<number | null>(null);
  const sendProgress = useCallback(() => {
    const v = vid.current;
    if (!tracking || !v || !seen.current || !Number.isFinite(v.duration)) return;
    void tracking.save(Math.floor(v.currentTime), Math.round(v.duration), toB64(seen.current));
  }, [tracking]);
  const markSeen = (t: number) => {
    const m = seen.current;
    const cur = Math.floor(t);
    const last = lastSec.current;
    if (m && last !== null && cur >= last && cur - last <= 2) {
      for (let s = last; s <= cur; s++) if (s >> 3 < m.length) m[s >> 3] |= 1 << (s & 7);
    }
    lastSec.current = cur;
  };

  const poke = useCallback(() => {
    setShow(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (vid.current && !vid.current.paused) setShow(false); }, 2800);
  }, []);

  const play = () => {
    const v = vid.current;
    if (!v) return;
    setStarted(true);
    setFailed(false);
    if (ended) { v.currentTime = 0; setEnded(false); }
    v.play().catch(() => undefined);
  };
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) play(); else v.pause(); poke(); };
  const seekBy = (s: number) => {
    const v = vid.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + s), v.duration || v.currentTime + s);
    setFlash(s < 0 ? 'back' : 'fwd');
    setTimeout(() => setFlash(null), 450);
    poke();
  };
  const toggleFull = () => {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const v = vid.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else if (el?.requestFullscreen) el.requestFullscreen().catch(() => undefined);
    else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else v?.webkitEnterFullscreen?.(); // iPhone: só o próprio vídeo pode ir para ecrã inteiro
  };
  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    if (vid.current) vid.current.playbackRate = next;
    poke();
  };

  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => { document.removeEventListener('fullscreenchange', f); clearTimeout(hideTimer.current); };
  }, []);

  // Posição guardada a cada 5 s no aparelho; com sessão, também no servidor a cada 15 s
  useEffect(() => {
    if (!playing) return;
    let n = 0;
    const id = setInterval(() => {
      const v = vid.current;
      if (v && v.currentTime > 5) localStorage.setItem(key, String(Math.floor(v.currentTime)));
      if (++n % 3 === 0) sendProgress();
    }, 5000);
    return () => clearInterval(id);
  }, [playing, key, sendProgress]);

  // Ao sair da página ou mudar de aplicação, guarda onde parou
  useEffect(() => {
    if (!tracking) return;
    const f = () => { if (document.visibilityState === 'hidden' && vid.current && !vid.current.paused) sendProgress(); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [tracking, sendProgress]);

  const onMeta = () => {
    const v = vid.current;
    if (!v) return;
    setDur(v.duration);
    if (Number.isFinite(v.duration)) seen.current = new Uint8Array(Math.ceil(v.duration / 8));
    const saved = tracking && tracking.resumeAt > 0 ? tracking.resumeAt : Number(localStorage.getItem(key) || 0);
    if (saved > 10 && saved < v.duration - 15) {
      v.currentTime = saved;
      setToast(labels.resumedAt.replace('{time}', fmt(saved)));
      setTimeout(() => setToast(null), 5000);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    const tag = (e.target as HTMLElement).tagName;
    // Botões tratam o espaço sozinhos; a barra de posição trata as setas
    if ((tag === 'BUTTON' && (k === ' ' || k === 'enter')) || (tag === 'INPUT' && k.startsWith('arrow'))) return;
    if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
    else if (k === 'arrowleft' || k === 'j') { e.preventDefault(); seekBy(-10); }
    else if (k === 'arrowright' || k === 'l') { e.preventDefault(); seekBy(10); }
    else if (k === 'm') { const v = vid.current; if (v) { v.muted = !v.muted; setMuted(v.muted); } }
    else if (k === 'f') toggleFull();
  };

  // Rato: clique = pausa/continua. Toque: um toque mostra ou esconde os controlos; toque duplo nos lados = ±10 s
  const lastTap = useRef(0);
  const onSurface = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: none)').matches) { toggle(); return; }
    const now = Date.now();
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (now - lastTap.current < 320 && (x < 0.35 || x > 0.65)) { seekBy(x < 0.35 ? -10 : 10); lastTap.current = 0; return; }
    lastTap.current = now;
    if (show && playing) { setShow(false); clearTimeout(hideTimer.current); } else poke();
  };

  const pct = dur ? (time / dur) * 100 : 0;
  const buf = dur ? (buffered / dur) * 100 : 0;
  const visible = show || !playing;

  return (
    <div
      ref={wrap}
      className={`group relative aspect-video w-full overflow-hidden rounded-2xl bg-noite text-white shadow-lg ring-1 ring-black/5 focus:outline-none focus-visible:ring-4 focus-visible:ring-malaquite/60 [&:fullscreen]:rounded-none ${className}`}
      tabIndex={0}
      onKeyDown={onKey}
      onMouseMove={poke}
      onMouseLeave={() => playing && setShow(false)}
      aria-label={title}
    >
      <video
        ref={vid}
        src={src}
        poster={poster ?? undefined}
        preload="none"
        playsInline
        className="h-full w-full bg-black object-contain"
        onPlay={() => { setPlaying(true); setEnded(false); poke(); }}
        onPause={() => { setPlaying(false); setShow(true); sendProgress(); }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onLoadedMetadata={onMeta}
        onTimeUpdate={(e) => { setTime(e.currentTarget.currentTime); if (!e.currentTarget.paused) markSeen(e.currentTarget.currentTime); }}
        onSeeking={() => { lastSec.current = null; }}
        onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuffered(b.end(b.length - 1)); }}
        onEnded={() => { setEnded(true); setPlaying(false); setShow(true); localStorage.removeItem(key); sendProgress(); onEnded?.(); }}
        onError={() => { setFailed(true); setWaiting(false); }}
      />

      {/* Superfície de toque (por baixo dos controlos) */}
      {started && !ended && !failed && <div className="absolute inset-0" onClick={onSurface} aria-hidden />}

      {/* Capa antes de começar */}
      {!started && (
        <button type="button" onClick={play} className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-noite/90 via-noite/40 to-noite/10 text-left" aria-label={labels.play}>
          {!poster && <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(31,122,92,.45),transparent_60%),radial-gradient(ellipse_at_80%_90%,rgba(232,100,44,.25),transparent_55%)]" />}
          <span className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-malaquite shadow-[0_10px_40px_rgba(31,122,92,.55)] ring-8 ring-white/10 transition duration-300 group-hover:scale-105 sm:h-24 sm:w-24`}>
            <Glyph d={G.play} className="ml-1.5 h-9 w-9 text-areia sm:h-11 sm:w-11" />
          </span>
          <span className="relative hidden rounded-full bg-black/35 px-4 py-1.5 text-sm font-bold tracking-wide text-areia backdrop-blur-sm sm:inline-block">{labels.play}</span>
          {title && <span className="absolute bottom-4 left-5 right-5 line-clamp-2 text-base font-extrabold text-white drop-shadow sm:bottom-6 sm:left-7 sm:text-xl">{title}</span>}
        </button>
      )}

      {/* A carregar */}
      {started && waiting && !failed && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" role="status" aria-label={labels.loading}>
          <span className="h-14 w-14 animate-spin rounded-full border-4 border-white/20 border-t-malaquite" />
        </div>
      )}

      {/* ±10 s */}
      {flash && (
        <div className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${flash === 'back' ? 'left-[12%]' : 'right-[12%]'} flex h-16 w-16 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm`}>
          <Glyph d={flash === 'back' ? G.back : G.fwd} className="h-8 w-8" />
        </div>
      )}

      {/* Pausa a meio: botão central */}
      {started && !playing && !ended && !waiting && !failed && (
        <button type="button" onClick={play} className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-malaquite/95 shadow-xl ring-8 ring-white/10 transition hover:scale-105 sm:h-20 sm:w-20" aria-label={labels.resume}>
          <Glyph d={G.play} className="ml-1 h-8 w-8 text-areia sm:h-9 sm:w-9" />
        </button>
      )}

      {/* Fim */}
      {ended && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-noite/85 backdrop-blur-[2px]">
          <span className="flex items-center gap-2 rounded-full bg-malaquite px-4 py-2 text-sm font-bold text-areia"><Glyph d={G.check} className="h-5 w-5" />{labels.done}</span>
          <button type="button" onClick={play} className="flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 font-bold text-white transition hover:bg-white/10">
            <Glyph d={G.replay} className="h-5 w-5" />{labels.replay}
          </button>
        </div>
      )}

      {/* Erro */}
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-noite/90 p-6 text-center">
          <p className="max-w-sm text-sm font-medium text-areia">{labels.error}</p>
          <button type="button" onClick={() => { vid.current?.load(); play(); }} className="rounded-full bg-malaquite px-5 py-2.5 font-bold text-areia">{labels.retry}</button>
        </div>
      )}

      {/* Aviso de retoma */}
      {toast && (
        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black/60 py-1.5 pl-4 pr-1.5 text-sm font-medium backdrop-blur-md">
          {toast}
          <button type="button" className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold hover:bg-white/25" onClick={() => { if (vid.current) vid.current.currentTime = 0; setToast(null); localStorage.removeItem(key); }}>{labels.restart}</button>
        </div>
      )}

      {/* Barra de controlos */}
      {started && !failed && (
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-3 pb-1.5 pt-10 sm:pt-16 transition-opacity duration-300 sm:px-4 sm:pb-3 ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
          <div className="abt-seek relative h-5" style={{ '--pct': `${pct}%`, '--buf': `${buf}%` } as React.CSSProperties}>
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-[height] group-hover:h-2">
              <div className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${buf}%` }} />
              <div className="absolute inset-y-0 left-0 rounded-full bg-malaquite" style={{ width: `${pct}%` }} />
            </div>
            <input
              type="range"
              min={0}
              max={dur || 0}
              step={0.1}
              value={time}
              aria-label={labels.seek}
              aria-valuetext={`${fmt(time)} / ${fmt(dur)}`}
              onChange={(e) => { const v = vid.current; if (v) { v.currentTime = Number(e.target.value); setTime(v.currentTime); } poke(); }}
              className="abt-seek-input absolute inset-0 h-full w-full cursor-pointer"
            />
          </div>
          <div className="mt-1 flex items-center gap-1 sm:gap-2">
            <Btn onClick={toggle} label={playing ? labels.pause : labels.play}><Glyph d={playing ? G.pause : G.play} className="h-6 w-6" /></Btn>
            <Btn onClick={() => seekBy(-10)} label={labels.back10}><Glyph d={G.back} className="h-6 w-6" /></Btn>
            <Btn onClick={() => seekBy(10)} label={labels.fwd10}><Glyph d={G.fwd} className="h-6 w-6" /></Btn>
            <Btn onClick={() => { const v = vid.current; if (v) { v.muted = !v.muted; setMuted(v.muted); } }} label={muted ? labels.unmute : labels.mute} className="hidden sm:flex"><Glyph d={muted ? G.mute : G.vol} className="h-6 w-6" /></Btn>
            <span className="ml-1 select-none whitespace-nowrap text-xs font-bold tabular-nums text-white/90 sm:text-sm">{fmt(time)} <span className="text-white/50">/ {fmt(dur)}</span></span>
            <span className="flex-1" />
            <button type="button" onClick={cycleSpeed} className="min-w-[3.25rem] rounded-full bg-white/15 px-2.5 py-1 text-xs font-extrabold tabular-nums transition hover:bg-white/25" aria-label={`${labels.speed}: ${speed}×`} title={labels.speed}>
              {speed}×
            </button>
            <Btn onClick={toggleFull} label={full ? labels.exitFullscreen : labels.fullscreen}><Glyph d={full ? G.exit : G.full} className="h-6 w-6" /></Btn>
          </div>
        </div>
      )}
    </div>
  );
}

function Btn({ onClick, label, children, className = '' }: { onClick: () => void; label: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-95 ${className}`}>
      {children}
    </button>
  );
}
