# 086 — Razorpay checkout amount and failure guards

- Date: 2026-12-29 · Layer-2 anchor: WP-135

The existing Razorpay Standard Checkout already creates the order in paise,
opens the modal, HMAC-verifies `order_id|payment_id`, and completes the cart
only after that check. Two gaps remained for Test Mode: the provider could
send an order below Razorpay’s 100 paise minimum, and the modal did not listen
for `payment.failed`.

`initiatePayment` now refuses amounts under 100 paise before calling Razorpay.
Checkout uses the same floor before opening the widget. The helper registers
`payment.failed`, shows the gateway message, and leaves cancel (`ondismiss`)
unchanged. The cart still completes only after `/api/checkout/verify-razorpay`.

Webhook verification still needs `RAZORPAY_WEBHOOK_SECRET`. That secret was
not supplied and was not invented.

## Verification

- `pnpm lint` — 0 errors (pre-existing warnings only)
- `pnpm typecheck` — clean
- `pnpm test` — schemas 18, medusa 102, storefront 162
- Razorpay-focused: storefront `razorpay.test.ts`, `verify-razorpay/route.test.ts`, `checkout.test.ts`; medusa `razorpay-*.spec.ts`
