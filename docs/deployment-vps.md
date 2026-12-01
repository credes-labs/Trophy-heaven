# Deploying to one VPS (Hostinger)

The whole site runs in Docker on one server. CI builds the images; the server pulls them and
swaps containers, so it never compiles anything. `docs/deployment.md` (Render + Vercel) stays
as the alternative.

| File | Purpose |
|------|---------|
| `deploy/compose.yml` | Caddy, storefront, Medusa, Postgres 16, Redis, Meilisearch |
| `deploy/caddy/Caddyfile` | HTTPS, security headers, holds requests while a container restarts |
| `deploy/deploy.sh <tag>` | Pull, migrate, swap Medusa, swap storefront, roll back if unhealthy |
| `deploy/.env.example` | Every setting; copy to `deploy/.env` on the server |

Only Caddy publishes ports (80 and 443). Uploads are on the `uploads` volume, so R2 is not needed.
Memory limits add up to about 6 GB: KVM 4 (16 GB) is comfortable, KVM 2 (8 GB) is the minimum.

## Before the first deploy

1. Check what else runs on the server and that ports 80 and 443 are free.
2. Point A records for the site and API domains at the server. If the server has IPv6, add
   matching AAAA records or none at all. Certificates are issued on first start.
3. Hostinger firewall: allow 22, 80, 443/tcp and 443/udp. It drops everything else.
4. Install Docker Engine with the Compose plugin, put `deploy/` in `/opt/trophy-heaven/deploy`,
   then `cp .env.example .env && chmod 600 .env` and fill it in.
5. From inside a container, check `https://API_DOMAIN` resolves to the public IP and answers.
   Image resizing and the photo import use the public address, and Next.js refuses private IPs.

## First deploy

The storefront image needs a running API at build time (it pre-renders the catalogue) and the
publishable key, so the backend goes first. Set `IMAGE_TAG` in `.env` to the Medusa image's tag:

```bash
docker compose up -d --wait postgres redis meilisearch
# Moving an existing site: restore its database and uploads here.
docker compose run --rm medusa-migrate          # prints the publishable key
docker compose up -d caddy medusa
docker compose exec medusa medusa user -e owner@example.com -p '...'   # new databases only
```

Then build the storefront with the build arguments in `apps/storefront/Dockerfile` and
`STOREFRONT_SERVER_KEY` as the `storefront_server_key` build secret, and run `./deploy.sh <tag>`.
If the API was unreachable during that build, `/shop` is empty for its first five minutes. CI must
check `/health` before building.

## Later deploys and rollback

`./deploy.sh <tag>`; run it again with an older tag to go back. Migrations run while the old
version still serves and are never undone, so a release must not drop a column the previous one
reads. Settings changes: edit `.env`, then `./deploy.sh <current tag>`. `NEXT_PUBLIC_*` values
need a new storefront image.

## Moving from Railway

- Railway's Postgres major version must be 16 or lower to restore directly. Check it first.
- Copy the uploads volume into the `uploads` volume.
- File URLs in the database are absolute (`https://<railway>/static/…`): products, order and cart
  metadata must be rewritten to `https://API_DOMAIN/static/…`.
- Keep `JWT_SECRET` if signed-in customers should stay signed in.

## Going live

Set `ROBOTS_TAG=all`, clear `OTP_TEST_MODE` and `ALLOW_TEST_PAYMENTS`, add the Razorpay values
(also `NEXT_PUBLIC_RAZORPAY_*` in the storefront build) and run
`docker compose exec medusa medusa exec ./src/scripts/enable-razorpay.js`. A `www` redirect needs
its own block in the Caddyfile.

## Not set up yet

CI image builds, nightly database and uploads backups, and the server itself (Phase 2).
