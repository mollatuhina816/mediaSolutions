# AWS Ubuntu EC2 Deployment Guide (via GitHub)

This guide deploys both the **React (Vite) frontend** and the **FastAPI backend** onto a single **AWS Ubuntu EC2** server using **Nginx** + **systemd**, pulling code directly from GitHub (`https://github.com/mollatuhina816/mediaSolutions`).

---

## 1. AWS EC2 Security Group (Ports to Open)
In the AWS EC2 Console → **Security Groups** → **Inbound rules**, allow:
- **SSH (`22`)** — your IP
- **HTTP (`80`)** — `0.0.0.0/0`
- **HTTPS (`443`)** — `0.0.0.0/0`

---

## 2. One-Time Ubuntu Server Setup
SSH into your EC2 instance (`ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>`) and run:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx python3 python3-venv python3-pip curl

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

---

## 3. Clone the Project from GitHub
```bash
sudo mkdir -p /var/www/mediaSolutions
sudo chown -R ubuntu:ubuntu /var/www/mediaSolutions
git clone https://github.com/mollatuhina816/mediaSolutions.git /var/www/mediaSolutions
cd /var/www/mediaSolutions
```

---

## 4. Configure Backend Environment (`backend/.env`)
Copy the example file and set a strong admin password + your domain/EC2 IP in `CORS_ORIGINS`:

```bash
cp backend/.env.example backend/.env
nano backend/.env
```

Recommended settings inside `backend/.env`:
```env
# Leave DATABASE_URL empty to use persistent SQLite at backend/aspiring_media.db,
# or point it to PostgreSQL (RDS / local Postgres).
DATABASE_URL=

# Replace with your domain and/or EC2 public IP
CORS_ORIGINS=https://aspiringmediasolutions.in,https://www.aspiringmediasolutions.in,http://<EC2_PUBLIC_IP>

# REQUIRED: Set a strong password for /admin
ADMIN_PASSWORD=your-strong-admin-password
ADMIN_SESSION_MINUTES=120
AUTO_APPROVE_PUBLIC_REVIEWS=false
```

---

## 5. Install Dependencies & Build Frontend
```bash
cd /var/www/mediaSolutions

# Backend Python virtualenv
python3 -m venv backend/.venv
backend/.venv/bin/pip install --upgrade pip
backend/.venv/bin/pip install -r backend/requirements.txt

# Frontend build (outputs to dist/)
npm ci
npm run build
```

---

## 6. Start FastAPI as a Background Service (`systemd`)
```bash
sudo cp /var/www/mediaSolutions/deploy/aspiring-media-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable aspiring-media-backend
sudo systemctl start aspiring-media-backend
sudo systemctl status aspiring-media-backend
```

Verify the API is responding locally on the EC2 server:
```bash
curl -s http://127.0.0.1:8000/api/health
```

---

## 7. Configure Nginx Reverse Proxy
```bash
sudo cp /var/www/mediaSolutions/deploy/nginx.conf /etc/nginx/sites-available/aspiring-media
sudo ln -sf /etc/nginx/sites-available/aspiring-media /etc/nginx/sites-enabled/aspiring-media
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

Now open `http://<EC2_PUBLIC_IP>` (or your domain) in your browser!

---

## 8. Enable Free HTTPS SSL (Once Your Domain Points to EC2)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d aspiringmediasolutions.in -d www.aspiringmediasolutions.in
```

---

## 9. Deploying Future Updates from GitHub
Whenever you push new changes from your computer to GitHub (`git push`), SSH into your EC2 server and run:

```bash
bash /var/www/mediaSolutions/deploy/redeploy.sh
```
