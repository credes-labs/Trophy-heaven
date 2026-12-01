import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { localizeImageUrl } from "./images"

const OLD = "https://medusa.example/static/1795617001372-"

describe("stage photos", () => {
  it("maps old stored copies of seeded photos to files that exist", () => {
    for (const [name, file] of [
      ["ruby-gold-plate-memento-1.webp", "ruby-gold-plate-memento-1.webp"],
      ["gold-statuette-2.webp", "gold-statuette-2.webp"],
      ["plaque-engraved.webp", "engraved-wooden-plaque-1.webp"],
    ]) {
      const out = localizeImageUrl(`${OLD}${name}`)
      expect(out).toBe(`/images/collection/stage/${file}`)
      expect(existsSync(resolve(__dirname, "../../public" + out))).toBe(true)
    }
  })

  it("leaves owner uploads, unknown views and newer files alone", () => {
    for (const url of [
      `${OLD}IMG_2031.jpg`,
      `${OLD}my-own-cup-1.webp`,
      `${OLD}gold-statuette-9.webp`,
      "https://medusa.example/static/1796200000000-gold-statuette-1.webp",
    ]) {
      expect(localizeImageUrl(url)).toBe(url)
    }
  })
})
