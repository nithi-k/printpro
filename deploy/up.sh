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
for i in $(seq 1 40); do
  dc exec -T keycloak sh -c '/opt/keycloak/bin/kcadm.sh config credentials --server http://localhost:8080 --realm master --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD" >/dev/null 2>&1 && /opt/keycloak/bin/kcadm.sh update realms/cbg -s loginTheme=printpro' && { echo "[up] login theme: printpro"; break; }
  sleep 5
done
dc ps
echo "[up] done — shop builds for ~2 min on first start: docker compose logs -f shop"
