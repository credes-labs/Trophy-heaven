# 082 — White catalogue photography and home poster

- Date: 2026-12-22 · Layer-2 anchor: WP-131

The crimson backdrops were baked into workshop photographs as well as added by storefront CSS.
All 129 storefront views across 89 seeded products (including 63 later wooden products) now use
the identically named 960 × 1200 cutouts from `images/studio/`. No recolouring, new rendering of
the trophy itself, change of angle or swap of products: the render script composites the cutout
on white and writes a WebP to `images/collection/neutral/`. Genuine red product details remain.
The image manifest records provenance; the previous red files are recoverable in Git.

Storefront tiles, transparent cart uploads, catalogue galleries and the photo engraving preview
and its new proof JPEG use a white backing. Saved proofs and the three legacy 3D scenes stay
as they were. The homepage-only poster retains its outlined wordmark and original award cutouts
and sets them beside an ivory display with a visible heading and shop/studio actions.

## Catalogue paths and rollout

- New seeds and the wooden price-list step point directly to the new assets. No seed-version
  bump or automatic rewrite of already imported File-module photos. The once-only red
  relinking step was retired. Known legacy storefront paths resolve to white; old raw
  `/images/collection/stage/…` requests redirect to the new path. New URLs avoid reusing
  Next/Image's cached red variants. The storefront no longer guesses the origin of a stored
  photo from its filename or timestamp.
- `import-catalog-images` still makes static seed photos editable as ordinary File-module
  photos. It resolves known legacy paths before loading and keeps image IDs, order, and any
  unrelated gallery entries.
- Already stored photos on the VPS/local File provider need a **separate, operator-run rollout**
  after the storefront is serving the new assets. Run the medusa script from the running
  Medusa server directory where `./static` is mounted, with its normal environment:
  `medusa exec ./src/scripts/refresh-catalog-photos.js` (source checkouts use `.ts`).
  This defaults to dry-run. Review the proposed handles/views, then run the same command with
  `APPLY_NEUTRAL_CATALOG_PHOTOS=true` when applying it is approved. A repeat preview should
  find no remaining exact matches.
- The script requires the configured backend origin, product handle, view name, and bytes
  matching an archived repository SHA-256 fingerprint. The manifest covers all three crimson
  editions (`8a8081e`, `5a21d49`, `43f8336`) plus the earlier checked-in grey equivalents.
  Similar filenames with different bytes, unknown files, and photos on other hosts do not
  qualify; do not broaden the match to filenames. It uploads new files and repoints existing
  gallery records without deleting old files (which may still be linked in historical data).
  Review any unmatched red photos individually in Medusa. S3/R2 is outside this script's
  scope: use the admin to replace separately verified stock photos there. Existing product
  and studio caches may take their normal revalidation window to reflect the new URLs.
- Nothing was run against production.

## Verification

Unit coverage verifies every seed → cutout → neutral view mapping, static legacy URL
compatibility, and a same-named File-module upload with different bytes. A pixel check compared
all 129 neutral WebPs against their studio cutouts composited on white. The local database seeded
89 products and imported all 129 views. A separate rollout rehearsal previewed and replaced an
archived red photo, preserving gallery IDs, order, and a same-name gallery upload; retry was a no-op.
Chromium verified the homepage at 1440, 390 and 320 px, both hero links, the later wooden products,
three views of the Crystal Laurel Award, and the neutral photo engraving preview. Adding a local
engraved design to the cart uploaded a 960 × 1200 proof JPEG with a white background.
Root lint (existing warnings only), typecheck, unit tests (156 storefront, 91 Medusa, 18 schemas),
and build passed.
