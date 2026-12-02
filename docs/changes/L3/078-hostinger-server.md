# 078 — The shop runs on the Hostinger server

- Date: 2026-12-02 · Branch: main
- Layer-2 anchor: WP-126

## Context / why

The client bought a Hostinger KVM 2 (2 vCPU, 8 GB, 100 GB NVMe, Mumbai) to replace Railway and
Vercel. Phase 1 (`deploy/`) had only been rehearsed locally.

## Decisions made (and alternatives rejected)

- **Fresh database from the seeds**, not a copy of Railway: Railway's public database address was
  not available (its TCP proxy is off). The seeds give the same 89 products, prices and photos;
  Railway's test orders, test customers and admin edits did not come across. They can still be
  restored over this database before launch (`docs/deployment-vps.md`, Moving from Railway).
- **Images built on the server** for the first deploy (`SKIP_PULL=1`), because the CI build and
  GitHub secrets do not exist yet. About three minutes each on 2 vCPU with 4 GB swap.
- **Temporary domains** `189-72-190-38.sslip.io` and `api.189-72-190-38.sslip.io` (sslip.io answers
  with the IP in the name), with real Let's Encrypt certificates, until the client's domain exists.
- **Client-test mode**: `OTP_TEST_MODE=true`, `ALLOW_TEST_PAYMENTS=true`, `noindex`.
- **Backups**: `deploy/backup.sh` nightly at 02:30 (database dump checked with `pg_restore --list`,
  uploads tarball), 7 daily and 4 weekly copies, uploaded to an rclone remote named `offsite` once
  one is configured. Hostinger's daily whole-server backup is on.
- **Server hardening**: key-only SSH (`trophy-heaven-deploy` ed25519 key), fail2ban, unattended
  security upgrades, Hostinger firewall (22, 80, 443 TCP/UDP, drop everything else), Asia/Kolkata.

## Changes (file → what)

- `deploy/backup.sh` (new): nightly backup and retention, restore commands in its header
- `docs/deployment-vps.md`: the live server, building on the server, backups
- Server: `/opt/trophy-heaven/{src,deploy,backups}`; `deploy/.env` generated there (secrets never
  left the server)

## Gotchas for future work

- No admin user yet: `docker compose --env-file .env exec medusa medusa user -e <email> -p '<password>'`.
- The seed printed two publishable keys; both reach the sales channel. The storefront is built with
  the one `bootstrap` prints last (`pk_c4b0…`).
- `docker compose` on the server needs `--env-file .env` from `/opt/trophy-heaven/deploy`.
- `next/image` resizing fetches `https://api.…/static/…` through the public IP; it works because the
  API domain resolves publicly.

## Verification (commands + evidence)

From outside: every page 200 in 0.15–0.75 s, HTTP redirects to HTTPS, port 5432 unreachable, 89/89
photos served from `/static` and resized. Browser runs against the live server: studio flow 14/14
(proof upload, cart spec, saved design), sign-in/checkout/security 22/22 (OTP, test order, account
lock after sign-out, emailpass closed, OTP guessing limits, wishlist, search, contact form). Backup
run: 8.1 MB, dump lists cleanly. Idle memory 1.9 GB of 7.8 GB.
Not verified: email and SMS (no Resend/MSG91 keys), Razorpay (not set), admin login (no user).
