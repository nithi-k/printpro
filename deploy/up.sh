#!/usr/bin/env bash
# Start / update PrintPro PROD. Run on the server from /opt/printpro/app/deploy:  sudo ./up.sh
set -euo pipefail
cd "$(dirname "$0")"
BASE=/opt/printpro
dc() { docker compose --env-file "$BASE/.env" "$@"; }

# 1. Settings + Keycloak realm (only fills what is missing)
docker run --rm -v "$BASE:/work" -e DOMAIN="${DOMAIN:-printpromerch.com}" node:22-bookworm-slim \
  node /work/app/deploy/make-env.mjs /work/.env
chmod 600 "$BASE/.env"

# 2. Build the Node image, start the data + back office services
dc build api
dc up -d --wait db kcdb
dc up -d wordpress keycloak

# 3. WordPress first-time install (safe to re-run)
echo -n "[up] waiting for WordPress files"
until dc run --rm -T wpcli test -f /var/www/html/wp-config.php 2>/dev/null; do echo -n "."; sleep 3; done; echo
dc run --rm -T wpcli sh /install.sh

# 4. Commerce API, then the shop (it builds against the live API), then HTTPS in front
dc up -d api
dc up -d --force-recreate shop
dc up -d caddy

# 5. PrintPro login theme on the existing realm (the import only applies to a fresh database)
# Theme changed? new cache-buster + drop Keycloak's on-disk gzip copies, then restart so it re-reads the theme.
THEME=../infra/keycloak/themes/printpro
VER=$(find "$THEME" -type f ! -name theme.properties | sort | xargs cat | md5sum | cut -c1-8)
sed -i "s/^ppVersion=.*/ppVersion=$VER/" "$THEME/login/theme.properties"
if [ "$(cat "$BASE/.theme-version" 2>/dev/null)" != "$VER" ]; then
  echo "$VER" > "$BASE/.theme-version"
  dc exec -T keycloak rm -rf /opt/keycloak/data/tmp/kc-gzip-cache || true
  dc restart keycloak
  echo "[up] login theme updated ($VER), Keycloak restarted"
fi
for i in $(seq 1 40); do
  dc exec -T keycloak sh -c '/opt/keycloak/bin/kcadm.sh config credentials --server http://localhost:8080 --realm master --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD" >/dev/null 2>&1 && /opt/keycloak/bin/kcadm.sh update realms/cbg -s loginTheme=printpro' && { echo "[up] login theme: printpro"; break; }
  sleep 5
done
# 6. Email (SMTP) + social logins (Google, LINE) from .env — each is skipped until its values are filled in
envval() { grep -m1 "^$1=" "$BASE/.env" | cut -d= -f2- || true; }
for v in SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASSWORD SMTP_FROM GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET LINE_CHANNEL_ID LINE_CHANNEL_SECRET; do export "$v=$(envval "$v")"; done
dc exec -T -e SMTP_HOST -e SMTP_PORT -e SMTP_USER -e SMTP_PASSWORD -e SMTP_FROM -e GOOGLE_CLIENT_ID -e GOOGLE_CLIENT_SECRET -e LINE_CHANNEL_ID -e LINE_CHANNEL_SECRET \
  keycloak sh -s < keycloak-auth.sh || echo "[up] WARNING: Keycloak email/social setup failed (see above)"

dc ps
echo "[up] done — shop builds for ~2 min on first start: docker compose logs -f shop"
