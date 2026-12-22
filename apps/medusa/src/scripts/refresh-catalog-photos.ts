import { access } from "node:fs/promises"
import { resolve } from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import { importCatalogImages } from "../lib/catalog-images"
import { legacyLocalCataloguePhoto } from "../lib/legacy-catalog-photo"

/**
 * Optional, separate rollout for catalogues already served from the local File
 * provider. Preview by default; set APPLY_NEUTRAL_CATALOG_PHOTOS=true to write.
 */
export default async function refreshCatalogPhotos({ container }: ExecArgs) {
  if (process.env.S3_ENDPOINT) {
    throw new Error("This refresh requires the local File provider and its mounted static volume.")
  }
  const directory = resolve("static")
  await access(directory)
  const backend = process.env.MEDUSA_BACKEND_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:9000"
  const { failed } = await importCatalogImages(container, {
    dryRun: process.env.APPLY_NEUTRAL_CATALOG_PHOTOS !== "true",
    resolveLegacy: (url, handle) => legacyLocalCataloguePhoto(url, handle, backend, directory),
  })
  if (failed.length) throw new Error(`Neutral photo replacements unavailable for ${failed.join(", ")}`)
}
