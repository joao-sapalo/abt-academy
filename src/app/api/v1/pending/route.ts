import { route, ok } from '@/lib/api';
import { pendingView } from '@/lib/api-views';

/** O que o jovem começou e não acabou (vídeo a meio, quiz por terminar, módulo começado), do mais recente para o mais antigo. */
export const GET = route(async ({ user, locale }) => ok({ items: await pendingView(user.id, locale) }));
