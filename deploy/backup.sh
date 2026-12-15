#!/usr/bin/env bash
# Hourly backup (cron): WordPress/WooCommerce DB, Keycloak DB, Commerce API DB. Keeps 72 hours.
# Daily Lightsail snapshots cover the whole disk on top of this.
set -euo pipefail
BASE=/opt/printpro
cd "$BASE/app/deploy"
set -a; . "$BASE/.env"; set +a
dc() { docker compose --env-file "$BASE/.env" "$@"; }
d="$BASE/backups/$(date +%Y%m%d-%H%M)"
mkdir -p "$d"
dc exec -T db sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --quick printpro' | gzip > "$d/wordpress.sql.gz"
dc exec -T kcdb pg_dump -U keycloak keycloak | gzip > "$d/keycloak.sql.gz"
dc exec -T api node -e "const {DatabaseSync}=require('node:sqlite');new DatabaseSync('/data/commerce.db').exec(\"VACUUM INTO '/data/backup.db'\")"
dc cp api:/data/backup.db "$d/commerce.db" && dc exec -T api rm -f /data/backup.db
gzip "$d/commerce.db"
# royalty payment proofs (partner payouts)
dc exec -T api test -d /data/payout-proofs && dc cp api:/data/payout-proofs "$d/payout-proofs" || true
chmod -R go-rwx "$BASE/backups"
find "$BASE/backups" -mindepth 1 -maxdepth 1 -type d -mmin +$((72*60)) -exec rm -rf {} +
echo "[backup] $d"
