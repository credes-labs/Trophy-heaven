# 075 — VPS production stack

- Date: 2026-12-01 · Branch: main · Status: ready; not on a server yet
- Layer-2 anchor: WP-123

## Context / why

The owner chose a Hostinger VPS over Vercel + Render. The team's worry was slow deployments, so the server only pulls finished images.

## Decisions made (and alternatives rejected)

- **`client-preview` merged into `main`**, which is the only deploy branch from now on. The merged tree equals `client-preview`.
- **Staged `deploy.sh`, not `docker compose up -d`.** Plain `up` stops the old storefront before migrations finish: 20 s waits and a 502 in rehearsal.
- **Server-side API calls go through an internal Caddy listener** (`MEDUSA_INTERNAL_URL=http://caddy:9000`). Calling Medusa directly during its restart would cache pages with an empty catalogue for five minutes, because page code catches fetch errors.
- **No Docker alias for the API domain.** `next/image` refuses hosts that resolve to private IPs.
- **Uploads on a volume** instead of R2, with `script-src 'none'` on `/static/*` because files share the admin's origin.
- **Standalone Next output only with `NEXT_OUTPUT=standalone`,** so Vercel and `next start` (e2e) are unchanged.

## Changes (file → what)

- `deploy/` — `compose.yml`, `caddy/Caddyfile`, `deploy.sh`, `.env.example`
- `apps/storefront/Dockerfile` — standalone, non-root, Razorpay and other build args, server key as a build secret
- `apps/storefront/next.config.ts`, `src/lib/medusa.ts` (`MEDUSA_INTERNAL_URL`)
- `apps/medusa/Dockerfile` (image label), `medusa-config.ts` (comment), `.gitattributes` (LF scripts)
- `docs/deployment-vps.md`, `AGENTS.md`

## Gotchas for future work

- `BACKEND_URL` may be the internal address on the server: fetch with it, never render it.
- The storefront must be built with the API reachable, or `/shop` starts empty.
- Image cleanup is limited to our label, so it never touches other projects on a shared server.

## Verification (commands + evidence)

Local rehearsal of `deploy/compose.yml` with production images and internal certificates:
fresh database migrated and seeded (89 products, 129 photos moved to the volume); eight pages on desktop and phone with no page errors or sideways scroll; admin login (Secure cookie), CORS, sign-in code request, upload, and forged `X-Forwarded-For` still counted as one visitor. Redeploy while polling: 254 requests, no failures, slowest 1.3 s for `/shop` and 7 s for the API. Upload and admin login survived. A broken Medusa image was rolled back. No server key in the image history. Idle memory about 0.6 GB in total.
`pnpm lint` (existing warnings), `pnpm typecheck`, storefront 147, schemas 18, Medusa 83 tests, `pnpm build`: all pass.
Not verified: a real server or domain, `/static` product photos through `next/image` (it refuses the rehearsal's private IP), real certificates, pulling from GHCR, a completed order on this stack.
