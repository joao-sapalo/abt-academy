'use client';
import { useEffect, useRef, useState } from 'react';

export type Slide = { kind: 'hook' | 'text' | 'list' | 'process' | 'end'; eyebrow: string; title?: string; body?: string; items?: string[] };

/** Introduction du module en format « story » : on fait défiler les écrans, barres de progression en haut. */
export function StoryIntro({ slides, startHref, L, quem = 'formadora' }: { slides: Slide[]; startHref: string; L: { start: string; hint: string }; quem?: 'formadora' | 'formador' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  const go = (n: number) => { const el = ref.current; if (!el) return; const k = Math.max(0, Math.min(slides.length - 1, n)); el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' }); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  const bg = ['bg-malaquite text-areia', 'bg-noite text-areia', 'bg-areia text-noite', 'bg-papel text-noite border border-filete', 'bg-malaquite text-areia'];
  return (
    <div className="relative overflow-hidden rounded-3xl">
      <div className="absolute inset-x-4 top-4 z-10 flex gap-1.5" aria-hidden>
        {slides.map((_, k) => <span key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"><span className="block h-full rounded-full bg-current transition-all duration-500" style={{ width: k <= i ? '100%' : '0%', color: i % 5 === 2 || i % 5 === 3 ? '#1F7A5C' : '#F2E6D3' }} /></span>)}
      </div>
      <div ref={ref} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" tabIndex={0} aria-roledescription="carrossel">
        {slides.map((s, k) => (
          <section key={k} className={`relative flex min-h-[64vh] w-full shrink-0 snap-center flex-col justify-end p-6 pb-8 pt-12 sm:min-h-[440px] sm:p-10 ${bg[k % 5]}`} aria-label={`${k + 1}/${slides.length}`}>
            <p className="text-xs font-bold uppercase tracking-[0.16em] opacity-80">{s.eyebrow}</p>
            {s.title && <h2 className={`mt-3 font-extrabold leading-[1.1] tracking-tight ${s.kind === 'hook' ? 'text-[1.7rem] sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>{s.title}</h2>}
            {s.body && <p className="mt-3 max-w-xl text-lg opacity-90">{s.body}</p>}
            {s.kind === 'list' && <ul className="mt-4 space-y-2">{s.items?.map((x) => <li key={x} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-laranja" />{x}</li>)}</ul>}
            {s.kind === 'process' && <ol className="mt-4 flex flex-wrap gap-2">{s.items?.map((x, n) => <li key={x} className="rounded-full bg-noite px-3 py-1.5 text-sm font-bold text-areia">{n + 1}. {x}</li>)}</ol>}
            {s.kind === 'hook' && <img src={`/personagens/${quem}-explica.webp`} alt="" className="absolute right-4 top-12 h-28 w-auto sm:h-40" />}
            {s.kind === 'end' && <img src={`/personagens/${quem}-polegar.webp`} alt="" className="absolute right-4 top-12 h-28 w-auto sm:h-40" />}
            {s.kind === 'end' && <a href={startHref} className="btn-primary mt-6 self-start">{L.start} →</a>}
          </section>
        ))}
      </div>
      <button className="absolute inset-y-0 left-0 z-[5] w-1/4" aria-label="Anterior" onClick={() => go(i - 1)} />
      <button className="absolute inset-y-0 right-0 z-[5] w-1/4" aria-label="Seguinte" onClick={() => go(i + 1)} />
      <p className="mt-2 text-center text-xs text-ardosia">{L.hint}</p>
    </div>
  );
}
