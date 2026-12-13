'use client';
import { useEffect, useState } from 'react';

// Moment de réussite : badge en losange + losanges qui tombent + légère vibration. Coupé si « réduire les animations ».
export function Celebrate({ show, title, sub, level = 'COMPETENCIA', onDone, character = true, quem = 'formadora' }: { quem?: 'formadora' | 'formador'; show: boolean; title: string; sub?: string; level?: 'CONCLUSAO' | 'COMPETENCIA' | 'EXCELENCIA'; onDone?: () => void; character?: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!show) return;
    setOpen(true);
    try { navigator.vibrate?.([40, 60, 40]); } catch {}
    const t = setTimeout(() => { setOpen(false); onDone?.(); }, 2600);
    return () => clearTimeout(t);
  }, [show, onDone]);
  if (!open) return null;
  const fill = { CONCLUSAO: '#111B2E', COMPETENCIA: '#1F7A5C', EXCELENCIA: '#E8642C' }[level];
  const colors = ['#1F7A5C', '#E8642C', '#F2E6D3', '#111B2E'];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-noite/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} role="status" aria-live="polite">
      <div className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden" aria-hidden>
        {Array.from({ length: 22 }).map((_, i) => (
          <span key={i} className="absolute -top-6 block h-3 w-3" style={{ left: `${(i * 37) % 100}%`, background: colors[i % 4], transform: 'rotate(45deg)', animation: `abt-fall ${1.6 + (i % 5) * 0.25}s ${(i % 7) * 0.08}s ease-in forwards`, ['--r' as string]: `${180 + i * 30}deg` }} />
        ))}
      </div>
      <div className="relative mx-6 rounded-3xl bg-papel px-8 py-7 text-center shadow-2xl" style={{ animation: 'abt-pop .45s ease-out both' }}>
        {character && <img src={`/personagens/${quem}-polegar.webp`} alt="" className="mx-auto -mt-20 mb-2 h-32 w-auto" />}
        <svg width={character ? 56 : 84} height={character ? 56 : 84} viewBox="0 0 100 100" className="mx-auto" aria-hidden>
          <rect x="18" y="18" width="64" height="64" rx="10" transform="rotate(45 50 50)" fill={fill} />
          <path d="M34 60 L50 44 L66 60" fill="none" stroke={level === 'EXCELENCIA' ? '#111B2E' : '#F2E6D3'} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="60" r="4" fill={level === 'EXCELENCIA' ? '#111B2E' : '#E8642C'} />
        </svg>
        <p className="mt-3 text-xl font-extrabold">{title}</p>
        {sub && <p className="mt-1 text-sm text-ardosia">{sub}</p>}
      </div>
    </div>
  );
}
