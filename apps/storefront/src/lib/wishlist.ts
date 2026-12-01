import { BACKEND_URL, PUBLISHABLE_KEY, medusa } from "./medusa"

export type WishlistItemRecord = {
  id: string
  customer_id: string
  product_id: string
  variant_id: string | null
  added_at: string
}

async function authHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-publishable-api-key": PUBLISHABLE_KEY,
  }
  const token = await medusa.client.getToken?.().catch?.(() => null)
  if (typeof token === "string" && token) headers.Authorization = `Bearer ${token}`
  return headers
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers: { ...(await authHeaders()), ...(init.headers ?? {}) },
    credentials: "include",
  })
  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(
      body?.error?.message || `Request failed: ${res.status}`
    ) as Error & { status?: number }
    err.status = res.status
    throw err
  }
  return body as T
}

let savedIds: { token: string; ids: Promise<Set<string>> } | null = null

/**
 * Product ids on the signed-in customer's wishlist. A grid shows many hearts, so they share
 * one request per sign-in (a request each used up the visitor's rate limit in a few pages),
 * and signed-out visitors make none.
 */
export async function savedProductIds(): Promise<Set<string>> {
  const token = await medusa.client.getToken?.().catch?.(() => null)
  if (typeof token !== "string" || !token) return new Set()
  if (savedIds?.token !== token) {
    const entry = {
      token,
      ids: wishlistApi.list().then(({ items }) => new Set(items.map((i) => i.product_id))),
    }
    savedIds = entry
    entry.ids.catch(() => {
      if (savedIds === entry) savedIds = null
    })
  }
  return savedIds.ids
}

/** Call after the wishlist changes; the next heart to mount reads it again. */
export function forgetSavedProductIds() {
  savedIds = null
}

export const wishlistApi = {
  list: () =>
    request<{ items: WishlistItemRecord[]; count: number }>("/store/wishlist", {
      method: "GET",
    }),

  add: (input: { product_id: string; variant_id?: string | null; toggle?: boolean }) =>
    request<{ item?: WishlistItemRecord; action?: "added" | "removed" }>("/store/wishlist", {
      method: "POST",
      body: JSON.stringify(input),
    }).finally(forgetSavedProductIds),

  remove: (id: string) =>
    request<void>(`/store/wishlist/${id}`, {
      method: "DELETE",
    }).finally(forgetSavedProductIds),
}
