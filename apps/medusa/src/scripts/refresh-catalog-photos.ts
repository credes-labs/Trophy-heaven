import { access } from "node:fs/promises"
import { resolve } from "node:path"
import type { ExecArgs, MedusaContainer } from "@medusajs/framework/types"
import { importCatalogImages } from "../lib/catalog-images"
import { legacyLocalCataloguePhoto, verifyLocalCatalogueUpload } from "../lib/legacy-catalog-photo"

async function refreshLocalCatalogPhotos(container: MedusaContainer, dryRun: boolean, requireFile = false) {
  if (process.env.S3_ENDPOINT) {
    throw new Error("This refresh requires the local File provider and its mounted static volume.")
  }
  const directory = resolve("static")
  await access(directory)
  const backend = process.env.MEDUSA_BACKEND_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:9000"
  const result = await importCatalogImages(container, {
    dryRun,
    resolveLegacy: (url, handle) => legacyLocalCataloguePhoto(url, handle, backend, directory, { requireFile }),
    verifyUpload: (url, bytes) => verifyLocalCatalogueUpload(url, backend, directory, bytes),
  })
  if (result.failed.length) {
    throw new Error(`Neutral photo replacements unavailable for ${result.failed.join(", ")}`)
  }
  return result
}

/** Preview by default; set APPLY_NEUTRAL_CATALOG_PHOTOS=true to write. */
export default async function refreshCatalogPhotos({ container }: ExecArgs) {
  await refreshLocalCatalogPhotos(container, process.env.APPLY_NEUTRAL_CATALOG_PHOTOS !== "true")
}

/** One-time rollout for the production VPS, whose storefront already serves the neutral assets. */
export async function rollOutNeutralCatalogPhotos(container: MedusaContainer) {
  const { files } = await refreshLocalCatalogPhotos(container, true, true)
  if (!files) return

  await refreshLocalCatalogPhotos(container, false, true)
  const remaining = await refreshLocalCatalogPhotos(container, true, true)
  if (remaining.files) {
    throw new Error(`Neutral catalogue refresh left ${remaining.files} matching legacy photo(s)`)
  }
}
