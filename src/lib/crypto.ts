import { createHash, createHmac, randomBytes, randomInt } from 'crypto';

/** Em produção, APP_SECRET é obrigatório e longo: sem ele, os códigos de recuperação ficariam fáceis de forjar. */
const secret = () => {
  const v = process.env.APP_SECRET;
  if (process.env.NODE_ENV === 'production' && (!v || v.length < 32 || v === 'mudar-isto')) {
    throw new Error('APP_SECRET em falta ou fraco: gere um com "openssl rand -hex 32" e ponha-o no .env');
  }
  return v || 'dev-secret';
};

export const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
export const hmac = (v: string) => createHmac('sha256', secret()).update(v).digest('hex');
export const token = (bytes = 32) => randomBytes(bytes).toString('base64url');

// Código público de certificado: 10 caracteres sem ambiguidade (sem 0/O, 1/I/L)
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function certCode() {
  let s = '';
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(0, ALPHABET.length)];
  return `${s.slice(0, 5)}-${s.slice(5)}`;
}

// Código de recuperação da conta (substitui o código por SMS): 12 caracteres sem ambiguidade, XXXX-XXXX-XXXX.
// Mostrado uma única vez ao jovem; só o HMAC é guardado.
export function recoveryCode() {
  let s = '';
  for (let i = 0; i < 12; i++) s += ALPHABET[randomInt(0, ALPHABET.length)];
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}
/** Normaliza o que o jovem escreveu: maiúsculas, sem espaços nem hífenes, O→0 não existe no alfabeto. */
export const normRecovery = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const recoveryHash = (code: string) => hmac(`recovery:${normRecovery(code)}`);
