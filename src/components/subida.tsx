import Link from 'next/link';
import { Treillis } from './treillis';

// « Subida » : la progression du jeune dessinée comme une ligne qui monte dans le treillis.
// Combinaison « Programmes » de la charte : fond papier, treillis malachite, tracé malachite ; le point orange = la prochaine étape.
export type Step = { href: string; label: string; done: boolean; final?: boolean };

const PATTERN = [1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1];

export function Subida({ steps, current, m = 44, ariaLabel }: { steps: Step[]; current: number; m?: number; ariaLabel: string }) {
  const ys: number[] = [0];
  for (let i = 1; i < steps.length; i++) ys.push(ys[i - 1] + PATTERN[(i - 1) % PATTERN.length]);
  const top = Math.max(...ys);
  const W = (steps.length + 1) * m;
  const H = (top + 2) * m;
  const pt = (i: number) => [m / 2 + (i + 0.5) * m, H - m / 2 - ys[i] * m - m / 2] as const;
  const seg = (a: number, b: number) => `M${pt(a)[0]} ${pt(a)[1]} L${pt(b)[0]} ${pt(b)[1]}`;
  const lastDone = steps.reduce((acc, s, i) => (s.done ? i : acc), -1);
  return (
    <div className="relative overflow-hidden rounded-3xl border border-filete bg-papel">
      <Treillis m={m} color="#1F7A5C" id="subida-tr" />
      <svg viewBox={`0 0 ${W} ${H}`} className="relative block w-full" role="img" aria-label={ariaLabel}>
        {steps.slice(1).map((_, k) => {
          const i = k + 1;
          const lit = i <= Math.max(lastDone, 0) || (steps[i - 1].done && steps[i].done);
          return <path key={i} d={seg(i - 1, i)} stroke="#1F7A5C" strokeWidth={m * 0.15} strokeLinecap="round" strokeOpacity={lit ? 1 : 0.22} strokeDasharray={lit ? undefined : `${m * 0.12} ${m * 0.22}`} fill="none" />;
        })}
        {steps.map((s, i) => {
          const [x, y] = pt(i);
          const r = m * 0.34;
          const isCur = i === current;
          return (
            <Link key={i} href={s.href} aria-label={s.label}>
              {isCur && <circle cx={x} cy={y} r={r * 1.55} fill="#E8642C" opacity={0.18}><animate attributeName="r" values={`${r * 1.2};${r * 1.7};${r * 1.2}`} dur="2.4s" repeatCount="indefinite" /></circle>}
              {s.final ? (
                <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={r * 0.25} transform={`rotate(45 ${x} ${y})`} fill={s.done ? '#1F7A5C' : '#111B2E'} />
              ) : (
                <circle cx={x} cy={y} r={r} fill={s.done ? '#1F7A5C' : isCur ? '#E8642C' : '#FFFFFF'} stroke={s.done || isCur ? 'none' : '#1F7A5C'} strokeWidth={m * 0.06} />
              )}
              {s.done && !s.final ? (
                <path d={`M${x - r * 0.4} ${y} l${r * 0.28} ${r * 0.3} l${r * 0.5} -${r * 0.55}`} stroke="#F2E6D3" strokeWidth={m * 0.07} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={m * 0.34} fontWeight={800} fill={s.final ? '#F2E6D3' : isCur ? '#111B2E' : '#1F7A5C'} fontFamily="var(--font-montserrat), Montserrat, sans-serif">
                  {s.final ? 'PF' : i + 1}
                </text>
              )}
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
