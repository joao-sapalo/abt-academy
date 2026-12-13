// Testes de integração contra uma base PostgreSQL de teste (npm run test:db).
// A base é criada se não existir e recebe as migrações pendentes; cada teste esvazia as tabelas (tests/db/helpers.ts),
// por isso o nome tem de terminar em "_test".
// URL: TEST_DATABASE_URL, ou a DATABASE_URL do .env com o nome da base trocado por <nome>_test.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

function fromDotEnv() {
  if (!existsSync('.env')) return undefined;
  const m = readFileSync('.env', 'utf8').match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m);
  return m?.[1];
}

let url = process.env.TEST_DATABASE_URL;
if (!url) {
  const base = process.env.DATABASE_URL || fromDotEnv();
  if (!base) {
    console.error('Defina TEST_DATABASE_URL (ou DATABASE_URL no .env).');
    process.exit(1);
  }
  const u = new URL(base);
  u.pathname = `${u.pathname.replace(/\/$/, '').replace(/_test$/, '')}_test`;
  url = u.toString();
}
const dbName = new URL(url).pathname.slice(1);
if (!dbName.endsWith('_test')) {
  console.error(`Recusado: a base de teste "${dbName}" tem de terminar em "_test" (as tabelas são esvaziadas).`);
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: url, APP_SECRET: 'test-secret', MINORS_ENABLED: 'false', NODE_ENV: 'test' };
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

console.log(`Base de teste: ${dbName}`);
run('npx', ['prisma', 'migrate', 'deploy']);
// react-server: permite importar os módulos marcados com "server-only" fora do Next
run('npx', ['tsx', '--conditions=react-server', '--test', '--test-concurrency=1', 'tests/db/*.test.ts']);
