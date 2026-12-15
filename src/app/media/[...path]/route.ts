import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';

const TYPES: Record<string, string> = { '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf' };
const notFound = () => new Response('Não encontrado', { status: 404 });

// Serve os ficheiros enviados no painel, com suporte de pedidos parciais (Range) para os vídeos.
// Só um nível (sem subpastas), só os formatos aceites no envio, nunca ficheiros ocultos.
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  if (parts.length !== 1) return notFound();
  const name = parts[0];
  if (!/^[\w][\w.-]*$/.test(name)) return notFound();
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type) return notFound();
  const dir = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
  const file = path.resolve(dir, name);
  if (path.dirname(file) !== dir) return notFound();
  const st = await stat(file).catch(() => null);
  if (!st?.isFile()) return notFound();

  const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' };
  const range = req.headers.get('range');
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    let start = m && m[1] !== '' ? Number(m[1]) : NaN;
    let end = m && m[2] !== '' ? Number(m[2]) : NaN;
    if (m && m[1] === '' && m[2] !== '') { start = Math.max(0, st.size - Number(m[2])); end = st.size - 1; } // bytes=-N
    if (Number.isNaN(end)) end = Math.min(st.size - 1, start + 2 ** 21);
    end = Math.min(end, st.size - 1);
    if (!m || Number.isNaN(start) || start > end || start >= st.size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${st.size}` } });
    }
    return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, {
      status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, { headers: { ...base, 'Content-Length': String(st.size) } });
}
