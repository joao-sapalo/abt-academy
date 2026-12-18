// Importa os vídeos de um percurso para o portal: copia-os para UPLOAD_DIR e liga cada um ao seu lugar.
//
// Uso: npm run videos:import -- --pasta "videos formacao" [--percurso ia-no-dia-a-dia] [--forcar]
//
// Nomes esperados na pasta (o número decide o lugar; o resto do nome é comparado com o título, para evitar trocas):
//   00 - Apresentação do curso.mp4      → vídeo de apresentação na página do percurso
//   01 - <título do módulo 1>.mp4 … 08  → vídeo do módulo (uma só sequência, com o vídeo inteiro)
//   09 - Projeto final - ….mp4          → vídeo da página do projeto final
// Capa opcional: uma imagem JPG com o mesmo nome do vídeo (ex.: «01 - Descobre o poder da IA.jpg»).
//
// Pode correr-se várias vezes: substitui os vídeos anteriores. No servidor, envie a pasta por SFTP e corra o mesmo comando.
import { copyFileSync, createReadStream, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { PrismaClient, type Prisma } from '@prisma/client';
import { mp4Info } from './mp4-info';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const pasta = opt('pasta');
const slug = opt('percurso') ?? 'ia-no-dia-a-dia';
const forcar = args.includes('--forcar');
if (!pasta || !existsSync(pasta)) {
  console.error('Uso: npm run videos:import -- --pasta "<pasta com os vídeos>" [--percurso ia-no-dia-a-dia] [--forcar]');
  process.exit(1);
}

const PREFIX: Record<string, string> = { 'ia-no-dia-a-dia': 'ia', 'gestor-de-redes-sociais': 'redes', 'design-e-conteudo': 'design' };
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const hash = (file: string) => new Promise<string>((ok, ko) => {
  const h = createHash('sha256');
  createReadStream(file).on('data', (d) => h.update(d)).on('end', () => ok(h.digest('hex').slice(0, 8))).on('error', ko);
});
type L = { pt?: string; fr?: string; en?: string };

const db = new PrismaClient();

async function main() {
  const track = await db.track.findUnique({ where: { slug }, include: { modules: { orderBy: { order: 'asc' } } } });
  if (!track) throw new Error(`Percurso «${slug}» não encontrado (corra primeiro npm run db:seed)`);
  const dir = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
  mkdirSync(dir, { recursive: true });
  const last = track.modules.length + 1;

  const files = readdirSync(pasta!).filter((f) => /\.mp4$/i.test(f)).sort();
  if (!files.length) throw new Error('Nenhum ficheiro .mp4 na pasta');
  const plan: { file: string; n: number; name: string }[] = [];
  const problems: string[] = [];
  for (const file of files) {
    const m = /^(\d{1,2})\s*[-–.]\s*(.+)\.mp4$/i.exec(file);
    if (!m) { problems.push(`${file}: o nome tem de começar pelo número (00 a ${String(last).padStart(2, '0')})`); continue; }
    const n = Number(m[1]);
    if (n > last) { problems.push(`${file}: número ${n} sem lugar (o percurso tem ${track.modules.length} módulos)`); continue; }
    const bad = mp4Info(path.join(pasta!, file)).problems;
    if (bad.length) { problems.push(`${file}: ${bad.join('; ')}. Exporte o vídeo de novo.`); continue; }
    if (n >= 1 && n < last) {
      const title = (track.modules[n - 1].title as L).pt ?? '';
      if (norm(m[2]) !== norm(title)) problems.push(`${file}: o título não coincide com o do módulo ${n} («${title}»)`);
    }
    plan.push({ file, n, name: m[2] });
  }
  if (problems.length) {
    console.error(problems.map((p) => `  ✖ ${p}`).join('\n'));
    if (!forcar) { console.error('Nada foi alterado. Corrija os nomes ou use --forcar.'); process.exit(1); }
  }

  for (const { file, n } of plan) {
    const src = path.join(pasta!, file);
    const info = mp4Info(src);
    if (!info.codecs.includes('avc1')) console.warn(`  ! ${file}: vídeo não está em H.264 (avc1): alguns telemóveis podem não o ler`);
    if (!info.faststart) console.warn(`  ! ${file}: sem «faststart»: o vídeo só começa depois de descarregado por inteiro`);
    const q = `${Math.round(info.height)}p`;
    const kind = n === 0 ? 'apresentacao' : n === last ? 'projeto-final' : `m${n}`;
    const name = `${PREFIX[slug] ?? slug}-${kind}-${q}-${await hash(src)}.mp4`;
    copyFileSync(src, path.join(dir, name));
    const url = `/media/${name}`;
    // Capa: fica ao lado do vídeo, com o mesmo nome em .jpg (é assim que as páginas a encontram)
    const jpg = src.replace(/\.mp4$/i, '.jpg');
    const posterUrl = existsSync(jpg) ? (copyFileSync(jpg, path.join(dir, name.replace(/\.mp4$/, '.jpg'))), url.replace(/\.mp4$/, '.jpg')) : null;
    const mb = Math.round((info.bytes / 1048576) * 10) / 10;
    const dur = `${Math.floor(info.durationSec / 60)}:${String(Math.round(info.durationSec % 60)).padStart(2, '0')}`;

    if (n === 0) {
      await db.track.update({ where: { id: track.id }, data: { trailerUrl: url } });
      console.log(`  ✔ ${file} → página do percurso (${dur}, ${q}, ${mb} MB${posterUrl ? ', com capa' : ''})`);
    } else if (n === last) {
      await db.track.update({ where: { id: track.id }, data: { projectVideoUrl: url } });
      console.log(`  ✔ ${file} → página do projeto final (${dur}, ${q}, ${mb} MB${posterUrl ? ', com capa' : ''})`);
    } else {
      const mod = track.modules[n - 1];
      // Um vídeo por módulo: fica como sequência única, com o título do módulo nas três línguas
      const data = { title: mod.title as Prisma.InputJsonValue, durationSec: Math.round(info.durationSec), mp4Url360: url, sizeMb360: mb, mp4Url240: null, sizeMb240: null, streamUrl: null, posterUrl };
      await db.sequence.upsert({ where: { moduleId_order: { moduleId: mod.id, order: 1 } }, create: { moduleId: mod.id, order: 1, ...data }, update: data });
      const removed = await db.sequence.deleteMany({ where: { moduleId: mod.id, order: { gt: 1 } } });
      console.log(`  ✔ ${file} → módulo ${n} (${dur}, ${q}, ${mb} MB${posterUrl ? ', com capa' : ''})${removed.count ? `; ${removed.count} sequências vazias retiradas` : ''}`);
    }
  }
  await db.auditLog.create({ data: { action: 'videos.import', target: slug, meta: { files: plan.map((p) => p.file) } } }).catch(() => undefined);
  console.log(`Feito: ${plan.length} vídeos copiados para ${dir}`);
}

main()
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
