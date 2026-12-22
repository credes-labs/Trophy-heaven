import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { readdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { WOODEN_PRICE_LIST } from "../data/wooden-price-list"
import { trophyCollectionProducts } from "../trophy-collection"
import fingerprints from "../../lib/catalog-photo-fingerprints.json"
import { neutralCataloguePath } from "../../lib/catalog-photo-path"
import { legacyLocalCataloguePhoto, verifyLocalCatalogueUpload } from "../../lib/legacy-catalog-photo"

const publicDir = resolve(__dirname, "../../../../storefront/public")

describe("neutral catalogue photos", () => {
  it("matches the exact catalogue handles, view numbers, and legacy aliases", () => {
    const side = "/images/collection/stage/crystal-laurel-award-2.webp"
    expect(neutralCataloguePath(side, "crystal-laurel-award")).toBe(
      "/images/collection/neutral/crystal-laurel-award-2.webp",
    )
    expect(neutralCataloguePath(side, "crystal-halo-award")).toBe(side)
    const missing = "/images/collection/stage/crystal-laurel-award-9.webp"
    expect(neutralCataloguePath(missing, "crystal-laurel-award")).toBe(missing)
    expect(neutralCataloguePath("/images/catalog/plaque-engraved.webp", "engraved-wooden-plaque")).toBe(
      "/images/collection/neutral/engraved-wooden-plaque-1.webp",
    )
  })

  it("covers every seeded product view with a matching recovered studio file", () => {
    const collection = trophyCollectionProducts({ salesChannelId: "test", categoryByName: {}, storefrontUrl: "" })
    const expected = [
      ...collection.flatMap((p) => (p.images ?? []).map(({ url }) => {
        expect(url).toMatch(new RegExp(`^/images/collection/neutral/${p.handle}-[1-9]\\.webp$`))
        return url?.split("/").pop()
      })),
      ...WOODEN_PRICE_LIST.filter((item) => !item.existing).map((item) => `${item.handle}-1.webp`),
      "engraved-wooden-plaque-1.webp",
    ].sort()
    expect(expected).toHaveLength(129)
    expect(readdirSync(join(publicDir, "images/collection/neutral")).sort()).toEqual(expected)
    expect(readdirSync(join(publicDir, "images/studio")).sort()).toEqual(expected)
    expect(Object.keys(fingerprints).sort()).toEqual(expected)
  })

  it("replaces a verified archived upload but leaves same-name owner and external files alone", async () => {
    const dir = await mkdtemp(join(tmpdir(), "catalogue-photo-test-"))
    const backend = "https://api.example.test"
    const name = "1795617006424-crystal-laurel-award-2.webp"
    const path = `${backend}/static/${name}`
    try {
      await expect(legacyLocalCataloguePhoto(path, "crystal-laurel-award", backend, dir, { requireFile: true }))
        .rejects.toMatchObject({ code: "ENOENT" })
      expect(await legacyLocalCataloguePhoto(path, "crystal-laurel-award", backend, dir)).toBeNull()
      await copyFile(join(publicDir, "images/collection/crystal-laurel-award-2.webp"), join(dir, name))
      expect(await legacyLocalCataloguePhoto(path, "crystal-laurel-award", backend, dir)).toBe(
        "/images/collection/neutral/crystal-laurel-award-2.webp",
      )
      expect(await legacyLocalCataloguePhoto(path, "gold-statuette", backend, dir)).toBeNull()
      expect(await legacyLocalCataloguePhoto(path.replace(backend, "https://elsewhere.test"), "crystal-laurel-award", backend, dir)).toBeNull()
      await writeFile(join(dir, name), "different photo")
      expect(await legacyLocalCataloguePhoto(path, "crystal-laurel-award", backend, dir)).toBeNull()
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it("verifies the uploaded replacement bytes before allowing a product URL swap", async () => {
    const dir = await mkdtemp(join(tmpdir(), "catalogue-upload-test-"))
    const backend = "https://api.example.test"
    const name = "1795617006424-crystal-laurel-award-2.webp"
    const path = `${backend}/static/${name}`
    const bytes = await readFile(join(publicDir, "images/collection/neutral/crystal-laurel-award-2.webp"))
    try {
      await writeFile(join(dir, name), "different photo")
      await expect(verifyLocalCatalogueUpload(path, backend, dir, bytes)).rejects.toThrow("replacement bytes")
      await writeFile(join(dir, name), bytes)
      await expect(verifyLocalCatalogueUpload(path, backend, dir, bytes)).resolves.toBeUndefined()
      expect(await legacyLocalCataloguePhoto(path, "crystal-laurel-award", backend, dir)).toBeNull()
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
