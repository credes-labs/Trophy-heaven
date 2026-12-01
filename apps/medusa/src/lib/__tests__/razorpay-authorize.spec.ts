import RazorpayProviderService from "../../modules/razorpay/service"

const logger = { warn: jest.fn(), info: jest.fn(), error: jest.fn() } as never
const realFetch = global.fetch

/** What Razorpay's API reports for the order; the provider must believe only this. */
function authorizeWith(items: Array<{ id: string; status: string; amount: number }>) {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ items }) }) as Response) as never
  return new RazorpayProviderService(
    { logger },
    { key_id: "rzp_test_x", key_secret: "secret" }
  ).authorizePayment({ data: { razorpay_order_id: "order_1", amount_paise: 50000 } })
}

describe("Razorpay authorizePayment", () => {
  afterAll(() => {
    global.fetch = realFetch
  })

  it("does not authorize an order nobody paid", async () => {
    expect((await authorizeWith([])).status).toBe("pending")
    expect((await authorizeWith([{ id: "p", status: "created", amount: 50000 }])).status).toBe("pending")
    expect((await authorizeWith([{ id: "p", status: "failed", amount: 50000 }])).status).toBe("error")
  })

  it("refuses a payment of a different amount", async () => {
    expect((await authorizeWith([{ id: "p", status: "captured", amount: 100 }])).status).toBe("error")
  })

  it("finds the successful payment after a failed attempt", async () => {
    const res = await authorizeWith([
      { id: "p1", status: "failed", amount: 50000 },
      { id: "p2", status: "captured", amount: 50000 },
    ])
    expect(res.status).toBe("authorized")
    expect(res.data).toMatchObject({ razorpay_payment_id: "p2" })
  })
})
