import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** Capa de um vídeo enviado para o servidor: o JPG com o mesmo nome, se existir (ver npm run videos:import). */
export function posterFor(url?: string | null): string | null {
  const m = url ? /^\/media\/([\w][\w.-]*)\.mp4$/.exec(url) : null;
  if (!m) return null;
  const dir = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
  return existsSync(path.join(dir, `${m[1]}.jpg`)) ? `/media/${m[1]}.jpg` : null;
}
