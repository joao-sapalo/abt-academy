// Cria uma conta de administração (ou de formador) com uma palavra-passe temporária, mostrada uma vez.
// Uso:
//   npm run admin:create -- --nome "Nome Apelido" --email pessoa@dominio.org
//   npm run admin:create -- --nome "Nome Apelido" --telefone "+244 9XX XXX XXX" --formador
// Depois do primeiro acesso, a pessoa muda a palavra-passe em Perfil.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomInt } from 'node:crypto';
import { parseArgs } from 'node:util';
import { LEGAL, isEmail, isPhone, normPhone } from '../src/lib/validate';

const { values } = parseArgs({
  options: {
    nome: { type: 'string' },
    email: { type: 'string' },
    telefone: { type: 'string' },
    formador: { type: 'boolean', default: false },
  },
});

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

const name = values.nome?.trim();
if (!name || name.length < 2) fail('Indique o nome: --nome "Nome Apelido"');
const email = values.email?.trim().toLowerCase();
const phone = values.telefone ? normPhone(values.telefone) : undefined;
if (!email && !phone) fail('Indique --email ou --telefone');
if (email && !isEmail(email)) fail('E-mail inválido');
if (phone && !isPhone(phone)) fail('Telefone inválido');

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
const temporary = Array.from({ length: 14 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

const db = new PrismaClient();

async function main() {
  const or = [email ? { email } : null, phone ? { phone } : null].filter((w) => w !== null);
  const existing = await db.user.findFirst({ where: { OR: or } });
  if (existing) fail('Já existe uma conta com esse contacto. Altere o papel em Administração → Utilizadores.');

  const role = values.formador ? 'TRAINER' : 'ADMIN';
  const user = await db.user.create({
    data: {
      displayName: name!,
      email: email ?? null,
      phone: phone ?? null,
      passwordHash: await bcrypt.hash(temporary, 11),
      birthDate: new Date('1990-01-01'),
      role,
      status: 'ACTIVE',
      onboardedAt: new Date(),
      termsVersion: LEGAL.terms,
      privacyVersion: LEGAL.privacy,
    },
  });
  await db.auditLog.create({ data: { actorId: user.id, action: 'user.create.cli', target: user.id, meta: { role } } });

  console.log(`\nConta criada (${role === 'ADMIN' ? 'administração' : 'formador'}): ${name} — ${email ?? phone}`);
  console.log(`Palavra-passe temporária: ${temporary}`);
  console.log('Mostrada só agora. Entre no portal e mude-a em Perfil.\n');
}

main().finally(() => db.$disconnect());
