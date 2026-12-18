import type { PrismaClient } from '@prisma/client';

/**
 * Módulo com o vídeo inteiro numa só sequência (npm run videos:import)?
 * Nesse caso o seed não recria as outras sequências nem muda o título e a duração da primeira.
 */
export async function hasWholeVideo(db: PrismaClient, moduleId: string): Promise<boolean> {
  const seqs = await db.sequence.findMany({ where: { moduleId }, select: { order: true, mp4Url240: true, mp4Url360: true, streamUrl: true } });
  return seqs.length === 1 && seqs[0].order === 1 && !!(seqs[0].mp4Url240 || seqs[0].mp4Url360 || seqs[0].streamUrl);
}
