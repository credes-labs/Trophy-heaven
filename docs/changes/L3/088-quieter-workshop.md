# 088 — Quieter Workshop storefront

- Date: 2026-12-25 · Branch: cursor/quieter-workshop-2f7d · Status: done
- Layer-2 anchor: WP-137

The owner chose the Quieter Workshop direction and asked for it on the live
storefront. The burgundy hero, official emblem and wordmark, Urbanist, white
page surface, walnut text, gold-dark `//` kickers, About figures 40+ and 5k+,
and the privacy name The Trophy Heaven Journal stay. Named testimonials stay
removed from the cleanup this branch includes.

Homepage order is hero, categories, selected editions, recent work, the wooden
band, about, materials, the products rail, then signup. Categories use the
heading “Browse by discipline.” and 4/5 tiles. The Design your own tile keeps
the maroon emblem so it reads on white. Selected editions keeps filter and sort,
with equal tiles. The wooden section is a still maroon band with a cream 7px
link and three piece tiles. The footer replaces the orbit with a still photo
row and a maroon Shop the collection link. Decorative watermarks no longer
render. The contact globe is replaced by the presentation-hands photograph.
Primary buttons use a 7px radius and maroon, with cream buttons on maroon bands
for contrast. Page ink is walnut `#331207`. Engraving default fill stays
`#1a1a1a`. Routes, cart, search, favourites, currency, checkout, and design
mapping are unchanged.

## Key files

- `apps/storefront/src/app/page.tsx`
- `apps/storefront/src/app/globals.css`
- `apps/storefront/src/components/ui/button.tsx`
- `apps/storefront/src/components/sections/editions/categories.tsx`
- `apps/storefront/src/components/sections/editions/selected-editions.tsx`
- `apps/storefront/src/components/sections/wooden-feature/index.tsx`
- `apps/storefront/src/components/layout/footer/cta-band.tsx`
- `apps/storefront/src/components/layout/editorial/editorial-eyebrow.tsx`
- `apps/storefront/src/app/(shop)/contact/page.tsx`

Removed unused orbit and globe files: `footer-orbit.tsx`, `orbit-scene.ts`,
`globe.tsx`, `globe-demo.tsx`, `globe.test.ts`.

## Verification

`pnpm lint && pnpm typecheck && pnpm test` passed. Local Medusa served the
seeded catalogue. At 1440×900 and 390×844 on `http://localhost:3000`, the
homepage showed the `//` kickers, 4/5 tiles, still wooden band, still footer
photos, and 40+ / 5k+. Shop, product, add to cart, cart, and checkout sign-in
worked. About still showed 40+ and 5k+. Privacy named The Trophy Heaven
Journal. Contact showed the hands photograph and no globe.

Live search results could not be checked: Meilisearch was not installed, and
`/store/search` returned `available: false`. The search page showed the offline
notice. Checkout was opened with an item in the cart and stopped at the OTP
sign-in step. Favourites redirected to login while signed out. The hero still
requests `/models/hero-award.glb`, which is not in the repo; the photo hero
still rendered.
