import { otpStore } from "../otp-store"
import {
  OTP_MAX_CODES_PER_HOUR,
  generateOtp,
  hashOtp,
  maskIdentifier,
  normalizeIdentifier,
  otpCacheKey,
  otpCodeVisible,
  otpDeliverable,
  otpMatches,
} from "../otp"

describe("otpCodeVisible", () => {
  it("needs an explicit flag in each environment", () => {
    expect(otpCodeVisible({ NODE_ENV: "development", OTP_DEV_ECHO: "true" })).toBe(true)
    expect(otpCodeVisible({ NODE_ENV: "development" })).toBe(false)
    expect(otpCodeVisible({ NODE_ENV: "production", OTP_DEV_ECHO: "true" })).toBe(false)
    expect(otpCodeVisible({ NODE_ENV: "production", OTP_TEST_MODE: "true" })).toBe(true)
  })

  it("is off in production once live payments are configured", () => {
    expect(
      otpCodeVisible({ NODE_ENV: "production", OTP_TEST_MODE: "true", RAZORPAY_KEY_ID: "rzp_live_x" })
    ).toBe(false)
    expect(
      otpCodeVisible({ NODE_ENV: "production", OTP_TEST_MODE: "true", RAZORPAY_KEY_ID: "rzp_test_x" })
    ).toBe(true)
  })
})

describe("normalizeIdentifier", () => {
  it("lower-cases and validates emails", () => {
    expect(normalizeIdentifier("  Asha@Studio.IN ")).toEqual({ kind: "email", value: "asha@studio.in" })
    expect(normalizeIdentifier("asha@studio")).toBeNull()
  })

  it("normalises Indian mobile numbers to +91XXXXXXXXXX", () => {
    for (const input of ["9876543210", "98765 43210", "+91-98765-43210", "919876543210", "09876543210"]) {
      expect(normalizeIdentifier(input)).toEqual({ kind: "phone", value: "+919876543210" })
    }
  })

  it("rejects non-mobile numbers and junk", () => {
    expect(normalizeIdentifier("1234567890")).toBeNull()
    expect(normalizeIdentifier("98765")).toBeNull()
    expect(normalizeIdentifier("hello")).toBeNull()
    expect(normalizeIdentifier("")).toBeNull()
  })
})

describe("otp codes", () => {
  it("generates 6 digits", () => {
    for (let i = 0; i < 50; i++) expect(generateOtp()).toMatch(/^\d{6}$/)
  })

  it("matches only the right code for the right identifier", () => {
    const hash = hashOtp("123456", "+919876543210", "pepper")
    expect(otpMatches("123456", "+919876543210", "pepper", hash)).toBe(true)
    expect(otpMatches("123457", "+919876543210", "pepper", hash)).toBe(false)
    expect(otpMatches("123456", "+919876543211", "pepper", hash)).toBe(false)
    expect(otpMatches("123456", "+919876543210", "other", hash)).toBe(false)
    expect(otpMatches("12345", "+919876543210", "pepper", hash)).toBe(false)
  })

  it("does not put the identifier in the cache key", () => {
    expect(otpCacheKey("asha@studio.in")).not.toContain("asha")
  })
})

describe("helpers", () => {
  it("masks destinations", () => {
    expect(maskIdentifier({ kind: "phone", value: "+919876543210" })).toBe("+91 ••••• •3210")
    expect(maskIdentifier({ kind: "email", value: "asha@studio.in" })).toBe("as••@studio.in")
  })
})

describe("otpDeliverable", () => {
  it("needs a real provider in production, unless codes are shown on screen", () => {
    const prod = { NODE_ENV: "production" }
    expect(otpDeliverable("email", prod)).toBe(false)
    expect(otpDeliverable("email", { ...prod, RESEND_API_KEY: "re_x" })).toBe(true)
    expect(otpDeliverable("phone", { ...prod, RESEND_API_KEY: "re_x" })).toBe(false)
    expect(otpDeliverable("phone", { ...prod, MSG91_AUTH_KEY: "x" })).toBe(true)
    expect(otpDeliverable("phone", { ...prod, OTP_TEST_MODE: "true" })).toBe(true)
    expect(otpDeliverable("email", { NODE_ENV: "development" })).toBe(true)
  })
})

describe("hourly code cap", () => {
  it("stops after the cap and opens again an hour later", async () => {
    const data = new Map<string, unknown>()
    const cache = {
      get: async (k: string) => data.get(k) ?? null,
      set: async (k: string, v: unknown) => void data.set(k, v),
      invalidate: async (k: string) => void data.delete(k),
    }
    const store = otpStore({ resolve: () => cache } as never)
    const now = 1_800_000_000_000
    for (let i = 0; i < OTP_MAX_CODES_PER_HOUR; i++) expect(await store.takeSend("a@b.in", now)).toBe(true)
    expect(await store.takeSend("a@b.in", now)).toBe(false)
    expect(await store.takeSend("c@d.in", now)).toBe(true)
    expect(await store.takeSend("a@b.in", now + 3_600_001)).toBe(true)
  })
})
