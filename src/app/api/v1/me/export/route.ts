import { route, ok } from '@/lib/api';
import { exportUserData } from '@/lib/student';

/** Todos os dados pessoais do jovem (direito de acesso). */
export const GET = route(async ({ user }) => ok(await exportUserData(user.id)), { allowPending: true });
