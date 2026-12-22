import type { HttpTypes } from "@medusajs/types"
import { unstable_cache } from "next/cache"
import { medusa } from "../medusa"
import { getRegion } from "../regions"
import { formatMoney } from "../format"
import { STUDIO_PIECES } from "../configurator/studio-pieces"
import { studioArea } from "../configurator/studio-areas"

/** One card in the studio's trophy picker. */
export type StudioEntry = {
  /** `?piece=` value. */
  piece: string
  title: string
  image: string
  price: string | null
  groups: string[]
  has3d: boolean
}

/**
 * Every published product the studio can show, from Medusa, so admin edits (price, title,
 * unpublishing) reach the picker. Empty when the backend can't be reached.
 */
export const getStudioCatalog = unstable_cache(
  async (): Promise<StudioEntry[]> => {
    const region = await getRegion()
    const entries: StudioEntry[] = []
    const limit = 100
    for (let offset = 0; ; offset += limit) {
      const { products, count } = await medusa.store.product.list({
        region_id: region?.id,
        fields: "id,handle,title,*categories,*variants.calculated_price",
        limit,
        offset,
      } as HttpTypes.StoreProductListParams)
      for (const p of products) {
        const threeD = STUDIO_PIECES.find((s) => s.handle === p.handle)
        const area = studioArea(p.handle)
        if (!p.handle || (!threeD && !area)) continue
        const amounts = (p.variants ?? [])
          .map((v) => v.calculated_price?.calculated_amount)
          .filter((a): a is number => a != null)
        const currency = p.variants?.[0]?.calculated_price?.currency_code ?? "inr"
        const low = amounts.length ? formatMoney(Math.min(...amounts), currency) : null
        entries.push({
          piece: threeD?.id ?? p.handle,
          title: p.title ?? p.handle,
          image: `/images/collection/neutral/${p.handle}-${area?.view ?? 1}.webp`,
          price: low && new Set(amounts).size > 1 ? `From ${low}` : low,
          groups: (p.categories ?? []).map((c) => c.name).filter(Boolean),
          has3d: Boolean(threeD),
        })
      }
      if (offset + limit >= count) break
    }
    // The owner's photographed pieces first; the three older 3D models close the list.
    return entries.sort((a, b) => Number(a.has3d) - Number(b.has3d))
  },
  ["studio-catalog-neutral"],
  { revalidate: 300 }
)
