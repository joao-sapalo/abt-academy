// Ficheiro de arranque para o cPanel («Setup Node.js App», Phusion Passenger).
// Serve a versão já compilada (npm run build); o Passenger decide a porta.
// Fora do cPanel: node app.js (porta 3000, ou a variável PORT).
process.chdir(__dirname);
process.env.NODE_ENV = 'production';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// ---------- Poucos processos (contas CloudLinux com limite LVE baixo) ----------
// O motor do Prisma abre uma linha de execução por núcleo do servidor (16 no cPanel atual) e o Node mais 4.
// Com estes valores a aplicação fica em cerca de 9. Têm de ser definidos antes de carregar o Prisma.
process.env.TOKIO_WORKER_THREADS ||= '2';
process.env.UV_THREADPOOL_SIZE ||= '2';
// Em algumas contas o Prisma não consegue detetar a versão do OpenSSL e procura o motor errado.
const engine = path.join(__dirname, 'node_modules', '.prisma', 'client', 'libquery_engine-rhel-openssl-3.0.x.so.node');
if (!process.env.PRISMA_QUERY_ENGINE_LIBRARY && process.platform === 'linux' && fs.existsSync(engine)) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = engine;
}

// Pacote autónomo (scripts/publicar-remoto.sh): não há next.config.mjs nem as ferramentas para o ler;
// usa a configuração já compilada, como o server.js que o Next.js gera.
let conf;
const serverFiles = path.join(__dirname, '.next', 'required-server-files.json');
if (!fs.existsSync(path.join(__dirname, 'next.config.mjs')) && fs.existsSync(serverFiles)) {
  conf = JSON.parse(fs.readFileSync(serverFiles, 'utf8')).config;
  process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(conf);
}
const next = require('next');

const port = process.env.PORT || 3000;
// Indicar a porta ao Next.js: depois de um formulário (entrar, sair…) ele pede a página seguinte a si próprio,
// e sem isto usaria a porta 3000 (outra aplicação, ou nenhuma). Com o Passenger, PORT pode não ser um número.
const app = next({ dev: false, dir: __dirname, hostname: 'localhost', ...(conf ? { conf } : {}), ...(/^\d+$/.test(String(port)) ? { port: Number(port) } : {}) });
const handle = app.getRequestHandler();

// ---------- IP real do visitante ----------
// Ligação direta (sem proxy): o endereço da ligação. Atrás do Apache/Nginx do cPanel (ligação local):
// a última entrada de X-Forwarded-For, que é a acrescentada pelo proxy. As entradas anteriores são do visitante e podem ser falsas.
const LOCAL = /^(127\.|::1$|::ffff:127\.|unix|$)/;
function clientIp(req) {
  const sock = req.socket.remoteAddress || '';
  if (!LOCAL.test(sock)) return sock;
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return xff.pop() || ''; // '' = desconhecido (proxy que não passa o IP)
}

// ---------- Travão contra rajadas de pedidos (por IP, em memória) ----------
// Não substitui a proteção do servidor (ModSecurity, CSF, Cloudflare): trava robôs e abusos simples.
// Os ficheiros estáticos (/_next/static, imagens) não contam.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = Number(process.env.REQUESTS_PER_MINUTE || 300);
const hits = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, h] of hits) if (h.reset < now) hits.delete(ip);
}, WINDOW_MS).unref();

function tooMany(ip, url) {
  if (/^\/(_next\/static|brand|icons|personagens)\//.test(url) || url === '/sw.js' || url === '/manifest.webmanifest') return false;
  const now = Date.now();
  let h = hits.get(ip);
  if (!h || h.reset < now) { h = { n: 0, reset: now + WINDOW_MS }; hits.set(ip, h); }
  h.n += 1;
  return h.n > MAX_PER_WINDOW;
}

app
  .prepare()
  .then(() => {
    const server = http.createServer((req, res) => {
      const ip = clientIp(req);
      // Só o servidor escreve este cabeçalho: o que vier do visitante é substituído
      req.headers['x-abt-client-ip'] = ip || 'unknown';
      // IP desconhecido: não aplicar o travão (todos os visitantes partilhariam o mesmo contador)
      if (ip && tooMany(ip, req.url || '/')) {
        res.writeHead(429, { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60' });
        res.end('Demasiados pedidos. Tente de novo dentro de um minuto.');
        return;
      }
      handle(req, res);
    });
    // Ligações lentas ou penduradas (ataques do tipo «slowloris») são cortadas
    server.headersTimeout = 20_000;
    server.requestTimeout = 120_000;
    server.keepAliveTimeout = 5_000;
    server.listen(port, () => {
      console.log(`ABT Academy em linha (${port})`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
