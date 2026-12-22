# 083 — Live catalogue photo rollout

- Date: 2026-12-22 · Layer-2 anchor: WP-132

[L3/082](082-neutral-catalogue-home-poster.md) provided white replacements and a manual
refresh, but the live homepage's recent-work section, shop and product galleries still
referenced the previously imported red WebPs. A published-catalogue audit found that all
129 distinct views across 89 products matched the archived stock bytes. The corresponding
new storefront files were already live; representative replacement pixels verified white.

The one-time `2026-12-22-neutral-catalogue-photos` update uses the normal VPS deployment
path. On every release `deploy.sh` runs `medusa-migrate`, which mounts the production
`uploads` volume and runs `bootstrap`. The update is enabled only on the Trophy Heaven
production API with the local File provider, never on S3 or on preview sites. It runs the
same fingerprint-based refresh as the operator CLI: a read-only preview must find every
replacement asset before applying; after applying, a second preview must find no
eligible legacy photos. The once-only marker is written only after success, so a failed
deployment can retry safely. The normal bootstrap also rebuilds the search index.

The refresh does not reseed products, delete old files, identify uploads by name alone, or
edit unrelated gallery entries. Fresh seed and scheduled import behavior is unchanged.
The [manual dry-run instructions](082-neutral-catalogue-home-poster.md#catalogue-paths-and-rollout)
still apply to other local File installations. Review unmatched red images individually
as potential owner photos; no automatic override is attempted. The storefront's cached
pages can take their normal revalidation window to reflect the new File URLs.

Unit coverage verifies the production gate, preview/apply/zero-match sequence, failed
preview without writes, post-apply failure without a completion marker, and no-op retries.
Existing tests cover legacy byte matching and protect a different file with the same name.
