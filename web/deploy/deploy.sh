#!/usr/bin/env bash
set -euo pipefail

WEB_DIR="${WEB_DIR:-/var/www/mediaSolutions/web}"
DOMAIN="${DOMAIN:-aspiringmediasolutions.in}"
APP_USER="${APP_USER:-$(whoami)}"
RUN_SEED="${RUN_SEED:-auto}"

cd "$WEB_DIR"

if [ ! -f "$WEB_DIR/.env" ]; then
  echo "ERROR: $WEB_DIR/.env is missing. Set the PROD_ENV GitHub secret or create .env on the server." >&2
  exit 1
fi
chmod 600 "$WEB_DIR/.env"

echo "==> Checking Node.js version (requires >= 22.23.5, installing 24.x if needed)..."
NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
  if [ "$NODE_MAJOR" -ge 24 ]; then
    NEED_NODE=0
  fi
fi
if [ "$NEED_NODE" -eq 1 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
node -v

echo "==> Checking PostgreSQL..."
if ! command -v psql >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y postgresql postgresql-contrib
fi
sudo systemctl enable --now postgresql

echo "==> Ensuring local PostgreSQL role and database exist (when DATABASE_URL is local)..."
set -a
# shellcheck disable=SC1091
source "$WEB_DIR/.env"
set +a

DB_INFO=$(node -e '
  const u = new URL(process.env.DATABASE_URL || "");
  if (!["127.0.0.1", "localhost"].includes(u.hostname)) process.exit(0);
  const db = u.pathname.replace(/^\//, "");
  const user = decodeURIComponent(u.username);
  const pass = decodeURIComponent(u.password);
  console.log(JSON.stringify({ db, user, pass }));
')

if [ -n "$DB_INFO" ]; then
  DB_NAME=$(node -e "console.log(JSON.parse(process.argv[1]).db)" "$DB_INFO")
  DB_USER=$(node -e "console.log(JSON.parse(process.argv[1]).user)" "$DB_INFO")
  DB_PASS=$(node -e "console.log(JSON.parse(process.argv[1]).pass)" "$DB_INFO")

  if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1; then
    printf 'CREATE ROLE "%s" LOGIN PASSWORD :\x27v_pass\x27;\n' "$DB_USER" \
      | sudo -u postgres psql -v ON_ERROR_STOP=1 -v v_pass="$DB_PASS"
  fi
  if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1; then
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\" OWNER \"${DB_USER}\";"
  fi
  sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE \"${DB_NAME}\" TO \"${DB_USER}\";" >/dev/null
fi

echo "==> Installing dependencies..."
npm ci

echo "==> Running database migrations..."
npm run migrate

if [ "$RUN_SEED" = "true" ]; then
  echo "==> Running seed (explicitly requested)..."
  npm run seed
elif [ "$RUN_SEED" = "auto" ]; then
  ROW_COUNT=$(node -e '
    const pg = require("pg");
    (async () => {
      const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
      await c.connect();
      const { rows } = await c.query("select (select count(*)::int from projects) + (select count(*)::int from posts) as n");
      console.log(rows[0].n);
      await c.end();
    })().catch(() => console.log("1"));
  ')
  if [ "$ROW_COUNT" = "0" ]; then
    echo "==> Fresh database detected; running initial seed..."
    npm run seed
  fi
fi

echo "==> Building Next.js + Payload CMS..."
npm run build

echo "==> Stopping legacy FastAPI backend service (if running)..."
sudo systemctl disable --now aspiring-media-backend 2>/dev/null || true

echo "==> Installing and starting aspiring-web systemd service..."
mkdir -p "$WEB_DIR/media"
sed -e "s|__APP_USER__|${APP_USER}|g" -e "s|__WEB_DIR__|${WEB_DIR}|g" \
  "$WEB_DIR/deploy/aspiring-web.service" | sudo tee /etc/systemd/system/aspiring-web.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable aspiring-web
sudo systemctl restart aspiring-web

echo "==> Configuring Nginx for ${DOMAIN}..."
if [ -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]; then
  echo "    Existing Let's Encrypt certificate found; preserving HTTPS."
  sudo cp "$WEB_DIR/deploy/nginx-ssl.conf" /etc/nginx/sites-available/aspiring-media
else
  echo "    No Let's Encrypt certificate found yet; configuring HTTP first."
  sudo cp "$WEB_DIR/deploy/nginx-http.conf" /etc/nginx/sites-available/aspiring-media
fi
sudo ln -sf /etc/nginx/sites-available/aspiring-media /etc/nginx/sites-enabled/aspiring-media
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "==> Verifying live application..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/ >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

HOME_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/)
ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/admin/login)
STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/hosting-status)

echo "    GET /                  -> HTTP ${HOME_CODE}"
echo "    GET /admin/login       -> HTTP ${ADMIN_CODE}"
echo "    GET /api/hosting-status (anon) -> HTTP ${STATUS_CODE}"

if [ "$HOME_CODE" != "200" ] || [ "$ADMIN_CODE" != "200" ] || [ "$STATUS_CODE" != "403" ]; then
  sudo systemctl status aspiring-web --no-pager -n 30 || true
  exit 1
fi

echo "==> Deployment complete for https://${DOMAIN}"
