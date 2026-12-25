# 090 — Consistent type, buttons, and colours

- Date: 2026-12-26 · Branch: cursor/unslop-consistency-d629 · Status: done
- Layer-2 anchor: WP-139

The owner asked to unslop the storefront and use one type, button, and colour
system across the site. Brand marks, Urbanist, Playfair on the homepage hero
headline, walnut text, maroon primary actions, gold-dark `//` kickers, header
uppercase, About 40+ and 5k+, and The Trophy Heaven Journal stay.

Page titles, product titles, cart and checkout headings, and primary actions
now use sentence case instead of tracked uppercase. Primary buttons share a
7px radius, maroon `#4A1F1B` fill, cream type, and a burgundy `#8A2D25` hover.
Leftover black `#331207` pills on Show more, filter Apply, design matching,
and pagination are gone. Decorative CTA arrows on the hero, About, and shop
hero are gone. Shop hero uses the shared maroon button. Checkout titles use
Urbanist at the same scale as other inner pages. PDP option pills and the
wishlist control use the shared 7px radius; the active pill is maroon.

Studio density stays slightly tighter, but the studio Add to cart and Save
controls now use the same radius, maroon fill, and sentence-case type. The
default shop filter banner no longer overlays “The collection” on the baked
TROPHY HEAVEN photograph. Category banners still show their own headline.

Key files: `apps/storefront/src/app/globals.css`, `components/ui/button.tsx`,
`components/layout/editorial/editorial-cta.tsx`, PDP/checkout CSS, shop hero,
cart, About, category and explore filters.

## Verification

`pnpm lint && pnpm typecheck && pnpm test` passed. Local Medusa and the
storefront served `http://localhost:3000`. Homepage hero kept Playfair.
Shop, product, cart, About, contact, and checkout used Urbanist sentence-case
titles and maroon 7px buttons. Heading colour inherits from the section so
maroon bands keep cream titles. Checkout stopped at OTP sign-in.
