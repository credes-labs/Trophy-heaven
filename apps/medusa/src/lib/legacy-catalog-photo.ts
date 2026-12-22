import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { legacyCatalogueFile, NEUTRAL_CATALOGUE } from "./catalog-photo-path"

function localCatalogueKey(url: string, backendUrl: string) {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.origin !== new URL(backendUrl).origin) return null
  return /^\/static\/(\d{13}-([a-z0-9-]+\.webp))$/.exec(parsed.pathname)
}

export async function legacyLocalCataloguePhoto(
  url: string,
  handle: string | null | undefined,
  backendUrl: string,
  directory: string,
  { requireFile = false } = {},
) {
  const key = localCatalogueKey(url, backendUrl)
  if (!key) return null
  const match = legacyCatalogueFile(key[2], handle)
  if (!match) return null
  let bytes: Buffer
  try {
    bytes = await readFile(resolve(directory, key[1]))
  } catch (error) {
    if (!requireFile && (error as NodeJS.ErrnoException).code === "ENOENT") return null
    throw error
  }
  const hash = createHash("sha256").update(bytes).digest("hex")
  return match.checksums.includes(hash) ? `${NEUTRAL_CATALOGUE}/${match.file}` : null
}

export async function verifyLocalCatalogueUpload(url: string, backendUrl: string, directory: string, expected: Buffer) {
  const key = localCatalogueKey(url, backendUrl)
  if (!key || !(await readFile(resolve(directory, key[1]))).equals(expected)) {
    throw new Error(`Neutral catalogue upload did not match the replacement bytes: ${url}`)
  }
}
