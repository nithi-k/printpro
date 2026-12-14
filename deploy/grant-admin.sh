#!/usr/bin/env bash
# Give a Keycloak user the platform-admin role (Commerce API /admin). Usage: sudo ./grant-admin.sh you@example.com
set -euo pipefail
cd "$(dirname "$0")"
EMAIL="${1:?email of an account that already signed up}"
set -a; . /opt/printpro/.env; set +a
docker compose --env-file /opt/printpro/.env exec -T keycloak sh -c "
  /opt/keycloak/bin/kcadm.sh config credentials --server http://localhost:8080 --realm master --user \"\$KC_BOOTSTRAP_ADMIN_USERNAME\" --password \"\$KC_BOOTSTRAP_ADMIN_PASSWORD\" >/dev/null &&
  /opt/keycloak/bin/kcadm.sh add-roles -r cbg --uusername '$EMAIL' --rolename platform-admin"
echo "[admin] $EMAIL is now platform-admin"
