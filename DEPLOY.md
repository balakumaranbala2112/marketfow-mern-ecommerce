# MarketFlow Deployment Guide (Linux + Docker Compose + HTTPS)

This guide covers deploying MarketFlow on an Ubuntu/Debian Linux server using Docker Compose, with a custom domain and HTTPS terminated by Caddy (or Nginx + Certbot) on the host.

---

## 1. Prerequisites

- Linux server (Ubuntu 22.04/24.04 or Debian 12) with Docker Engine and Docker Compose plugin (`docker compose version`).
- DNS `A` record pointing your domain (e.g. `shop.example.com`) to the server's public IPv4 address.

---

## 2. Firewall Ports (`ufw`)

Allow only SSH, HTTP, and HTTPS on the server. MongoDB (`27017`) and the Express API (`5000`) stay private inside Docker networks.

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

---

## 3. Clone & Configure Environment Variables

```bash
git clone <your-repo-url> marketflow
cd marketflow
cp .env.example .env
chmod 600 .env
nano .env
```

### Required Environment Variables in `.env`

| Variable | Example / Requirement | Purpose |
|---|---|---|
| `MONGO_ROOT_USER` | `rootadmin` | MongoDB root username |
| `MONGO_ROOT_PASSWORD` | Strong random password | MongoDB root password |
| `MONGO_APP_USER` | `marketflow_app` | Application DB user (created by `mongo-init/01-create-user.js`) |
| `MONGO_APP_PASSWORD` | Strong random password | Application DB password |
| `CLIENT_PORT` | `127.0.0.1:8080` | Binds client container to localhost when host proxy handles `80`/`443` (omit or set `80` for direct HTTP) |
| `NODE_ENV` | `production` | Enables production security & proxy trust |
| `PORT` | `5000` | Internal Express port |
| `CLIENT_URL` | `https://shop.example.com` | Public frontend URL (used in reset emails and CORS) |
| `CORS_ALLOWED_ORIGINS` | `https://shop.example.com` | Comma-separated allowed CORS origins |
| `JWT_ACCESS_SECRET` | Random 32+ character string (`openssl rand -hex 32`) | Signs JWT access tokens (server exits if `< 32` chars) |
| `JWT_ACCESS_EXPIRES_IN` | `1d` | JWT expiration |
| `BCRYPT_SALT_ROUNDS` | `12` | Password hashing cost (`>= 10`) |
| `API_DOCS_ENABLED` | `false` | Keep `false` in production (or `true` to expose `/api-docs`) |

Optional integrations (enable when ready):
- **Razorpay**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_CURRENCY=INR`, `RAZORPAY_WEBHOOK_SECRET`
- **Cloudinary**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Email (SMTP)**: `EMAIL_ENABLED=true`, `EMAIL_HOST`, `EMAIL_PORT=587`, `EMAIL_SECURE=false`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM_NAME`, `EMAIL_FROM_ADDRESS`

---

## 4. Build & Start Containers

```bash
docker compose up --build -d
docker compose ps
```

Verify all three services (`mongo`, `server`, `client`) are `Up` and `healthy`:

```bash
docker compose logs --tail=50 server
curl -fsS http://127.0.0.1:8080/api/v1/products > /dev/null && echo "API proxy OK"
```

---

## 5. Enable HTTPS with Domain (Caddy on Host)

Install Caddy on the host (`sudo apt install -y caddy`) and set `/etc/caddy/Caddyfile`:

```caddy
shop.example.com {
    encode gzip
    reverse_proxy 127.0.0.1:8080
}
```

Reload Caddy to automatically provision and renew TLS certificates via Let's Encrypt:

```bash
sudo systemctl reload caddy
curl -fsS https://shop.example.com/health
```

*(If using Nginx + Certbot on the host instead, proxy `location /` to `http://127.0.0.1:8080` and run `sudo certbot --nginx -d shop.example.com`.)*

---

## 6. Seed Demo Accounts Inside the Container

`seed:demo` safely creates/updates `demo.customer@marketflow.com` and `demo.admin@marketflow.com` (`isDemo: true`) without deleting existing data:

```bash
docker compose exec server npm run seed:demo
```

To seed an initial non-demo admin (requires `SEED_ADMIN_PASSWORD` in `.env` or inline):

```bash
docker compose exec -e SEED_ADMIN_PASSWORD='StrongAdminPassword123!' server npm run seed:admin
```

> **Note:** `npm run seed:fresh` is blocked when `NODE_ENV=production`.

---

## 7. Backups & Restore

### Create a Timestamped MongoDB Backup

```bash
mkdir -p backups
set -a && source .env && set +a
docker compose exec -T mongo mongodump \
  --username "$MONGO_ROOT_USER" \
  --password "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  --db mernapp \
  --archive --gzip > "backups/mernapp-$(date +%F-%H%M%S).archive.gz"
```

### Restore from a Backup

```bash
set -a && source .env && set +a
docker compose exec -T mongo mongorestore \
  --username "$MONGO_ROOT_USER" \
  --password "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  --nsInclude "mernapp.*" \
  --drop \
  --archive --gzip < backups/mernapp-YYYY-MM-DD-HHMMSS.archive.gz
```

---

## 8. Rollback

1. Check recent commits and switch back to the previous known-good commit or tag:
   ```bash
   git log -n 5 --oneline
   git checkout <previous-commit-or-tag>
   ```
2. Rebuild and restart the application containers:
   ```bash
   docker compose up --build -d
   docker compose ps
   ```
3. If a database schema/data change also needs reverting, restore the pre-deploy backup using `mongorestore` above.
