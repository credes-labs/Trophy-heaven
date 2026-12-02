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
`docker compose exec medusa medusa exec ./src/scripts/enable-razorpay.js`. `www.SITE_DOMAIN`
redirects to the bare domain (its DNS record must point at the server too).

After deploy, verify the homepage and a product return HTTP 200 with no `noindex` in
response headers or page metadata. Check that `/robots.txt` points at the public
`/sitemap.xml` and that the sitemap lists the public product and category URLs.
Verify the domain property in [Google Search Console](https://search.google.com/search-console)
using the DNS TXT record Google provides. Submit the sitemap in Sitemaps, then use
URL Inspection to test the live homepage and request indexing. Check the Page
Indexing report after Google processes the sitemap.

## Backups

`deploy/backup.sh` runs from root's crontab at 02:30 and writes `/opt/trophy-heaven/backups`
(7 daily, 4 weekly). Each run checks the dump with `pg_restore --list`. For an off-site copy, run
`rclone config` on the server and create a remote named `offsite` (R2, B2 or Google Drive); the
next run uploads to it and keeps 30 days. Restore commands are in the script's header. Hostinger's
own backup restores the whole server only.

## The live server (2026-12-02)

Hostinger KVM 2, Mumbai, `189.72.190.38`, Ubuntu 24.04. Code in `/opt/trophy-heaven/src`, stack in
`/opt/trophy-heaven/deploy`, backups in `/opt/trophy-heaven/backups`. SSH as root with the
`trophy-heaven-deploy` key only. Domains `trophyheaven.com` (www redirects) and
`api.trophyheaven.com` since 2026-12-02 (before that `189-72-190-38.sslip.io`; see
`docs/changes/L3/080-trophyheaven-domain.md` for moving domains).

## Automatic deploys

Every push to `main` that passes lint, typecheck, tests, build and integration runs the `deploy`
job in `.github/workflows/ci.yml`: it builds both images, pushes them to GHCR tagged with the
short commit SHA, then runs `ssh root@VPS_HOST deploy <sha>`. The CI key in `authorized_keys` is
forced to `/opt/trophy-heaven/ci-deploy.sh` (from `deploy/ci-deploy.sh`), which can do nothing
else: it checks out that commit, copies `compose.yml`, `deploy.sh`, `backup.sh` and the Caddyfile
into `/opt/trophy-heaven/deploy`, logs in to GHCR with the job's short-lived token and runs
`deploy.sh`. Runs on `main` are never cancelled by a newer push.

Repository settings (Settings → Secrets and variables → Actions). The job is skipped while
`SITE_DOMAIN` is unset.

| Kind | Name | Value |
|------|------|-------|
| Secret | `VPS_SSH_KEY` | private half of the `trophy-heaven-ci` key |
| Secret | `STOREFRONT_SERVER_KEY` | same as in the server's `.env` |
| Variable | `VPS_HOST` | server IP |
| Variable | `VPS_KNOWN_HOSTS` | `ssh-keyscan -t ed25519 <ip>` output line |
| Variable | `SITE_DOMAIN`, `API_DOMAIN` | as in `.env` |
| Variable | `MEDUSA_PUBLISHABLE_KEY` | printed by `medusa-migrate` |
| Variable | `RAZORPAY_ENABLED`, `RAZORPAY_KEY_ID` | at launch |

Rollback: re-run an older successful run's deploy job, or on the server
`cd /opt/trophy-heaven/deploy && ./deploy.sh <older sha>`.

Without CI (or when it is down), build on the server and deploy without pulling:

```bash
cd /opt/trophy-heaven/src && git pull && TAG=$(git rev-parse --short=7 HEAD)
docker build -f apps/medusa/Dockerfile -t ghcr.io/credes-labs/trophy-heaven-medusa:$TAG .
set -a; . ../deploy/.env; set +a
docker build -f apps/storefront/Dockerfile -t ghcr.io/credes-labs/trophy-heaven-storefront:$TAG \
  --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://$API_DOMAIN \
  --build-arg NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=<key> \
  --build-arg NEXT_PUBLIC_BASE_URL=https://$SITE_DOMAIN \
  --secret id=storefront_server_key,env=STOREFRONT_SERVER_KEY .
cd ../deploy && SKIP_PULL=1 ./deploy.sh $TAG
```

## Not set up yet

An off-site backup target.
