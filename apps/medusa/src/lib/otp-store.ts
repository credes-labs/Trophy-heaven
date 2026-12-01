import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { OTP_MAX_CODES_PER_HOUR, OTP_TTL_SECONDS, otpCacheKey } from "./otp"

export type OtpRecord = { hash: string; attempts: number; sentAt: number }

type CacheService = {
  get<T>(key: string): Promise<T | null>
  set(key: string, data: unknown, ttl?: number): Promise<void>
  invalidate(key: string): Promise<void>
}

/** OTP records live in the Redis-backed cache module with the code's TTL. */
export function otpStore(container: MedusaContainer) {
  const cache = container.resolve<CacheService>(Modules.CACHE)
  return {
    get: (identifier: string) => cache.get<OtpRecord>(otpCacheKey(identifier)),
    set: (identifier: string, record: OtpRecord, ttl = OTP_TTL_SECONDS) =>
      cache.set(otpCacheKey(identifier), record, ttl),
    clear: (identifier: string) => cache.invalidate(otpCacheKey(identifier)),
    /** Counts one code against the hourly cap; false when the cap is reached. */
    takeSend: async (identifier: string, now = Date.now()): Promise<boolean> => {
      const key = `${otpCacheKey(identifier)}:sends`
      const window = await cache.get<{ count: number; resetAt: number }>(key)
      const open = window && window.resetAt > now ? window : { count: 0, resetAt: now + 3_600_000 }
      if (open.count >= OTP_MAX_CODES_PER_HOUR) return false
      await cache.set(
        key,
        { ...open, count: open.count + 1 },
        Math.max(1, Math.ceil((open.resetAt - now) / 1000))
      )
      return true
    },
  }
}

/**
 * Runs one request per address at a time. Without it, parallel guesses all read the same
 * attempt count and slip past the limit.
 */
export function withOtpLock<T>(
  container: MedusaContainer,
  identifier: string,
  job: () => Promise<T>
): Promise<T> {
  const locking = container.resolve(Modules.LOCKING)
  return locking.execute(`${otpCacheKey(identifier)}:lock`, job, { timeout: 10 })
}

export function otpPepper(container: MedusaContainer): string {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  return String(config.projectConfig.http.jwtSecret ?? "supersecret")
}
