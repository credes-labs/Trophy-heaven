import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { legacyCatalogueFile, NEUTRAL_CATALOGUE } from "./catalog-photo-path"

export async function legacyLocalCataloguePhoto(
  url: string,
  handle: string | null | undefined,
  backendUrl: string,
  directory: string,
) {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.origin !== new URL(backendUrl).origin) return null
  const key = /^\/static\/(\d{13}-([a-z0-9-]+\.webp))$/.exec(parsed.pathname)
  if (!key) return null
  const match = legacyCatalogueFile(key[2], handle)
  if (!match) return null
  let bytes: Buffer
  try {
    bytes = await readFile(resolve(directory, key[1]))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
    throw error
  }
  const hash = createHash("sha256").update(bytes).digest("hex")
  return match.checksums.includes(hash) ? `${NEUTRAL_CATALOGUE}/${match.file}` : null
}
