#!/usr/bin/env bash
set -euo pipefail

WEB_DIR="${WEB_DIR:-/var/www/mediaSolutions/web}"
DOMAIN="${DOMAIN:-aspiringmediasolutions.in}"
APP_USER="${APP_USER:-$(whoami)}"
APP_PORT="${APP_PORT:-3100}"
SKIP_BUILD="${SKIP_BUILD:-0}"

cd "$WEB_DIR"

if [ ! -f "$WEB_DIR/.env" ]; then
  echo "ERROR: $WEB_DIR/.env is missing." >&2
  exit 1
fi
chmod 600 "$WEB_DIR/.env"

echo "==> Checking Node.js..."
node -v

echo "==> Checking node_modules (skipping npm ci if package-lock.json is unchanged)..."
LOCK_HASH="$(sha256sum package-lock.json | awk '{print $1}')"
INSTALLED_HASH=""
if [ -f node_modules/.lock-hash ]; then
  INSTALLED_HASH="$(cat node_modules/.lock-hash)"
fi

if [ ! -x node_modules/.bin/next ] || { [ -f node_modules/.lock-hash ] && [ "$LOCK_HASH" != "$INSTALLED_HASH" ]; }; then
  echo "    Installing dependencies (low-memory mode)..."
  NODE_OPTIONS="--max-old-space-size=768" npm ci --no-audit --no-fund --maxsockets=4
  printf '%s\n' "$LOCK_HASH" > node_modules/.lock-hash
else
  echo "    Reusing existing node_modules."
  printf '%s\n' "$LOCK_HASH" > node_modules/.lock-hash
fi

if [ "$SKIP_BUILD" != "1" ]; then
  echo "==> Running migrations & build on EC2..."
  NODE_OPTIONS="--no-deprecation --max-old-space-size=768" npm run migrate
  NODE_OPTIONS="--no-deprecation --max-old-space-size=1280" NEXT_TELEMETRY_DISABLED=1 ./node_modules/.bin/next build
elif [ ! -f "$WEB_DIR/.next/BUILD_ID" ]; then
  echo "ERROR: SKIP_BUILD=1 was set, but $WEB_DIR/.next/BUILD_ID is missing." >&2
  exit 1
else
  echo "==> Using prebuilt .next/ uploaded by GitHub Actions (BUILD_ID: $(cat "$WEB_DIR/.next/BUILD_ID"))."
fi

echo "==> Stopping legacy FastAPI backend service (if running)..."
sudo systemctl disable --now aspiring-media-backend 2>/dev/null || true

echo "==> Installing and restarting aspiring-web systemd service on port ${APP_PORT}..."
mkdir -p "$WEB_DIR/media"
sed -e "s|__APP_USER__|${APP_USER}|g" -e "s|__WEB_DIR__|${WEB_DIR}|g" \
  "$WEB_DIR/deploy/aspiring-web.service" | sudo tee /etc/systemd/system/aspiring-web.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable aspiring-web
sudo systemctl restart aspiring-web

echo "==> Configuring Nginx for ${DOMAIN} -> 127.0.0.1:${APP_PORT}..."
if [ -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]; then
  echo "    Existing Let's Encrypt certificate found; preserving HTTPS."
  NGINX_SRC="$WEB_DIR/deploy/nginx-ssl.conf"
else
  echo "    No Let's Encrypt certificate found yet; configuring HTTP."
  NGINX_SRC="$WEB_DIR/deploy/nginx-http.conf"
fi

if [ -d /etc/nginx/conf.d ] && [ -f /etc/nginx/conf.d/aspiring-media.conf ]; then
  sudo cp "$NGINX_SRC" /etc/nginx/conf.d/aspiring-media.conf
elif [ -d /etc/nginx/sites-enabled ]; then
  sudo cp "$NGINX_SRC" /etc/nginx/sites-available/aspiring-media
  sudo ln -sf /etc/nginx/sites-available/aspiring-media /etc/nginx/sites-enabled/aspiring-media
  sudo rm -f /etc/nginx/sites-enabled/default
else
  sudo cp "$NGINX_SRC" /etc/nginx/conf.d/aspiring-media.conf
fi

sudo nginx -t
sudo systemctl reload nginx

echo "==> Verifying live application on 127.0.0.1:${APP_PORT}..."
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${APP_PORT}/" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

HOME_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${APP_PORT}/")
ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${APP_PORT}/admin/login")
STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${APP_PORT}/api/hosting-status")

echo "    GET /                          -> HTTP ${HOME_CODE}"
echo "    GET /admin/login               -> HTTP ${ADMIN_CODE}"
echo "    GET /api/hosting-status (anon) -> HTTP ${STATUS_CODE}"

if [ "$HOME_CODE" != "200" ] || [ "$ADMIN_CODE" != "200" ] || [ "$STATUS_CODE" != "403" ]; then
  sudo systemctl status aspiring-web --no-pager -n 30 || true
  exit 1
fi

echo "==> Deployment complete for https://${DOMAIN}"
