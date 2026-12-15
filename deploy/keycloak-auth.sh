# Runs INSIDE the Keycloak container (piped in by up.sh). Values come from /opt/printpro/.env.
# Idempotent: re-running updates settings in place. A section is skipped while its values are empty.
set -e
KC=/opt/keycloak/bin/kcadm.sh
$KC config credentials --server "${KC_URL:-http://localhost:8080}" --realm master --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD" >/dev/null

# --- Email: verify-email + forgot-password ---
if [ -n "$SMTP_HOST" ] && [ -n "$SMTP_PASSWORD" ]; then
  if [ "$SMTP_PORT" = "465" ]; then SSL=true; TLS=false; else SSL=false; TLS=true; fi
  $KC update realms/cbg \
    -s "smtpServer.host=$SMTP_HOST" -s "smtpServer.port=$SMTP_PORT" -s "smtpServer.from=$SMTP_FROM" \
    -s "smtpServer.fromDisplayName=PrintPro" -s "smtpServer.replyTo=support@printpromerch.com" \
    -s "smtpServer.auth=true" -s "smtpServer.user=$SMTP_USER" -s "smtpServer.password=$SMTP_PASSWORD" \
    -s "smtpServer.ssl=$SSL" -s "smtpServer.starttls=$TLS" \
    -s verifyEmail=true -s resetPasswordAllowed=true
  echo "[auth] email: $SMTP_FROM via $SMTP_HOST:$SMTP_PORT (verify email on)"
else
  echo "[auth] email: skipped (set SMTP_PASSWORD in /opt/printpro/.env)"
fi

# --- Shop sessions: stay signed in while active (7 days idle, 30 days max; "remember me" keeps 30/90 days) ---
$KC update realms/cbg -s ssoSessionIdleTimeout=604800 -s ssoSessionMaxLifespan=2592000 \
  -s rememberMe=true -s ssoSessionIdleTimeoutRememberMe=2592000 -s ssoSessionMaxLifespanRememberMe=7776000
echo "[auth] sessions: 7d idle / 30d max (remember me 30d / 90d)"

# --- Shop client: allow "log out" to return to the shop (same URLs as its sign-in redirects) ---
CID=$($KC get clients -r cbg -q clientId=cbg-shop --fields id --format csv --noquotes)
if [ -n "$CID" ]; then
  $KC update "clients/$CID" -r cbg -s 'attributes."post.logout.redirect.uris"=+'
  echo "[auth] shop logout redirect: on"
fi

# --- Social logins ---
idp() { # idp <alias> <kcadm -s args...>: create or update
  a=$1; shift
  if $KC get "identity-provider/instances/$a" -r cbg >/dev/null 2>&1; then
    $KC update "identity-provider/instances/$a" -r cbg "$@"
  else
    $KC create identity-provider/instances -r cbg -s "alias=$a" "$@"
  fi
}

if [ -n "$LINE_CHANNEL_ID" ] && [ -n "$LINE_CHANNEL_SECRET" ]; then
  # LINE Login v2.1 (OpenID Connect). ID token is HS256 with the channel secret and comes straight from
  # LINE's token endpoint over TLS, so signature checking is off; email needs LINE's email permission.
  idp line -s providerId=oidc -s displayName=LINE -s enabled=true -s trustEmail=true -s firstBrokerLoginFlowAlias="first broker login" \
    -s config.authorizationUrl=https://access.line.me/oauth2/v2.1/authorize \
    -s config.tokenUrl=https://api.line.me/oauth2/v2.1/token \
    -s config.issuer=https://access.line.me \
    -s "config.clientId=$LINE_CHANNEL_ID" -s "config.clientSecret=$LINE_CHANNEL_SECRET" \
    -s config.clientAuthMethod=client_secret_post -s "config.defaultScope=openid profile email" \
    -s config.validateSignature=false -s config.useJwksUrl=false -s config.disableUserInfo=true \
    -s config.pkceEnabled=true -s config.pkceMethod=S256 -s config.syncMode=IMPORT -s config.guiOrder=1
  echo "[auth] LINE login: on"
else
  echo "[auth] LINE login: skipped (set LINE_CHANNEL_ID / LINE_CHANNEL_SECRET)"
fi

if [ -n "$GOOGLE_CLIENT_ID" ] && [ -n "$GOOGLE_CLIENT_SECRET" ]; then
  idp google -s providerId=google -s displayName=Google -s enabled=true -s trustEmail=true -s firstBrokerLoginFlowAlias="first broker login" \
    -s "config.clientId=$GOOGLE_CLIENT_ID" -s "config.clientSecret=$GOOGLE_CLIENT_SECRET" \
    -s "config.defaultScope=openid profile email" -s config.syncMode=IMPORT -s config.guiOrder=2
  echo "[auth] Google login: on"
else
  echo "[auth] Google login: skipped (set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)"
fi
