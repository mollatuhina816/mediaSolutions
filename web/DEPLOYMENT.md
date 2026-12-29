# AWS EC2 Deployment Guide (GitHub Actions) — `aspiringmediasolutions.in`

Because your shared EC2 is a 1 GB RAM instance, **GitHub Actions (7 GB RAM)** runs `npm run migrate` and `npm run build` over an SSH tunnel to your EC2 PostgreSQL database, then uploads the finished `.next/` bundle to EC2 and runs the app on free port **`3100`**.

---

## 1. Add 3 Secrets in GitHub

Open **https://github.com/mollatuhina816/mediaSolutions/settings/secrets/actions** → **New repository secret**:

| Secret | Value |
| --- | --- |
| `EC2_HOST` | Your EC2 public IPv4 address |
| `EC2_USER` | `ec2-user` |
| `EC2_SSH_KEY` | Full contents of your `.pem` private key (including `-----BEGIN ...-----` and `-----END ...-----`) |
| `PROD_ENV` *(optional)* | Only needed if `/var/www/mediaSolutions/web/.env` does not already exist on EC2 |

---

## 2. Trigger the Deployment

1. Open **https://github.com/mollatuhina816/mediaSolutions/actions**
2. Click **Deploy to AWS EC2** → **Run workflow** (set `run_seed` to `true` only if you want starter sample content seeded into `aspiring_web_prod`).

### What happens automatically (~2–3 minutes total)
1. GitHub Actions opens an SSH tunnel to your EC2's `127.0.0.1:5432` PostgreSQL (`aspiring_web_prod`).
2. Reads `/var/www/mediaSolutions/web/.env` from EC2 (or `PROD_ENV` if set) and runs `npm ci`, `npm run migrate`, and `npm run build` on GitHub's **7 GB RAM** runner.
3. Syncs `web/` and the finished `.next/` build to `/var/www/mediaSolutions/web/` (preserving `.env`, `node_modules/`, and `media/`).
4. Stops the old `aspiring-media-backend` service, starts `aspiring-web.service` on **`127.0.0.1:3100`**, updates only `/etc/nginx/conf.d/aspiring-media.conf` (keeping your existing Certbot SSL intact), and verifies HTTP `200` on `/` and `/admin/login`.

---

## 3. Verify Live

- **Website:** https://aspiringmediasolutions.in
- **Admin Panel:** https://aspiringmediasolutions.in/admin (sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `/var/www/mediaSolutions/web/.env`)
- **Health check (while signed in as Admin):** https://aspiringmediasolutions.in/api/hosting-status
