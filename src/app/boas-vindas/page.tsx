import { RULES } from '@/lib/rules';
import { requireUser } from '@/lib/auth';
import { getT, pageMetadata } from '@/lib/i18n';
import { Onboarding } from '@/components/client/onboarding';

export const generateMetadata = pageMetadata('meta.welcome');
const KEYS = ['step', 'welcomeTitle', 'welcomeLead', 'goalTitle', 'goalLead', 'ESTUDAR', 'ESTUDAR_d', 'EMPREGO', 'EMPREGO_d', 'NEGOCIO', 'NEGOCIO_d', 'EXPLORAR', 'EXPLORAR_d', 'howTitle', 'how1', 'how2', 'how3', 'how4', 'start', 'placement', 'next', 'back'];
export default async function Page() {
  const u = await requireUser();
  const t = await getT();
  const L = Object.fromEntries(KEYS.map((k) => [k, t(`onboarding.${k}`)]));
  if (!RULES.placementEnabled) L.placement = '';
  return <div className="wrap py-10 sm:py-16"><Onboarding name={u.displayName} L={L} /></div>;
}
