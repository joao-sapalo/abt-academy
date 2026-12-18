import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Imagem de partilha (Facebook, WhatsApp, LinkedIn, X): 1200×630, nas cores da ABT Academy.
export const OG_SIZE = { width: 1200, height: 630 };

let assets: Promise<{ logo: string; bold: Buffer; extra: Buffer; regular: Buffer }> | null = null;
function load() {
  assets ??= (async () => {
    const root = process.cwd();
    const [svg, bold, extra, regular] = await Promise.all([
      readFile(path.join(root, 'public/brand/abt-academy_dark.svg'), 'utf8'),
      readFile(path.join(root, 'assets/fonts/Montserrat-Bold.ttf')),
      readFile(path.join(root, 'assets/fonts/Montserrat-ExtraBold.ttf')),
      readFile(path.join(root, 'assets/fonts/Montserrat-Regular.ttf')),
    ]);
    return { logo: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, bold, extra, regular };
  })();
  return assets;
}

export async function brandImage({ eyebrow, title, subtitle, footer }: { eyebrow: string; title: string; subtitle?: string; footer: string }) {
  const a = await load();
  const size = title.length > 34 ? 56 : title.length > 18 ? 66 : 78;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#111B2E', color: '#F2E6D3', fontFamily: 'Montserrat', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: '#1F7A5C' }} />
        <div style={{ position: 'absolute', right: -120, bottom: -160, width: 520, height: 520, borderRadius: 260, background: '#1F7A5C', opacity: 0.35 }} />
        <div style={{ display: 'flex', flexDirection: 'column', padding: '64px 80px 56px 98px', height: '100%' }}>
          <img src={a.logo} width={252} height={80} alt="" style={{ marginBottom: 32 }} />
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: '#E8642C' }}>{eyebrow}</div>
            <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.05, marginTop: 18, maxWidth: 980 }}>{title}</div>
            {subtitle && <div style={{ fontSize: 28, fontWeight: 400, lineHeight: 1.35, marginTop: 20, maxWidth: 900, color: 'rgba(242,230,211,0.82)' }}>{subtitle}</div>}
          </div>
          <div style={{ display: 'flex', marginTop: 40, fontSize: 24, fontWeight: 700, color: '#F2E6D3' }}>{footer}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Montserrat', data: a.regular, weight: 400, style: 'normal' },
        { name: 'Montserrat', data: a.bold, weight: 700, style: 'normal' },
        { name: 'Montserrat', data: a.extra, weight: 800, style: 'normal' },
      ],
    },
  );
}

/** Texto simples (sem marcação), cortado numa palavra, para descrições de motores de busca. */
export function plain(text: string, max = 158) {
  const s = text.replace(/[*_#>`[\]]/g, '').replace(/\(https?:[^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length).replace(/[,.;:—-]+$/, '')}…`;
}
