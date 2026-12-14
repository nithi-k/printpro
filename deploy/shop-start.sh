#!/bin/sh
# Shop entrypoint: build once against the live Commerce API (real products, not demo data), then serve.
set -e
cd /app/apps/shop-printpro
echo "[shop] waiting for Commerce API at $COMMERCE_API_URL"
until node -e "fetch(process.env.COMMERCE_API_URL+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; do sleep 3; done
if [ ! -f .next/BUILD_ID ]; then
  echo "[shop] building…"
  npx next build
fi
exec npx next start -p 3000
