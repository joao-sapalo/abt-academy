#!/usr/bin/env bash
# Atualiza o portal no servidor cPanel: código, dependências, migrações, compilação e reinício.
# Uso (por SSH, na pasta da aplicação, com o ambiente Node ativado):
#   source ~/nodevenv/abt-academy/22/bin/activate && cd ~/abt-academy && bash scripts/deploy-cpanel.sh
set -euo pipefail
cd "$(dirname "$0")/.."

command -v node >/dev/null || { echo "Node não encontrado: ative primeiro o ambiente (source ~/nodevenv/<app>/<versão>/bin/activate)"; exit 1; }
[ -f .env ] || { echo "Falta o ficheiro .env (ver docs/PUBLICAR-CPANEL.md)"; exit 1; }
secret=$(sed -n 's/^APP_SECRET[[:space:]]*=[[:space:]]*"\{0,1\}\([^"]*\)"\{0,1\}[[:space:]]*$/\1/p' .env | tail -1)
if [ ${#secret} -lt 32 ] || [ "$secret" = "mudar-isto" ]; then
  echo "APP_SECRET em falta ou fraco no .env: gere um com «openssl rand -hex 32» (ver docs/SEGURANCA.md)"; exit 1
fi

echo "== Código"
git pull --ff-only

echo "== Dependências"
# npm install (e não npm ci): no cPanel, node_modules é uma ligação para o ambiente Node.
npm install --include=dev --no-audit --no-fund

echo "== Migrações da base de dados"
npx prisma migrate deploy

echo "== Compilação"
npm run build

echo "== Reinício"
mkdir -p tmp && touch tmp/restart.txt
echo "Feito. O portal reinicia no próximo pedido."
