import { createHmac } from "node:crypto"
import { afterEach, describe, expect, it } from "vitest"
import { POST } from "./route"

const SECRET = "test_hmac_secret"

function signedBody(orderId: string, paymentId: string, secret = SECRET) {
  return {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex"),
  }
}

async function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/checkout/verify-razorpay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  )
}

describe("POST /api/checkout/verify-razorpay", () => {
  afterEach(() => {
    delete process.env.RAZORPAY_KEY_SECRET
  })

  it("accepts HMAC-SHA256(order_id|payment_id)", async () => {
    process.env.RAZORPAY_KEY_SECRET = SECRET
    const res = await post(signedBody("order_1", "pay_1"))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
  })

  it("rejects a signature mismatch", async () => {
    process.env.RAZORPAY_KEY_SECRET = SECRET
    const res = await post({
      ...signedBody("order_1", "pay_1"),
      razorpay_signature: "deadbeef",
    })
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({
      ok: false,
      error: { code: "SIGNATURE_MISMATCH" },
    })
  })

  it("fails closed when the secret is missing", async () => {
    const res = await post(signedBody("order_1", "pay_1"))
    expect(res.status).toBe(500)
    expect(await res.json()).toMatchObject({
      ok: false,
      error: { code: "NOT_CONFIGURED" },
    })
  })
})
