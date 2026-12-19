import { route, ok, notFound } from '@/lib/api';
import { moduleView } from '@/lib/api-views';

export const GET = route<{ slug: string; order: string }>(async ({ req, user, locale }, { slug, order }) => {
  const v = await moduleView(req, user, slug, Number(order), locale);
  return v ? ok(v) : notFound();
});
