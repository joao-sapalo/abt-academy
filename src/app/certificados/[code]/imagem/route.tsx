import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { tr } from '@/lib/content';

export const runtime = 'nodejs';
const LV = { CONCLUSAO: ['CONCLUSÃO', '#111B2E', '#F2E6D3'], COMPETENCIA: ['COMPETÊNCIA', '#F2E6D3', '#1F7A5C'], EXCELENCIA: ['EXCELÊNCIA', '#E8642C', '#111B2E'] } as const;

// Image 9:16 à partager sur les réseaux (story), aux couleurs de la charte.
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const u = await currentUser();
  const c = await db.certificate.findUnique({ where: { code }, include: { track: true } });
  if (!c || !u || c.userId !== u.id || c.revokedAt) return new Response('Não encontrado', { status: 404 });
  const a = (p: string) => readFile(path.join(process.cwd(), 'assets', p));
  const [bold, xbold, logo] = await Promise.all([a('fonts/Montserrat-Bold.ttf'), a('fonts/Montserrat-ExtraBold.ttf'), a('pdf/academy-malachite.png')]);
  const [label, bg, ink] = LV[c.level];
  const host = (process.env.APP_URL || '').replace(/^https?:\/\//, '');
  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', background: '#1F7A5C', color: '#F2E6D3', padding: 96, fontFamily: 'Montserrat' }}>
        <img src={`data:image/png;base64,${logo.toString('base64')}`} width={560} height={178} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignSelf: 'flex-start', background: bg, color: ink, fontSize: 34, fontWeight: 700, letterSpacing: 6, padding: '10px 22px' }}>{`CERTIFICADO DE ${label}`}</div>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, marginTop: 48 }}>{c.holderName}</div>
          <div style={{ fontSize: 44, fontWeight: 700, marginTop: 28, opacity: 0.9 }}>{tr(c.track.title, 'pt')}</div>
          <div style={{ display: 'flex', width: 140, height: 140, marginTop: 72, background: bg, transform: 'rotate(45deg)', borderRadius: 20 }} />
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', fontSize: 30, fontWeight: 700, justifyContent: 'space-between' }}>
          <span>{`Verificar: ${host}/v/${c.code}`}</span>
        </div>
        <div style={{ display: 'flex', fontSize: 26, letterSpacing: 5, marginTop: 18, opacity: 0.8 }}>UM PROGRAMA ABT FOUNDATION</div>
      </div>
    ),
    { width: 1080, height: 1920, fonts: [{ name: 'Montserrat', data: bold, weight: 700 }, { name: 'Montserrat', data: xbold, weight: 800 }], headers: { 'Content-Disposition': `attachment; filename="ABT-Academy-${c.code}.png"` } },
  );
}
