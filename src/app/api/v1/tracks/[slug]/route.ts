import { route, ok, notFound } from '@/lib/api';
import { trackView } from '@/lib/api-views';

export const GET = route<{ slug: string }>(async ({ req, user, locale }, { slug }) => {
  const v = await trackView(req, user.id, slug, locale);
  return v ? ok(v) : notFound();
});
