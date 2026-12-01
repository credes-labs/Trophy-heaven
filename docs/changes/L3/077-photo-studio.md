# 077 — Design studio for the whole catalogue

- Date: 2026-12-01 · Branches: main, client-preview
- Layer-2 anchor: WP-125

## Context / why

The studio only knew three older pieces. The owner's 86 items opened a blank 2D canvas, and nothing a customer designed reached the admin. The owner asked for the studio to use the new photos and data, fully wired, with a better phone layout.

## Decisions made (and alternatives rejected)

- **Photo studio** for every catalogue piece: the real cut-out on the crimson stage with the engraving drawn on that piece's own face. Rejected building 86 3D models: photos do not contain the geometry, and invented models would not match what is delivered. The three pieces with real 3D models keep the 3D configurator.
- **Engraving areas are measured per piece** (`studio-areas.ts`, checked by overlay). Cups, figures and crystals have no flat face, so a metal plate is drawn on the base. *Assumption to confirm with the owner: plate in gold, silver or black, included in the price.*
- **One canvas renderer** (`draw-photo.ts`) draws both the live view and the proof JPEG uploaded with the order, so the workshop sees what the customer saw.
- **Colours are limited to what reads on the surface** (dark cut on gold and silver, gold or silver on dark wood).
- **Catalogue, sizes and prices come from Medusa** (`lib/data/studio.ts`, cached five minutes). Text follows the customer when they switch piece, and the link carries the design.
- **Phone layout:** 42dvh stage, equal tabs, labelled swatch grid, three-column searchable trophy grid, one-row purchase bar, 16px inputs.

## Changes (file → what)

- `lib/configurator/{studio-areas,photo-studio,draw-photo,studio-pieces}.ts`, `lib/data/studio.ts`, `lib/customization-summary.ts`
- `components/features/customize/configurator/{photo-studio,photo-stage,studio-catalog,studio-footer,studio-tabs}.tsx`; `plaque-configurator`, `swatch-group`, `studio-top-bar`, `award-stage`, `plaque-stage`, `plaque-scene`; `studio-piece-picker` removed
- `app/(shop)/customize/page.tsx`, `customize/[productId]/{2d,3d}` (product pages open their own piece)
- Cart lines show the engraving and the finished piece; saved designs show their proof
- Medusa: `lib/order-files.ts` (`collectCustomizations`), admin order widget and owner email list the engraving, spec and proof
- `public/images/studio/` (129 cut-outs), `brand/stage-studio.webp`; stage photos re-rendered to remove dust and restore three white strips

## Gotchas for future work

- A product without an entry in `STUDIO_AREAS` still opens the generic 2D canvas. To add one: a cut-out in `images/studio/`, an area, and its view count in `stage-photos.ts`.
- Saved photo designs are stored as mode `3d` with `configurator.kind: "photo"`, because the API only knows 2d and 3d.
- `next/image` qualities are limited to 75 in Next 16.

## Verification (commands + evidence)

Phone browser run on a production build: product page to studio, empty-design guard, zoom on typing, size price, lettering, colour, logo engraved and as sticker, link, cart line spec, proof upload, cart text, switching piece, save and reopen, default and legacy links: 14 checks pass. Twelve screens on desktop and phone: no errors, broken images or sideways scroll. All 86 areas checked by overlay. Lint, typecheck, storefront 155 and Medusa 91 tests, build.
Not verified: the admin widget on a live order, and the email.
