import { readFileSync } from 'fs';
import path from 'path';

// Treillis ABT (charte, ch. 6) — géométrie des fichiers officiels 04_Treillis :
// points sur une grille carrée de pas M (centrés à M/2), diagonales à 45° passant à mi-chemin,
// diagonales 3 % de M, points de 13 % de M (diamètre). Texture : diagonales 15 %, points 30 %.
// Jamais sous du texte : le treillis occupe sa propre zone.

type Props = { m?: number; color?: string; intensity?: 'texture' | 'presence'; className?: string; id?: string };
export function Treillis({ m = 48, color = '#F2E6D3', intensity = 'texture', className = '', id = 'tr' }: Props) {
  const [lineOp, dotOp] = intensity === 'texture' ? [0.15, 0.3] : [0.3, 0.55];
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={id} width={m} height={m} patternUnits="userSpaceOnUse">
          <path d={`M${m / 2} 0 L${m} ${m / 2} L${m / 2} ${m} L0 ${m / 2} Z`} fill="none" stroke={color} strokeOpacity={lineOp} strokeWidth={Math.max(1, m * 0.03)} />
          <circle cx={m / 2} cy={m / 2} r={m * 0.065} fill={color} fillOpacity={dotOp} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Fenêtre de treillis officielle (Foundation, malachite) avec la ligne allumée, animée à l'ouverture (ch. 11). */
let traceSvg: string | null = null;
export function TraceWindow({ className = '' }: { className?: string }) {
  if (!traceSvg) {
    const raw = readFileSync(path.join(process.cwd(), 'src/brand/trace-allume.svg'), 'utf8');
    traceSvg = raw
      .replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" class="abt-trace" aria-hidden="true" ')
      .replace(/ width="1920" height="1080"/, ' width="100%" height="100%"')
      .replace('<path d="M997', '<path pathLength="1" class="abt-trace-line" d="M997')
      .replace(/<circle cx="(\d+)" cy="(\d+)" r="26.9" fill="#E8642C"\/>/, '<circle class="abt-trace-start" cx="$1" cy="$2" r="26.9" fill="#E8642C"/>')
      .replace(/<circle cx="(\d+)" cy="(\d+)" r="26.9" fill="#F2E6D3"\/>/g, '<circle class="abt-trace-dot" cx="$1" cy="$2" r="26.9" fill="#F2E6D3"/>');
  }
  return <div className={className} dangerouslySetInnerHTML={{ __html: traceSvg }} />;
}
