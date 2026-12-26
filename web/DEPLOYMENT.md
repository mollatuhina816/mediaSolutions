# AWS EC2 Deployment Guide (GitHub Actions) — `aspiringmediasolutions.in`

This project is deployed to your existing **AWS Ubuntu EC2** server automatically via GitHub Actions (`.github/workflows/deploy-ec2.yml`), replacing the legacy Vite + FastAPI app on **`aspiringmediasolutions.in`** with the unified **Next.js 16 + Payload CMS 3 + PostgreSQL** app in `web/`.

---

## 1. Add 4 Secrets in GitHub

Open your repository on GitHub → **Settings → Secrets and variables → Actions → New repository secret**, and add:

| Secret | Value |
| --- | --- |
| `EC2_HOST` | Your EC2 public IPv4 address (e.g. `13.232.x.x`) |
| `EC2_USER` | Your EC2 SSH username (usually `ubuntu`) |
| `EC2_SSH_KEY` | Full contents of your `.pem` private key (including `-----BEGIN ...-----` and `-----END ...-----`) |
| `PROD_ENV` | Full contents of your production `web/.env` (template below) |

### Template for `PROD_ENV`

Generate a random `PAYLOAD_SECRET` first (`openssl rand -base64 32`):

```env
NODE_ENV=production
DATABASE_URL=postgres://aspiring_user:REPLACE_WITH_STRONG_DB_PASSWORD@127.0.0.1:5432/aspiring_prod
PAYLOAD_SECRET=REPLACE_WITH_24_PLUS_CHAR_RANDOM_SECRET
SERVER_URL=https://aspiringmediasolutions.in

# Creates the first Admin account automatically on startup while the users table is empty (>= 12 chars)
ADMIN_EMAIL=admin@aspiringmediasolutions.in
ADMIN_PASSWORD=REPLACE_WITH_12_PLUS_CHAR_PASSWORD

# Optional integrations (leave blank if not used yet)
RESEND_API_KEY=
EMAIL_FROM=
R2_ACCOUNT_ID=
R2_BUCKET=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_PUBLIC_URL=
BUNNY_LIBRARY_ID=
BUNNY_API_KEY=
BUNNY_CDN_HOST=
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

---

## 2. Trigger the Deployment

- **Automatic**: Every push to `main` touching `web/**` deploys automatically.
- **Manual**: Go to **Actions → Deploy to AWS EC2 → Run workflow**.

### What the workflow does on your EC2 server (`web/deploy/deploy.sh`)

1. Syncs `web/` to `/var/www/mediaSolutions/web/` (preserving uploaded `media/`).
2. Writes `/var/www/mediaSolutions/web/.env` (`chmod 600`) from `PROD_ENV`.
3. Ensures **Node.js 24+** and **PostgreSQL** are installed and running.
4. Automatically creates the local PostgreSQL user & database from `DATABASE_URL` if they don't exist yet.
5. Runs `npm ci`, `npm run migrate`, initial `npm run seed` (only if the database is empty), and `npm run build`.
6. Stops & disables the old `aspiring-media-backend` FastAPI service and starts the new `aspiring-web` systemd service on `127.0.0.1:3000`.
7. Updates `/etc/nginx/sites-available/aspiring-media` to reverse-proxy `aspiringmediasolutions.in` to `127.0.0.1:3000` (automatically preserving your existing Let's Encrypt SSL certificate if present) and reloads Nginx.
8. Verifies `GET /` (`200`), `GET /admin/login` (`200`), and `GET /api/hosting-status` (`403` unauthenticated).

---

## 3. SSL Certificate (Only If Not Already Installed on EC2)

If HTTPS wasn't already configured on the EC2 server, SSH in once after the first workflow run and execute:

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d aspiringmediasolutions.in -d www.aspiringmediasolutions.in
sudo certbot renew --dry-run
```

*(Future GitHub Actions deploys automatically detect `/etc/letsencrypt/live/aspiringmediasolutions.in/fullchain.pem` and keep HTTPS enabled.)*

---

## 4. Access `/admin` & Post-Deploy Checklist

1. Open **`https://aspiringmediasolutions.in/admin`** and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
   - Public registration is disabled; the first Admin is created automatically on startup by `src/hooks/createFirstAdmin.ts`.
   - After signing in, create a second backup Admin account in **Users**, remove `ADMIN_PASSWORD` from `PROD_ENV`, and optionally turn on **Two-step sign-in** (see `LOGIN_FLOW.md`).
2. While signed in as Admin, open **`https://aspiringmediasolutions.in/api/hosting-status`** to confirm Node, PostgreSQL, and migrations are healthy.
3. Submit a test enquiry at **`https://aspiringmediasolutions.in/contact`** and verify it appears under **Enquiries** in `/admin`.
