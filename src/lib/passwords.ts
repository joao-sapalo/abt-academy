import bcrypt from 'bcryptjs';

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 11);
}
export async function checkPassword(p: string, h: string) {
  return bcrypt.compare(p, h);
}
