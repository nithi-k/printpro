#!/usr/bin/env bash
# Start / update PrintPro. Run on the server (push.sh does this):
#   PROD: sudo /opt/printpro/app/deploy/up.sh
#   DEV:  sudo ENV=dev /opt/printpro-dev/app/deploy/up.sh   → http://<server IP>:8080 (shop), :8081 (back office)
set -euo pipefail
cd "$(dirname "$0")"
if [ "${ENV:-prod}" = dev ]; then
  BASE=/opt/printpro-dev
  DEV_HOST="${DEV_HOST:-$(curl -s -m 3 https://checkip.amazonaws.com || hostname -I | cut -d' ' -f1)}"
  dc() { docker compose -p printpro-dev -f docker-compose.yml -f docker-compose.dev.yml --env-file "$BASE/.env" "$@"; }
else
  BASE=/opt/printpro
  DEV_HOST=""
  dc() { docker compose --env-file "$BASE/.env" "$@"; }
fi
[ "$(cd .. && pwd)" = "$BASE/app" ] || { echo "[up] this copy lives in $(cd .. && pwd), expected $BASE/app"; exit 1; }

# 1. Settings + Keycloak realm (only fills what is missing)
docker run --rm -v "$BASE:/work" -e DOMAIN="${DOMAIN:-printpromerch.com}" -e DEV_HOST="$DEV_HOST" node:22-bookworm-slim \
  node /work/app/deploy/make-env.mjs /work/.env
chmod 600 "$BASE/.env"

# 2. Build the Node image, start the data + back office services
dc build api
if [ -n "$DEV_HOST" ]; then
  dc up -d --wait db
  dc up -d wordpress
else
  dc up -d --wait db kcdb
  dc up -d wordpress keycloak
fi

# 3. WordPress first-time install (safe to re-run)
echo -n "[up] waiting for WordPress files"
until dc run --rm -T wpcli test -f /var/www/html/wp-config.php 2>/dev/null; do echo -n "."; sleep 3; done; echo
dc run --rm -T wpcli sh /install.sh
# DEV: same Rock Alarm 2027 products as the live shop (demo seed products hidden)
if [ -n "$DEV_HOST" ]; then
  dc run --rm -T wpcli wp eval-file /imports/ra27-products.php /seed-images/ra27 || echo "[up] WARNING: product import failed"
  # only once (first DEV deploy): products added later on DEV must stay as they are
  dc run --rm -T wpcli wp eval 'if (get_option("printpro_dev_seed_hidden")) return; foreach (get_posts(["post_type"=>"product","numberposts"=>-1,"post_status"=>"publish"]) as $p) if (strpos($p->post_name, "rock-alarm-2027-") !== 0) wp_update_post(["ID"=>$p->ID,"post_status"=>"draft"]); update_option("printpro_dev_seed_hidden", 1);' || true
fi

# 4. Commerce API, then the shop (it builds against the live API), then HTTPS in front
dc up -d api
dc up -d --force-recreate shop
dc up -d caddy

if [ -n "$DEV_HOST" ]; then
  dc ps
  echo "[up] DEV done — shop builds for ~2 min: http://$DEV_HOST:8080  ·  back office: http://$DEV_HOST:8081/wp-admin  ·  platform admin: http://$DEV_HOST:8081/admin"
  echo "[up] DEV logins are in $BASE/.env (ADMIN_PASSWORD = WordPress, PLATFORM_ADMIN_PASSWORD = platform admin); shop users: customer / partner / customer2"
  exit 0
fi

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
