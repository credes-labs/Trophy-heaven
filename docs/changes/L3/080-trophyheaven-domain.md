# 080 — The shop moves to trophyheaven.com

- Date: 2026-12-02 · Branch: main
- Layer-2 anchor: WP-128

## Context / why

The client already owned `trophyheaven.com` (Hostinger DNS, parked). The server ran on the
temporary `189-72-190-38.sslip.io`.

## Decisions made (and alternatives rejected)

- **DNS**: `@` and `api` A records to 189.72.190.38; `www` stays a CNAME to the apex and Caddy
  redirects it. Hostinger Reach mail records (SPF, DKIM CNAMEs, DMARC) untouched. No AAAA records.
- **Rewrote stored links instead of reseeding**, so the publishable key and data stay: every text
  and JSON column with `https://api.189-72-190-38.sslip.io` changed to `https://api.trophyheaven.com`
  in one transaction (image, product thumbnail, cart and order lines, saved designs). Workflow
  history was left alone. Search reindexed by `medusa-migrate`.
- Still client-test mode and `noindex` until launch.

## Changes (file → what)

- Server `.env`: `SITE_DOMAIN=trophyheaven.com`, `API_DOMAIN=api.trophyheaven.com`
- Storefront rebuilt with the new `NEXT_PUBLIC_*` URLs and deployed as `43e4af1`
- `docs/deployment-vps.md`, `AGENTS.md`: the live domain

## Gotchas for future work

- Changing a domain again: `.env`, the GitHub variables, the same link rewrite (the query is in
  this entry's history: loop over `information_schema.columns`, `replace(col::text, old, new)`),
  `medusa-migrate` for search, then a storefront rebuild.
- A script piped into `ssh` must not follow a `docker compose exec -T` in the same session: the
  exec reads stdin and swallows it.

## Verification (commands + evidence)

Public resolvers (1.1.1.1, 8.8.8.8) return 189.72.190.38 for all three names. Let's Encrypt
certificate until 2027-03-02. `www` 301 and `http` 308 to `https://trophyheaven.com`; pages 200 in
0.2–0.8 s; no `sslip` left in the HTML. Browser runs on trophyheaven.com: studio 14/14,
sign-in/checkout/security 28/28. These runs left test customers and test orders in the database.
