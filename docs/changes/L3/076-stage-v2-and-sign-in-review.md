# 076 — Deeper stage, live photos without a backend deploy, sign-in and checkout review

- Date: 2026-12-01 · Branches: main, client-preview · Status: pushed
- Layer-2 anchor: WP-124

## Context / why

The live shop still showed grey tiles: the swap (074) runs in Medusa's pre-deploy and Railway had not redeployed. The owner sent the red reference again, and asked whether sign-in and the other logic are correct.

## Decisions made (and alternatives rejected)

- **The storefront maps old stored photos itself** (`lib/stage-photos.ts`, called by `localizeImageUrl`). Only known names stored before 2026-11-30 09:05 UTC are mapped, so an owner upload always wins and the map is inert after the Medusa update. Rejected waiting for the redeploy, and mapping by name alone (it would hide a re-upload with the same name).
- **Stage v2:** near-black falling into hot crimson, light fins, warm gold blur. Still generated, not copied from the reference. Same file names; the CSS backdrop is a new file (`stage-crimson.webp`) because the old one is cached for a day.
- **Phone numbers on profiles no longer sign anyone in.** Nobody verifies them, so a typed number could open a stranger's account or trap its real owner in another one. Phone sign-in uses only the OTP identity.
- **Customer password routes closed** (`authMethodsPerActor`). Anyone could register an unverified email and keep password access after its owner signed in by code.
- **Checkout guard accepts a pending Razorpay session.** Medusa runs the guard before it authorizes, so the old rule refused every paid order the webhook had not reached first. The provider still confirms status and amount with Razorpay's API, and any other provider on the cart is refused.

## Changes (file → what)

- `images/collection/stage/*` (129 re-rendered), `brand/stage-crimson.webp`, `lib/stage-photos.ts`, `globals.css`, `pdp.css` (gallery column fits the photo), `image-gallery.css`, `products-categories/*`
- Sign-in: `api/store/otp/{request,verify}`, `lib/otp.ts`, `lib/otp-store.ts` (per-address lock, 8 codes an hour, wrong guesses do not extend a code, error when no provider or delivery fails), `medusa-config.ts`, `otp-sign-in.tsx`, `auth-store.ts` + `cart-store.ts` (sign-out drops the cart)
- Checkout: `cart-complete-guard.ts`, `razorpay/service.ts`, `workflows/hooks/complete-cart.ts` (net terms need membership), `free-shipping.ts` (no longer drops the flat price; restores it), `data/checkout.ts` (hides unpriced delivery)
- Wishlist: `lib/wishlist.ts`, `use-wishlist.ts` — one request per sign-in, none when signed out (was one per card)

## Gotchas for future work

- Production with neither `RESEND_API_KEY` / `MSG91_AUTH_KEY` nor `OTP_TEST_MODE` refuses sign-in with a clear message.
- An account made by email is separate from one made by phone, even if the profile lists that phone.

## Known and not fixed here

- A buyer who closes the tab right after paying: the webhook records the payment but creates no order (Razorpay phase).
- `lib/shipping.ts` invents tracking numbers when no courier is set (shipping phase). Phone is optional at checkout; couriers need it.

## Verification (commands + evidence)

Browser run on a production build: 16 sign-in, cart, checkout and sign-out checks pass, including an order under ₹5,000. API run: password routes closed, phone takeover blocked, nine parallel guesses get five tries, code works once, forged token refused, net terms need membership, wishlist private. Six pages on desktop and phone against the live catalogue: no broken images, stage photos everywhere. All 129 photos viewed on contact sheets.
Not verified: a real Razorpay payment, email and SMS delivery.
