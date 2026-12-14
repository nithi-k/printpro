#!/bin/sh
# First-time WordPress install on PROD (runs inside the wpcli container). Safe to re-run.
set -e
if ! wp core is-installed 2>/dev/null; then
  wp core install --url="$WP_PUBLIC_URL" --title="PrintPro" \
    --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" --admin_email="$ADMIN_EMAIL" --skip-email
fi
wp core update            # WooCommerce needs the latest WordPress
wp core update-db
wp plugin is-installed woocommerce || wp plugin install woocommerce
wp plugin activate woocommerce
wp plugin delete hello akismet >/dev/null 2>&1 || true
wp rewrite structure '/%postname%/' --hard
wp option update timezone_string 'Asia/Bangkok'
wp option update blog_public 0          # headless back office: keep it out of search engines
wp wc tool run install_pages --user="$ADMIN_USER" >/dev/null 2>&1 || true
wp eval-file /seed/seed.php
echo "[wordpress] ready"
