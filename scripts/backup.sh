#!/usr/bin/env bash
# Cópia de segurança da base de dados e da pasta de uploads.
# Lê DATABASE_URL e UPLOAD_DIR do .env da aplicação. Guarda em BACKUP_DIR (por defeito ~/backups/abt-academy)
# e apaga as cópias com mais de BACKUP_KEEP_DAYS dias (por defeito 14).
# Cron diário (cPanel → Tarefas Cron), por exemplo às 03:15:
#   15 3 * * * bash $HOME/abt-academy/scripts/backup.sh >> $HOME/backups/abt-academy.log 2>&1
set -euo pipefail
umask 077

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${BACKUP_DIR:-$HOME/backups/abt-academy}"
KEEP="${BACKUP_KEEP_DAYS:-14}"

env_value() { sed -n -E "s/^$1=\"?([^\"#]*)\"?.*/\1/p" "$APP_DIR/.env" | tail -n1 | sed -E 's/[[:space:]]+$//'; }

DB_URL="$(env_value DATABASE_URL)"
[ -n "$DB_URL" ] || { echo "DATABASE_URL não encontrada em $APP_DIR/.env"; exit 1; }
DB_URL="${DB_URL%%\?*}"   # o pg_dump não aceita parâmetros do Prisma (?schema=...)
UPLOADS="$(env_value UPLOAD_DIR)"
UPLOADS="${UPLOADS:-$APP_DIR/uploads}"

STAMP="$(date +%Y%m%d-%H%M)"
mkdir -p "$DEST"

pg_dump --format=custom --no-owner --file="$DEST/db-$STAMP.dump" "$DB_URL"
if [ -d "$UPLOADS" ]; then
  tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "$(dirname "$UPLOADS")" "$(basename "$UPLOADS")"
fi

find "$DEST" -maxdepth 1 -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime +"$KEEP" -delete
echo "$(date '+%F %T') cópia feita em $DEST ($STAMP)"
