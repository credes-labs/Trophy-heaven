# 079 — Automatic deploys from GitHub

- Date: 2026-12-02 · Branch: main
- Layer-2 anchor: WP-127

## Context / why

The first server deploy built images on the server by hand. The team asked for pushes to deploy
themselves, and the client's domain (`trophyheaven.com`, Hostinger DNS, parked) is ready to use.

## Decisions made (and alternatives rejected)

- **Build in CI, pull on the server** (GHCR, tagged with the short SHA): the server's two cores keep
  serving visitors. Rejected building on the server from CI: about six minutes of full CPU per
  release on the live machine.
- **The CI key can run one thing.** `authorized_keys` forces `ci-deploy.sh`, which accepts only
  `deploy <sha>`. The GHCR pull uses the job's own `GITHUB_TOKEN` sent on stdin into a temporary
  Docker config, so no long-lived registry token sits on the server.
- **The deploy job runs only after build and integration pass**, only on pushes to `main`, and is
  off until `vars.SITE_DOMAIN` exists. Workflow concurrency no longer cancels runs on `main`, and
  `ci-deploy.sh` ignores hangups, so a new push or a dropped connection cannot stop a swap halfway.
- **`www` redirects to the bare domain** in the Caddyfile.

## Changes (file → what)

- `.github/workflows/ci.yml`: `deploy` job; no cancelling on `main`
- `deploy/ci-deploy.sh` (new): forced command for the CI key; syncs the stack files from the release
- `deploy/caddy/Caddyfile`: `www.` redirect
- `docs/deployment-vps.md`: automatic deploys, settings table, rollback
- Server: `/opt/trophy-heaven/ci-deploy.sh`; `trophy-heaven-ci` key with `command=…,restrict`

## Gotchas for future work

- The GitHub login used here is a fine-grained token without Actions secrets access, so secrets
  and variables are added in the GitHub web UI.
- `NEXT_PUBLIC_*` values come from repository variables, so changing a domain or the publishable
  key means changing the variable and pushing (or re-running) to rebuild.
- The storefront build reads the live API, so a release that changes the store API's shape builds
  against the previous backend for its first pages; the five-minute caches then refresh.

## Verification (commands + evidence)

On the server: the CI key runs `ci-deploy.sh` only (`rm -rf /` and `deploy <sha>; id` both answer
`usage: deploy <commit sha>`). Pipeline run: see WP-127 once the repository settings exist.
