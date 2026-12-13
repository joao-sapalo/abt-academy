import { z } from 'zod';

// Telefone angolano (+244 9XX XXX XXX) ou internacional
export function normPhone(v: string) {
  let s = v.replace(/[\s.\-()]/g, '');
  if (/^9\d{8}$/.test(s)) s = '+244' + s;
  if (/^00/.test(s)) s = '+' + s.slice(2);
  return s;
}
export const isPhone = (v: string) => /^\+\d{9,15}$/.test(normPhone(v));
export const isEmail = (v: string) => z.string().email().safeParse(v).success;

export function ageOn(birth: Date, at = new Date()) {
  let a = at.getFullYear() - birth.getFullYear();
  const m = at.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && at.getDate() < birth.getDate())) a--;
  return a;
}
export const minorsEnabled = () => process.env.MINORS_ENABLED === 'true';
export const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
export const LEGAL = { terms: '2027-01', privacy: '2027-01', consent: '2027-01' };
