import { route, ok } from '@/lib/api';
import { tracksView } from '@/lib/api-views';

export const GET = route(async ({ req, user, locale }) => ok({ tracks: await tracksView(req, user.id, locale) }));
