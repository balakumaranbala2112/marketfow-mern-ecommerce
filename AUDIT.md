# MarketFlow audit (27 Dec 2026)

Your source code was not changed. Tests ran on a copy with Node 22 (your Dockerfiles use Node 24), MongoDB 8.3 (Compose uses 8.0) and seeded data.

## What works

- Server and client dependencies install, and the client builds.
- The seed script runs, the API starts, and admin and customer logins work.
- Products, categories, profile, cart, wishlist, orders and the admin summary return 200.
- A customer gets 403 on an admin route; no token gets 401.
- Razorpay signatures are checked with a timing-safe compare (code review).

## P0: Docker deployment will not work

| Issue | File | Fix |
|---|---|---|
| `CMD` runs `src/server.js`, which does not exist. `server.js` is at the server root and is never copied. | `server/Dockerfile` | `COPY server.js ./` and `CMD ["node","server.js"]` |
| `nginx.conf` is empty, and it replaces the default config, so nothing is served. | `client/nginx.conf` | Listen on 8080, add SPA fallback (`try_files`), proxy `/api/` to `server:5000` |
| Port is mapped `80:80`, but the unprivileged image should listen on a high port. | `compose.yaml`, `client/Dockerfile` | `80:8080`, `EXPOSE 8080` |
| Compose passes only `NODE_ENV` and `MONGO_URI`. The server requires `JWT_ACCESS_SECRET` and exits without it. | `compose.yaml` | Add `env_file` or list all variables |
| Production logger writes to `logs/`, while the container runs as `node` and `/app` is owned by root (likely failure). | `server/Dockerfile`, `logger.js` | Log to console only |

Also set `CORS_ALLOWED_ORIGINS` and `CLIENT_URL` to the public URL.

## P1: Bugs and security

1. **Overselling (reproduced).** With stock 1, two customers ordering at the same moment both got 201. Use a conditional update (`stock: {$gte: qty}` with `$inc`) in both `order.controller.js` and `payment.controller.js`, inside a transaction (needs a MongoDB replica set).
2. **Unpaid online orders hold stock** until an admin calls the cleanup endpoint. The cart is also cleared before payment. Schedule the cleanup, and clear the cart after payment.
3. **Late payment on a cancelled order is ignored** by the webhook, so money can be taken with no order or refund. Flag it and refund.
4. **Coupon count can double** if verify and webhook run together. Mark the order paid with one atomic update.
5. **Nodemailer has high-severity advisories.** Upgrade to the fixed major version and retest email. The client audit found 0.
6. **Known passwords and destructive seed.** Seed scripts hold fixed admin passwords (two different ones), and `seed --fresh` deletes data with no production guard.
7. **API docs are on unless disabled.** Set `API_DOCS_ENABLED=false`, or keep them on deliberately for recruiters.

## P2: Code quality

- ESLint reports 16 errors and 5 warnings: duplicate `icon` keys in `Toast.jsx`, refs read during render, state set inside effects, an async Promise executor and unused imports.
- No tests. Start with auth, order stock and payment verification.
- Order creation logic is duplicated between the order and payment controllers. Move it into `services/order.service.js`.
- Several pages are 500 to 835 lines. Split them into feature components.
- Admin and customer order lists have no pagination.
- The JS bundle is 653 kB. Lazy-load admin routes.
- `client/.env.example` is empty, and Vite has no `/api` proxy, so a fresh clone needs `VITE_API_URL` set.

## UI consistency

- `client/src/index.css` already defines a theme (ink primary, amber accent). Build `DESIGN.md` from it.
- It also defines blue, violet, purple, sky, rose, orange and other families, and pages use them directly. This is a likely cause of the mixed look.
- Keep primary, accent, neutrals, and success/warning/danger. Replace the rest.

## Demo logins

- Add user and admin buttons to `LoginPage.jsx`.
- Enforce demo-admin read-only **on the server**: block every create, update, delete, upload and user block.
- Block password and profile changes for both demo accounts.
- Show only fake data to the demo admin, because real sign-ups would appear in the user and order lists.

## Not tested

Docker build and Compose, the UI in a browser, live Razorpay payments and webhooks, Cloudinary uploads, and email delivery.

## Fix order

1. Docker (P0)
2. Stock and payment bugs
3. Demo accounts
4. Lint and tests
5. Design system and page redesign
6. Refactor large files