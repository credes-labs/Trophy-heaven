# 084 — Homepage hero, shared header, workshop white photos

- Date: 2026-12-22 · Layer-2 anchor: WP-133

The homepage "Lately from the workshop" rail still reads Medusa File-module
thumbnails (`/static/<timestamp>-<handle>-<n>.webp`). Shop surfaces had already
moved seed paths onto `images/collection/neutral/`, but `localizeImageUrl` left
those File URLs alone. Live files sampled on 2026-12-22 were already the white
composites, yet the section still depended on whatever the File store served.
Known catalogue view names, with or without the File-module timestamp prefix,
now resolve to the matching white storefront WebP. Custom uploads keep their
own URL. Recent-work tiles use `object-contain` on the white `.stage-tile`.

The landing poster and poster-only nav are replaced by a full-viewport burgundy
studio hero and a shared header: Shop, Info, News, Contact, Favorites, the
original emblem, Search, Cart, and an INR control. Inner pages keep a white
surface with the same header structure in ink. The hero trophy is a cut-out of
a generated brass cup that matches the owner reference; a lazy R3F canvas is
ready if `/models/hero-award.glb` is added later. Playfair Display is the hero
headline face only.

## Verification

Storefront unit tests cover the File-module remap. On the local homepage, recent-work
thumbnails resolve to `/images/collection/neutral/` and render on white tiles. The
red bases on some plaques are the product colour, not a backdrop. Browser checks
at 1440×900 and 390×844 confirmed the burgundy hero, two-line headline, header
controls, and both CTAs.
