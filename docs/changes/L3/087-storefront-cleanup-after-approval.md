# 087 — Storefront cleanup after approval

- Date: 2026-12-25 · Branch: cursor/install-design-skills-dbe7 · Status: done
- Layer-2 anchor: WP-136

The owner confirmed the named shop and Voices quotes were not real, kept the About
figures 40+ and 5k+, and asked for the privacy newsletter name to match the rest of
the site. The shop no longer mounts testimonials. The unused quote components and
`SHOP_QUOTES` are gone, so Priya Mehta, Arjun Desai, Sarah Chen, and Rohan Kapoor
do not remain in storefront source. Privacy now says “The Trophy Heaven Journal”,
the name already used on `/blog` and `/blog/[slug]`.

Header links, search, cart, and INR now have a 24×24 px minimum hit area, as do
the footer links, shop breadcrumbs, filter and sort controls, edition filters,
subcategory filters, and editorial text links. Slash separators on the homepage
filters and category subcategory filters use `#6B635C` so the marks meet contrast
on white. Brand tokens, Urbanist, the official mark, `//` kickers, and gold-dark
eyebrows are unchanged. About still shows 40+ and 5k+.

## Verification

`pnpm lint && pnpm typecheck && pnpm test` passed. Local Medusa served the seeded
catalogue. Desktop 1440×900 and mobile 390×844: shop showed products with no
named testimonials, About still showed 40+ and 5k+, privacy named The Trophy
Heaven Journal, and header controls measured 24 px tall. Live search could not
be checked because Meilisearch was not running. Checkout was not exercised.
