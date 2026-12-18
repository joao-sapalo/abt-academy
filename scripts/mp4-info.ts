import { openSync, readSync, closeSync, statSync } from 'node:fs';

/** Duração, resolução, codecs e «faststart» de um MP4, lidos das caixas do ficheiro (sem ffmpeg). */
export type Mp4Info = { durationSec: number; width: number; height: number; codecs: string[]; faststart: boolean; bytes: number; /** Defeitos que impedem a leitura (caixa moov repetida, índices fora dos dados) */ problems: string[] };

type Box = { type: string; start: number; end: number };

function children(buf: Buffer, start: number, end: number): Box[] {
  const out: Box[] = [];
  let p = start;
  while (p + 8 <= end) {
    let size = buf.readUInt32BE(p);
    const type = buf.toString('latin1', p + 4, p + 8);
    let h = 8;
    if (size === 1) { size = Number(buf.readBigUInt64BE(p + 8)); h = 16; } else if (size === 0) size = end - p;
    if (size < h) break;
    out.push({ type, start: p + h, end: p + size });
    p += size;
  }
  return out;
}

export function mp4Info(file: string): Mp4Info {
  const bytes = statSync(file).size;
  const fd = openSync(file, 'r');
  try {
    // Caixas de topo: procura moov e mdat
    const hdr = Buffer.alloc(16);
    const top: { type: string; pos: number; size: number }[] = [];
    for (let p = 0; p < bytes; ) {
      readSync(fd, hdr, 0, 16, p);
      let size = hdr.readUInt32BE(0);
      const type = hdr.toString('latin1', 4, 8);
      if (size === 1) size = Number(hdr.readBigUInt64BE(8));
      if (size === 0) size = bytes - p;
      if (size < 8) throw new Error(`${file}: MP4 inválido`);
      top.push({ type, pos: p, size });
      p += size;
    }
    const moov = top.find((b) => b.type === 'moov');
    if (!moov) throw new Error(`${file}: sem caixa moov (não é um MP4 válido)`);
    const buf = Buffer.alloc(moov.size);
    readSync(fd, buf, 0, moov.size, moov.pos);

    let durationSec = 0, width = 0, height = 0;
    const codecs: string[] = [];
    const offsets: number[] = [];
    for (const b of children(buf, 8, moov.size)) {
      if (b.type === 'mvhd') {
        const v = buf[b.start];
        durationSec = v === 1 ? Number(buf.readBigUInt64BE(b.start + 24)) / buf.readUInt32BE(b.start + 20) : buf.readUInt32BE(b.start + 16) / buf.readUInt32BE(b.start + 12);
      }
      if (b.type !== 'trak') continue;
      for (const t of children(buf, b.start, b.end)) {
        if (t.type === 'tkhd') {
          const o = buf[t.start] === 1 ? t.start + 88 : t.start + 76;
          const w = buf.readUInt32BE(o) / 65536, h = buf.readUInt32BE(o + 4) / 65536;
          if (w && h) { width = w; height = h; }
        }
        if (t.type !== 'mdia') continue;
        for (const m of children(buf, t.start, t.end)) {
          if (m.type !== 'minf') continue;
          for (const n of children(buf, m.start, m.end)) {
            if (n.type !== 'stbl') continue;
            for (const s of children(buf, n.start, n.end)) {
              if (s.type === 'stsd') codecs.push(buf.toString('latin1', s.start + 12, s.start + 16));
              if (s.type === 'stco' && buf.readUInt32BE(s.start + 4) > 0) offsets.push(buf.readUInt32BE(s.start + 8));
              if (s.type === 'co64' && buf.readUInt32BE(s.start + 4) > 0) offsets.push(Number(buf.readBigUInt64BE(s.start + 8)));
            }
          }
        }
      }
    }
    const order = top.map((b) => b.type);
    const problems: string[] = [];
    if (order.filter((t) => t === 'moov').length > 1) problems.push('caixa moov repetida (ficheiro danificado, por exemplo «faststart» aplicado duas vezes)');
    const mdat = top.find((b) => b.type === 'mdat');
    // O primeiro bloco de cada pista tem de começar dentro dos dados (mdat)
    if (mdat && offsets.some((o) => o < mdat.pos + 8 || o >= mdat.pos + mdat.size)) problems.push('índices apontam para fora dos dados do vídeo');
    if (!width || !codecs.length) problems.push('pista de vídeo ilegível');
    return { durationSec, width, height, codecs, faststart: order.indexOf('moov') < order.indexOf('mdat'), bytes, problems };
  } finally {
    closeSync(fd);
  }
}
