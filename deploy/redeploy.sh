#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/mediaSolutions}"
BRANCH="${BRANCH:-main}"

echo "==> Updating repository in $APP_DIR ($BRANCH)..."
cd "$APP_DIR"
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "==> Installing Python backend dependencies..."
if [ ! -d "$APP_DIR/backend/.venv" ]; then
  python3 -m venv "$APP_DIR/backend/.venv"
fi
"$APP_DIR/backend/.venv/bin/pip" install --upgrade pip
"$APP_DIR/backend/.venv/bin/pip" install -r "$APP_DIR/backend/requirements.txt"

echo "==> Building React frontend..."
npm ci
npm run build

echo "==> Ensuring uploads directory permissions..."
mkdir -p "$APP_DIR/backend/uploads"
sudo chown -R "$(whoami):$(whoami)" "$APP_DIR/backend/uploads"
sudo chmod -R o+rX "$APP_DIR/dist" "$APP_DIR/backend/uploads"

echo "==> Restarting backend service and reloading Nginx..."
sudo systemctl restart aspiring-media-backend
sudo systemctl reload nginx

echo "==> Deployment complete! Checking backend status..."
sudo systemctl status aspiring-media-backend --no-pager -n 10
