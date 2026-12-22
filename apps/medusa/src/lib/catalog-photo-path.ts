import fingerprints from "./catalog-photo-fingerprints.json"

export const NEUTRAL_CATALOGUE = "/images/collection/neutral"

const LEGACY_FILES: Record<string, string> = {
  "plaque-engraved.webp": "engraved-wooden-plaque-1.webp",
  "trophy-figure-award.webp": "ascent-figure-award-1.webp",
  "trophy-achievement-statuette.webp": "achievement-statuette-1.webp",
}

export function legacyCatalogueFile(name: string, handle: string | null | undefined) {
  const file = LEGACY_FILES[name] ?? name
  const checksums = (fingerprints as Record<string, string[]>)[file]
  return handle && file.replace(/-[1-9]\.webp$/, "") === handle && Array.isArray(checksums)
    ? { file, checksums }
    : null
}

export function neutralCataloguePath(path: string, handle: string | null | undefined): string {
  const collection = /^\/images\/collection\/(?:(?:stage|wooden)\/)?([^/]+)$/.exec(path)?.[1]
  const catalog = /^\/images\/catalog\/([^/]+)$/.exec(path)?.[1]
  const name = collection ?? (catalog && Object.prototype.hasOwnProperty.call(LEGACY_FILES, catalog) ? catalog : undefined)
  const match = name ? legacyCatalogueFile(name, handle) : null
  return match ? `${NEUTRAL_CATALOGUE}/${match.file}` : path
}
