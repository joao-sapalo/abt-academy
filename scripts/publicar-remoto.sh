#!/usr/bin/env bash
# Publica o portal no cPanel SEM compilar no servidor.
# Compila aqui (pasta autónoma do Next.js), envia o pacote por SSH e reinicia a aplicação.
# Serve para contas cPanel com poucos processos (CloudLinux LVE), onde «npm install» e «next build»
# esgotariam o limite e poderiam derrubar as outras aplicações da conta.
#
# Uso (Git Bash ou Linux, na raiz do projeto):
#   bash scripts/publicar-remoto.sh
# Variáveis (opcionais):
#   DESTINO   utilizador@servidor           (predefinido: africabuildstech@135.181.34.42)
#   APP_DIR   pasta da aplicação no servidor (predefinido: abt-academy, relativa à pasta pessoal)
#   APP_URL   endereço público               (predefinido: https://academy.africabuildstech.ao)
#
# O .env do servidor e a pasta dos vídeos (UPLOAD_DIR) não são tocados.
# As migrações da base correm à parte (ver docs/PUBLICAR-CPANEL.md, «Publicar sem compilar no servidor»).
set -euo pipefail
cd "$(dirname "$0")/.."

DESTINO="${DESTINO:-africabuildstech@135.181.34.42}"
APP_DIR="${APP_DIR:-abt-academy}"
APP_URL="${APP_URL:-https://academy.africabuildstech.ao}"
OUT=".publicar"

[ -z "$(git status --porcelain)" ] || { echo "Há alterações por guardar (git commit) antes de publicar."; exit 1; }
VERSAO=$(git rev-parse --short HEAD)

echo "== Compilação ($VERSAO, $APP_URL)"
npx prisma generate >/dev/null
rm -rf .next
NEXT_OUTPUT=standalone APP_URL="$APP_URL" NODE_ENV=production npx next build

echo "== Pacote"
rm -rf "$OUT" && mkdir -p "$OUT"
cp -r .next/standalone/. "$OUT/"
mkdir -p "$OUT/.next" "$OUT/src/brand"
mkdir -p "$OUT/.next/static" "$OUT/public" "$OUT/assets"
cp -r .next/static/. "$OUT/.next/static/"
cp -r public/. "$OUT/public/"
cp -r assets/. "$OUT/assets/"
cp src/brand/trace-allume.svg "$OUT/src/brand/"
cp app.js "$OUT/app.js"
# O .env e os vídeos de cá nunca vão: os do servidor ficam onde estão (UPLOAD_DIR)
rm -rf "$OUT/.env" "$OUT"/.env.* "$OUT/uploads"
# Binários do Windows que não servem no servidor
rm -rf "$OUT"/node_modules/@img/sharp-win32* "$OUT"/node_modules/@next/swc-win32*
# A pasta autónoma traz os motores do Prisma das duas máquinas: o do Windows não serve lá
find "$OUT/node_modules" -name 'query_engine-windows*' -delete 2>/dev/null || true
echo "$VERSAO" > "$OUT/VERSAO"
tar -czf .publicar.tgz -C "$OUT" .
du -h .publicar.tgz

echo "== Envio e troca"
# Descompacta numa pasta nova, mantém .env e tmp/ e troca de uma vez; a versão anterior fica em $APP_DIR.anterior
ssh "$DESTINO" "set -e
  rm -rf ~/$APP_DIR.novo && mkdir -p ~/$APP_DIR.novo
  tar -xzf - -C ~/$APP_DIR.novo
  [ -f ~/$APP_DIR/.env ] && cp -p ~/$APP_DIR/.env ~/$APP_DIR.novo/.env
  mkdir -p ~/$APP_DIR.novo/tmp
  rm -rf ~/$APP_DIR.anterior
  [ -d ~/$APP_DIR ] && mv ~/$APP_DIR ~/$APP_DIR.anterior
  mv ~/$APP_DIR.novo ~/$APP_DIR
  touch ~/$APP_DIR/tmp/restart.txt
  echo publicado: \$(cat ~/$APP_DIR/VERSAO)" < .publicar.tgz

rm -rf "$OUT" .publicar.tgz
echo "Feito. Para voltar à versão anterior: ssh $DESTINO 'mv ~/$APP_DIR ~/$APP_DIR.falhou && mv ~/$APP_DIR.anterior ~/$APP_DIR && touch ~/$APP_DIR/tmp/restart.txt'"
