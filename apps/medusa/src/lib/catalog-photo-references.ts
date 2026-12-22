import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export async function repointCatalogPhotoReferences(
  container: MedusaContainer,
  product: { id: string; handle?: string | null },
  replacements: ReadonlyMap<string, string>,
) {
  if (!product.handle) return
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const changed: number = await pg.transaction(async (trx: typeof pg) => {
    const active = trx("product")
      .where({ id: product.id, handle: product.handle })
      .whereNull("deleted_at")
    if (!(await active.clone().forUpdate().first("id"))) return 0

    // Rewrite only fields still pointing to verified stock, not an earlier
    // snapshot of the whole gallery. Never rewrite rank, metadata or links.
    let updated = 0
    for (const [before, after] of replacements) {
      const updated_at = new Date()
      updated += await active.clone().where("thumbnail", before).update({ thumbnail: after, updated_at })
      updated += await trx("image").where({ product_id: product.id, url: before })
        .whereNull("deleted_at").update({ url: after, updated_at })
      updated += await trx("product_variant").where({ product_id: product.id, thumbnail: before })
        .whereNull("deleted_at").update({ thumbnail: after, updated_at })
    }
    return updated
  })

  if (changed) {
    await container.resolve(Modules.EVENT_BUS).emit({ name: "product.updated", data: { id: product.id } })
  }
}
