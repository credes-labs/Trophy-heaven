# 074 — Crimson stage photos and deeper gold

- Date: 2026-11-30 · Branches: client-preview, main · Status: ready to deploy
- Layer-2 anchor: WP-122

## Context / why

The owner said the products look cheap: no deep gold, the alignment is off, and a grey tile on a white page is not a proper background. His reference was a gold award on a dark red, spotlit backdrop.

## Decisions made (and alternatives rejected)

- **Backdrop baked into the photo.** Shop, search, cart, order and share images all use the same file, with a floor reflection and contact shadow. Rejected transparent photos over CSS: no reflection or shadow, and they break outside the site. `.stage-tile` (CSS) backs homepage cut-outs, loading tiles and transparent uploads.
- **Backdrop is generated** (radial crimson glow, rays, floor, soft corner lights), not copied from the reference, and stays in the burgundy/maroon family.
- **Gold is graded by hue.** Only gold-hued pixels are shifted to a deeper tone with more contrast. Silver, crystal, wood and printed colours keep their own colour.
- **Alignment.** Phone photos are rotated by their measured axis; studio PNGs, whose bases were already level, are sheared upright. Five views have a hand-set rotation and the wall plate a perspective fix. All pieces are centred on one floor line at one maximum height.
- **Existing catalogue changes once**, through `CATALOG_UPDATES` id `2026-11-30-stage-photos`. Photos are matched by file name (`<handle>-N.webp`, ignoring the storage timestamp), so anything the owner uploaded is left alone. The import job then copies the files into file storage.
- The white poster hero stays white; its cut-outs have the deeper gold.

## Changes (file → what)

- `apps/storefront/public/images/collection/stage/` (129), `cutouts/gold/` (13), `brand/stage-square.webp`, `manifest.json`
- `apps/medusa/src/scripts/catalog-updates.ts` (`stagePhotoPath`, `applyStagePhotos`), `__tests__/stage-photos.spec.ts`
- `globals.css` (`.stage-tile`), product and cart cards, `recent-work`, `shop-hero`, `image-gallery.css` + `pdp.css` (4:5 gallery, no inner padding), `editions/*` (stage tiles, lead tile spans two rows, two more pieces), `hero/constants.ts`, `wooden-feature`
- `AGENTS.md` — brand contract

## Gotchas for future work

- New photos the owner uploads keep their own background. A transparent PNG shows on the stage.
- The old grey tiles stay in `images/collection/`: a fresh database seeds them and the update swaps them in the same bootstrap.
- Enclosed white gaps in the wooden cut-outs (arches, rings) are opened per item. The wooden sources are only 260–560 px, so those photos cannot be made sharper.
- Deploy the storefront first. If Medusa deploys first, the import job retries every 5 minutes.

## Verification (commands + evidence)

- Typecheck and lint (no new warnings). Vitest 147, Jest 83 (3 new). Production build passes.
- Local bootstrap: spotlight photos on 89 products; a second run changed nothing. The import job moved 129 photos into file storage.
- Home, shop, two product pages, the Wooden category and search, on desktop and phone: no broken images, no sideways scroll, no new console errors.
- All 89 cover photos and the side views were reviewed on contact sheets.
