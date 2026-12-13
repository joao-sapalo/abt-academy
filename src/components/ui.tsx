import Link from 'next/link';
import type { ReactNode } from 'react';

type LogoVariant = 'light' | 'dark' | 'malachite';
/** Logótipo oficial (ficheiros da charte). light = fundo claro, dark = fundo escuro. */
export function Logo({ variant = 'light', className = 'h-9 w-auto' }: { variant?: LogoVariant; className?: string }) {
  return <img src={`/brand/abt-academy_${variant}.svg`} alt="ABT Academy" className={className} width={176} height={56} />;
}
export function FoundationLogo({ variant = 'light', className = 'h-8 w-auto' }: { variant?: LogoVariant; className?: string }) {
  return <img src={`/brand/abt-foundation_${variant}.svg`} alt="ABT Foundation" className={className} width={180} height={50} />;
}
export function Symbol({ className = 'h-8 w-auto' }: { className?: string }) {
  return <img src="/brand/abt-academy_symbole_clair.svg" alt="" aria-hidden className={className} />;
}

export function Bandeau({ children, tone = 'malaquite', className = '' }: { children: ReactNode; tone?: 'noite' | 'malaquite' | 'areia' | 'laranja' | 'filete'; className?: string }) {
  return <span className={`bandeau b-${tone} ${className}`}>{children}</span>;
}

const LEVEL_TONE = { CONCLUSAO: 'noite', COMPETENCIA: 'malaquite', EXCELENCIA: 'laranja' } as const;
export function LevelBandeau({ level, label }: { level: keyof typeof LEVEL_TONE; label: string }) {
  return <Bandeau tone={LEVEL_TONE[level]}>{label}</Bandeau>;
}

/** Badge digital em losango (certificados). */
export function DiamondBadge({ level, size = 64 }: { level: 'CONCLUSAO' | 'COMPETENCIA' | 'EXCELENCIA'; size?: number }) {
  const fill = { CONCLUSAO: '#111B2E', COMPETENCIA: '#1F7A5C', EXCELENCIA: '#E8642C' }[level];
  const ink = level === 'EXCELENCIA' ? '#111B2E' : '#F2E6D3';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <rect x="18" y="18" width="64" height="64" rx="10" transform="rotate(45 50 50)" fill={fill} />
      <path d="M34 60 L50 44 L66 60" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="60" r="4" fill={level === 'EXCELENCIA' ? '#111B2E' : '#E8642C'} />
    </svg>
  );
}

export function Progress({ value, label, tone = 'malaquite' }: { value: number; label?: string; tone?: 'malaquite' | 'noite' }) {
  return (
    <div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-areia" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={`h-full rounded-full ${tone === 'malaquite' ? 'bg-malaquite' : 'bg-noite'}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

// Pictogramas dos percursos (traço simples, sem cor própria)
const ICONS: Record<string, ReactNode> = {
  ia: (<><rect x="7" y="7" width="18" height="18" rx="4" /><path d="M12 3v4M20 3v4M12 25v4M20 25v4M3 12h4M3 20h4M25 12h4M25 20h4" /><path d="M12.5 19.5 16 12l3.5 7.5M13.6 17h4.8" /></>),
  redes: (<><path d="M5 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H8a3 3 0 0 1-3-3Z" /><path d="M23 12h1a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1v3l-4-3h-4" /></>),
  design: (<><path d="M6 26 8 19 21 6a2.8 2.8 0 0 1 4 4L12 23Z" /><path d="M18 9l4 4" /><circle cx="25" cy="25" r="2.5" /></>),
  atendimento: (<><path d="M6 17v-3a10 10 0 0 1 20 0v3" /><rect x="4" y="16" width="5" height="8" rx="2" /><rect x="23" y="16" width="5" height="8" rx="2" /><path d="M26 24c0 3-3 4-7 4" /></>),
  administrativo: (<><rect x="6" y="4" width="20" height="24" rx="3" /><path d="M11 11h10M11 16h10M11 21h6" /></>),
  dados: (<><path d="M5 27h22" /><rect x="7" y="16" width="4" height="9" /><rect x="14" y="10" width="4" height="15" /><rect x="21" y="5" width="4" height="20" /></>),
  web: (<><rect x="3" y="6" width="26" height="20" rx="3" /><path d="M3 11h26M12 16l-3 3 3 3M20 16l3 3-3 3" /></>),
  python: (<><path d="m11 10-6 6 6 6M21 10l6 6-6 6M18 7l-4 18" /></>),
  empreendedorismo: (<><path d="M5 25 13 15l5 5 9-12" /><path d="M21 8h6v6" /></>),
};
export function TrackIcon({ name, className = 'h-8 w-8' }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name] ?? ICONS.ia}
    </svg>
  );
}

const UI: Record<string, ReactNode> = {
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  check: <path d="M5 12.5 10 17l9-10" />,
  download: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />,
  home: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  book: <path d="M5 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H5zM19 5h-3a2 2 0 0 0-2 2" />,
  kit: <><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M9 7V5h6v2M4 12h16" /></>,
  award: <><path d="m12 3 7 7-7 7-7-7z" /><path d="M9 18l-1 3M15 18l1 3" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  back: <path d="M19 12H5m5-5-5 5 5 5" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  wifi: <path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01" />,
  chart: <path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  qr: <><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
};
export function Icon({ name, className = 'h-5 w-5' }: { name: keyof typeof UI | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {UI[name]}
    </svg>
  );
}

export function PageTitle({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 sm:mb-8">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="h2">{title}</h1>
      {lead && <p className="mt-2 max-w-2xl text-ardosia">{lead}</p>}
      {children}
    </div>
  );
}

export function ButtonLink({ href, children, variant = 'primary', className = '' }: { href: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'quiet' | 'on-dark'; className?: string }) {
  return (
    <Link href={href} className={`btn-${variant} ${className}`}>
      {children}
    </Link>
  );
}

/** Texto simples com parágrafos, listas "- " e negrito **x** (sem HTML vindo do utilizador). */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text.replace(/^(#{1,4} .+)$/gm, '\n$1\n').trim().split(/\n{2,}/);
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>));
  return (
    <div className={`prose-abt ${className}`}>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-•]\s/.test(l)))
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-•]\s/, ''))}</li>)}</ul>;
        if (lines.every((l) => /^\s*\d+[.)]\s/.test(l)))
          return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*\d+[.)]\s/, ''))}</li>)}</ol>;
        if (b.startsWith('> ')) return <blockquote key={i}>{inline(b.replace(/^> /gm, ''))}</blockquote>;
        if (lines.length > 1 && lines.every((l) => l.trim().startsWith('|'))) {
          const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
          const rows = lines.filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map(cells);
          return (
            <div key={i} className="mb-3 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead><tr>{rows[0].map((c, j) => <th key={j} className="border border-filete bg-papel px-2 py-1.5 text-left font-bold">{inline(c)}</th>)}</tr></thead>
                <tbody>{rows.slice(1).map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} className="border border-filete px-2 py-1.5 align-top">{inline(c)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        if (/^#{1,2} /.test(b) && lines.length === 1) return <h3 key={i}>{b.replace(/^#{1,2} /, '')}</h3>;
        if (b.startsWith('#### ')) return <h4 key={i} className="mb-1 mt-4 font-extrabold">{b.slice(5)}</h4>;
        if (b.startsWith('### ')) return <h3 key={i}>{b.slice(4)}</h3>;
        return <p key={i}>{lines.map((l, j) => <span key={j}>{inline(l)}{j < lines.length - 1 && <br />}</span>)}</p>;
      })}
    </div>
  );
}
