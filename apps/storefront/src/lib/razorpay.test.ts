import { afterEach, describe, expect, it, vi } from "vitest"
import {
  isRazorpayAmountAllowed,
  openCheckout,
  RAZORPAY_MIN_PAISE,
  type RazorpayPaymentFailedResponse,
} from "./razorpay"

describe("isRazorpayAmountAllowed", () => {
  it("requires at least 100 paise", () => {
    expect(RAZORPAY_MIN_PAISE).toBe(100)
    expect(isRazorpayAmountAllowed(99)).toBe(false)
    expect(isRazorpayAmountAllowed(100)).toBe(true)
    expect(isRazorpayAmountAllowed(Number.NaN)).toBe(false)
  })
})

describe("openCheckout", () => {
  afterEach(() => {
    delete window.Razorpay
    document.body.innerHTML = ""
  })

  it("opens the modal and surfaces payment.failed without treating it as success", async () => {
    const failed: RazorpayPaymentFailedResponse[] = []
    const handler = vi.fn()
    let opened = false
    let failedListener: ((response: RazorpayPaymentFailedResponse) => void) | undefined

    window.Razorpay = class {
      constructor(private options: { modal?: { ondismiss?: () => void } }) {}
      on(event: "payment.failed", listener: (response: RazorpayPaymentFailedResponse) => void) {
        if (event === "payment.failed") failedListener = listener
      }
      open() {
        opened = true
        failedListener?.({ error: { description: "Card declined" } })
        this.options.modal?.ondismiss?.()
      }
    } as unknown as typeof window.Razorpay

    const result = await openCheckout({
      key: "rzp_test_public",
      amount: 100,
      currency: "INR",
      name: "Trophy Heaven",
      handler,
      onPaymentFailed: (response) => {
        failed.push(response)
      },
    })

    expect(opened).toBe(true)
    expect(handler).not.toHaveBeenCalled()
    expect(failed).toEqual([{ error: { description: "Card declined" } }])
    expect(result).toEqual({ skipped: false })
  })
})
