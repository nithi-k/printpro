#!/usr/bin/env bash
# Deploy from the Mac: sends the committed code (git HEAD, no .env) to the server and runs up.sh.
#   ./deploy/push.sh              (first time: FIRST=1 ./deploy/push.sh  → also prepares the server)
set -euo pipefail
cd "$(dirname "$0")/.."
KEY="${KEY:-$HOME/.ssh/printpro-prod.pem}"
HOST="${HOST:-ubuntu@18.140.152.190}"
SSH=(ssh -i "$KEY" -o StrictHostKeyChecking=accept-new "$HOST")
echo "[push] $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD) → $HOST"
git archive --format=tar HEAD | gzip | "${SSH[@]}" 'sudo mkdir -p /opt/printpro/app && sudo tar xz -C /opt/printpro/app'
# remove files that were deleted/moved in git (otherwise old routes break the build)
git ls-files | "${SSH[@]}" 'cd /opt/printpro/app && sort > /tmp/printpro-keep.txt \
  && sudo find . -type f -not -path "*/node_modules/*" -not -path "*/.next/*" | sed "s#^\./##" | sort \
  | comm -23 - /tmp/printpro-keep.txt | while IFS= read -r f; do echo "[push] removed $f"; sudo rm -f -- "$f"; done; \
  sudo find . -type d -empty -not -path "*/node_modules/*" -not -path "*/.next/*" -delete; rm -f /tmp/printpro-keep.txt'
[ "${FIRST:-0}" = 1 ] && "${SSH[@]}" 'sudo /opt/printpro/app/deploy/server-setup.sh'
"${SSH[@]}" 'sudo /opt/printpro/app/deploy/up.sh'
