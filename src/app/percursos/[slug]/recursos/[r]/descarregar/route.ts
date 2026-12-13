import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';

// Descarrega um modelo do Kit em texto (Markdown), leve e editável em qualquer telemóvel.
export async function GET(_: Request, { params }: { params: Promise<{ slug: string; r: string }> }) {
  const { slug, r } = await params;
  await requireUser();
  const locale = await getLocale();
  const track = await db.track.findUnique({ where: { slug } });
  const res = track ? await db.trackResource.findUnique({ where: { trackId_slug: { trackId: track.id, slug: r } } }) : null;
  if (!res) return new Response('Not found', { status: 404 });
  const body = `# ${tr(res.title, locale)}\n\n${tr(res.body, locale)}\n\n---\nABT Academy · ${tr(track!.title, locale)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Content-Disposition': `attachment; filename="abt-${slug}-${r}.md"` } });
}
