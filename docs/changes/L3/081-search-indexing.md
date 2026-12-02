# 081 — Search indexing readiness

- Date: 2026-12-02 · Branch: main
- Layer-2 anchor: WP-130

## Context

External HTTP requests returned 200 for the homepage, `robots.txt` and `sitemap.xml`, with a site-wide `X-Robots-Tag: noindex, nofollow`. The sitemap listed 130 URLs, including a trophy category alias and two order utilities. The VPS has test sign-in codes and unpaid checkout enabled.

The owner approved indexing during client testing. The VPS now uses `ROBOTS_TAG=all`. Public HTTP checks confirmed that the homepage, product page and crawler files return `all`, while the API host still returns `noindex, nofollow`.

## Changes

- Give the homepage its own canonical and improve the title, description and site identity markup. Align category canonical URLs with storefront links and permanently redirect the top-level trophy category alias.
- Paginate the public catalogue and journal for the sitemap. Expose `noindex` on utility pages so crawlers can read it.
- Describe the product page's initial price and availability and include public product image and offer URLs in its structured data.
- Record external crawl checks and Search Console submission in the VPS launch instructions.

## Verification

Root lint, typecheck, unit tests (264) and production build passed. HTTP checks against the production build found 127 unique canonical sitemap URLs, including 89 products, 9 category pages and 7 articles. The trophy alias returned 308, category pages retained their pagination canonical, utility pages exposed `noindex`, and a sample product returned a priced offer and a reachable image.
