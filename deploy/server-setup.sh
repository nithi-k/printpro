#!/usr/bin/env bash
# One-time server preparation (Ubuntu 24.04 on Lightsail). Run once: sudo ./server-setup.sh
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -yq
apt-get install -yq docker.io docker-compose-v2 unattended-upgrades
systemctl enable --now docker
usermod -aG docker ubuntu || true
# 2 GB swap: headroom for the shop build and Keycloak on a 4 GB machine
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
timedatectl set-timezone Asia/Bangkok
mkdir -p /opt/printpro/backups
# Hourly backups at :05
echo '5 * * * * root /opt/printpro/app/deploy/backup.sh >> /var/log/printpro-backup.log 2>&1' > /etc/cron.d/printpro-backup
echo "[setup] done"
