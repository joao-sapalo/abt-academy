// Telefone angolano (+244 9XX XXX XXX) ou internacional
export function normPhone(v: string) {
  let s = v.replace(/[\s.\-()]/g, '');
  if (/^9\d{8}$/.test(s)) s = '+244' + s;
  if (/^00/.test(s)) s = '+' + s.slice(2);
  return s;
}
export const isPhone = (v: string) => /^\+\d{9,15}$/.test(normPhone(v));
export const isEmail = (v: string) => v.length <= 254 && /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(v);

export function ageOn(birth: Date, at = new Date()) {
  let a = at.getFullYear() - birth.getFullYear();
  const m = at.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && at.getDate() < birth.getDate())) a--;
  return a;
}
export const minorsEnabled = () => process.env.MINORS_ENABLED === 'true';
export const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
export const LEGAL = { terms: '2027-01', privacy: '2027-01', consent: '2027-01' };

/** WhatsApp da ABT Academy para pedidos de ajuda (ex.: palavra-passe e código de recuperação perdidos). Definido em SUPPORT_WHATSAPP. */
export function supportWhatsapp(text?: string) {
  const raw = process.env.SUPPORT_WHATSAPP?.trim();
  if (!raw) return null;
  const n = normPhone(raw);
  if (!/^\+\d{9,15}$/.test(n)) return null;
  const digits = n.slice(1);
  const display = n.startsWith('+244') && digits.length === 12 ? `+244 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}` : n;
  return { display, href: `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` };
}
