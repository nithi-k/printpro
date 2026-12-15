#!/usr/bin/env bash
# One-command setup of the PrintPro back office (WordPress + WooCommerce + Omise) on this computer.
# Needs Docker (Docker Desktop, or free: `brew install colima docker docker-compose && colima start`).
set -euo pipefail
cd "$(dirname "$0")/../.."   # repo root (shared .env)
dc() { docker compose -f backoffice/docker-compose.yml --env-file .env "$@"; }

command -v docker >/dev/null || { echo "Docker is not installed. See wordpress/README.md"; exit 1; }

# 1. Settings file with fresh passwords
if [ ! -f .env ]; then
  cp .env.example .env
  rnd() { LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$1"; }
  sed -i.bak "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=$(rnd 16)/; s/^TEAM_PASSWORD=.*/TEAM_PASSWORD=$(rnd 16)/; s/^REVALIDATE_SECRET=.*/REVALIDATE_SECRET=$(rnd 32)/; s/^DB_PASSWORD=.*/DB_PASSWORD=$(rnd 20)/; s/^DB_ROOT_PASSWORD=.*/DB_ROOT_PASSWORD=$(rnd 20)/" .env
  rm -f .env.bak
  echo "Created .env with new passwords."
fi
node scripts/env.mjs   # adds Commerce API keys if missing
set -a; . ./.env; set +a

wp() { dc run --rm -T wpcli wp "$@"; }

# 2. Start MySQL + WordPress
dc up -d db wordpress
echo -n "Waiting for WordPress"
until dc run --rm -T wpcli test -f /var/www/html/wp-config.php 2>/dev/null; do echo -n "."; sleep 3; done
until wp db check >/dev/null 2>&1; do echo -n "."; sleep 3; done
echo " ready."

# 3. Install WordPress, WooCommerce, Omise
if ! wp core is-installed 2>/dev/null; then
  wp core install --url=http://localhost:8080 --title="PrintPro" \
    --admin_user="${ADMIN_USER:-admin}" --admin_password="$ADMIN_PASSWORD" \
    --admin_email="${ADMIN_EMAIL:-support@printpromerch.com}" --skip-email
fi
wp plugin install woocommerce --activate
wp plugin install omise --activate
wp plugin delete hello akismet >/dev/null 2>&1 || true
wp rewrite structure '/%postname%/' --hard
wp option update timezone_string 'Asia/Bangkok'
wp wc tool run install_pages --user="${ADMIN_USER:-admin}" >/dev/null

# 4. PrintPro collection, products, slides, tiles, pages, team account
wp eval-file /seed/seed.php

cat <<MSG

✅ PrintPro back office is ready
   Admin panel : http://localhost:8080/wp-admin
   Admin login : ${ADMIN_USER:-admin} / ${ADMIN_PASSWORD}
   Team login  : ${TEAM_USER:-printpro-team} / ${TEAM_PASSWORD}   (Shop manager: products, orders, content)

Next:
   npm install && npm run dev      → shop at http://localhost:3000
   Omise keys: wp-admin › WooCommerce › Settings › Payments › Omise
MSG
