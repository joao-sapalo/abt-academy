import 'server-only';
import { readFile } from 'fs/promises';
import path from 'path';
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import QRCode from 'qrcode';
import type { Certificate, Track } from '@prisma/client';
import { tr } from './content';
import { appUrl } from './validate';

const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = { noite: hex('#111B2E'), areia: hex('#F2E6D3'), papel: hex('#FBF7F0'), malaquite: hex('#1F7A5C'), laranja: hex('#E8642C'), ardosia: hex('#3A4250'), filete: hex('#E1D9CA') };
const LEVEL = {
  CONCLUSAO: { label: 'CONCLUSÃO', color: C.noite, ink: C.areia, text: 'concluiu o percurso' },
  COMPETENCIA: { label: 'COMPETÊNCIA', color: C.malaquite, ink: C.areia, text: 'demonstrou as competências do percurso' },
  EXCELENCIA: { label: 'EXCELÊNCIA', color: C.laranja, ink: C.noite, text: 'distinguiu-se pela excelência do projeto final no percurso' },
} as const;

const asset = (p: string) => readFile(path.join(process.cwd(), 'assets', p));

/** Certificado A4 paisagem com código QR de verificação (charte ABT Academy). */
export async function certificatePdf(cert: Certificate & { track: Track }) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Certificado ABT Academy — ${cert.code}`);
  doc.setAuthor('ABT Foundation');
  const [reg, bold, xbold] = await Promise.all(['Regular', 'Bold', 'ExtraBold'].map(async (w) => doc.embedFont(await asset(`fonts/Montserrat-${w}.ttf`), { subset: true })));
  const academy = await doc.embedPng(await asset('pdf/academy-light.png'));
  const foundation = await doc.embedPng(await asset('pdf/foundation-light.png'));

  const W = 842, H = 595;
  const page = doc.addPage([W, H]);
  const lv = LEVEL[cert.level];
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C.papel });
  page.drawRectangle({ x: 0, y: 0, width: 14, height: H, color: lv.color });
  page.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: C.filete, borderWidth: 1 });

  const lw = 210;
  page.drawImage(academy, { x: 60, y: H - 60 - lw * (academy.height / academy.width), width: lw, height: lw * (academy.height / academy.width) });

  // Bandeau do nível
  const label = `CERTIFICADO DE ${lv.label}`;
  const fs = 11, padX = 10, tw = bold.widthOfTextAtSize(label, fs) + label.length * 1.5;
  page.drawRectangle({ x: W - 60 - tw - padX * 2, y: H - 92, width: tw + padX * 2, height: 24, color: lv.color });
  let cx = W - 60 - tw - padX;
  for (const ch of label) { page.drawText(ch, { x: cx, y: H - 84, size: fs, font: bold, color: lv.ink }); cx += bold.widthOfTextAtSize(ch, fs) + 1.5; }

  const comps = (tr<string[]>(cert.competencies, 'pt') || []).slice(0, 8);
  let y = H - 190;
  page.drawText('A ABT Academy certifica que', { x: 60, y, size: 13, font: reg, color: C.ardosia });
  y -= 48;
  const name = cert.holderName;
  const ns = Math.min(40, (W - 300) / (xbold.widthOfTextAtSize(name, 1) || 1));
  page.drawText(name, { x: 60, y, size: ns, font: xbold, color: C.noite });
  y -= 34;
  page.drawText(lv.text, { x: 60, y, size: 13, font: reg, color: C.ardosia });
  y -= 30;
  page.drawText(tr(cert.track.title, 'pt'), { x: 60, y, size: 22, font: xbold, color: C.malaquite });
  y -= 30;
  if (comps.length) {
    page.drawText('COMPETÊNCIAS CERTIFICADAS', { x: 60, y, size: 8.5, font: bold, color: C.ardosia });
    y -= 15;
    for (const c of comps) {
      page.drawCircle({ x: 64, y: y + 3, size: 1.8, color: C.malaquite });
      page.drawText(c.length > 95 ? c.slice(0, 92) + '…' : c, { x: 72, y, size: 9.5, font: reg, color: C.noite });
      y -= 13.5;
    }
  }

  // Rodapé: data, assinatura, QR
  const date = cert.issuedAt.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  page.drawLine({ start: { x: 60, y: 110 }, end: { x: 260, y: 110 }, thickness: 0.8, color: C.noite });
  page.drawText(cert.signerName, { x: 60, y: 94, size: 10, font: bold, color: C.noite });
  page.drawText(cert.signerTitle, { x: 60, y: 81, size: 8.5, font: reg, color: C.ardosia });
  page.drawText(`Emitido em ${date}`, { x: 300, y: 94, size: 10, font: bold, color: C.noite });
  page.drawText(`Código ${cert.code}`, { x: 300, y: 81, size: 8.5, font: reg, color: C.ardosia });
  const fw = 120;
  page.drawImage(foundation, { x: 300, y: 46, width: fw, height: fw * (foundation.height / foundation.width) });
  page.drawText('Atestado ABT Academy. Não é um diploma reconhecido pelo Estado.', { x: 60, y: 46, size: 7, font: reg, color: C.ardosia });

  const url = `${appUrl()}/v/${cert.code}`;
  const qr = await doc.embedPng(await QRCode.toBuffer(url, { margin: 1, width: 300, color: { dark: '#111B2E', light: '#FBF7F0' } }));
  page.drawImage(qr, { x: W - 60 - 110, y: 60, width: 110, height: 110 });
  page.drawText('Verificar', { x: W - 60 - 110, y: 48, size: 8, font: bold, color: C.noite });
  page.drawText(url.replace(/^https?:\/\//, ''), { x: W - 60 - 110, y: 38, size: 6.5, font: reg, color: C.ardosia });
  return doc.save();
}
