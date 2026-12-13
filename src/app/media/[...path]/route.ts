import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';

const TYPES: Record<string, string> = { '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf' };

// Serve os ficheiros enviados no painel, com suporte de pedidos parciais (Range) para os vídeos.
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
  const file = path.join(dir, ...parts.map((p) => path.basename(p)));
  if (!file.startsWith(dir)) return new Response('Não encontrado', { status: 404 });
  const st = await stat(file).catch(() => null);
  if (!st?.isFile()) return new Response('Não encontrado', { status: 404 });
  const type = TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
  const range = req.headers.get('range');
  const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' };
  if (range) {
    const [a, b] = range.replace('bytes=', '').split('-');
    const start = Number(a), end = b ? Number(b) : Math.min(st.size - 1, start + 2 ** 21);
    return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, {
      status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, { headers: { ...base, 'Content-Length': String(st.size) } });
}
