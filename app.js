// Ficheiro de arranque para o cPanel («Setup Node.js App», Phusion Passenger).
// Serve a versão já compilada (npm run build); o Passenger decide a porta.
// Fora do cPanel: node app.js (porta 3000, ou a variável PORT).
process.chdir(__dirname);
process.env.NODE_ENV = 'production';

const http = require('node:http');
const next = require('next');

const port = process.env.PORT || 3000;
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    http.createServer((req, res) => handle(req, res)).listen(port, () => {
      console.log(`ABT Academy em linha (${port})`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
