import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { localizeImageUrl } from "./images"

describe("stage photos", () => {
  it("maps known older storefront seed paths to files that exist", () => {
    for (const [path, file] of [
      ["/images/collection/wooden/ruby-gold-plate-memento-1.webp", "ruby-gold-plate-memento-1.webp"],
      ["/images/collection/gold-statuette-2.webp", "gold-statuette-2.webp"],
      ["/images/catalog/plaque-engraved.webp", "engraved-wooden-plaque-1.webp"],
    ]) {
      const out = localizeImageUrl(path)
      expect(out).toBe(`/images/collection/neutral/${file}`)
      expect(existsSync(resolve(__dirname, "../../public" + out))).toBe(true)
    }
  })

  it("uses a cache-distinct white asset for old storefront URLs", () => {
    const target = "/images/collection/neutral/ruby-gold-plate-memento-1.webp"
    expect(localizeImageUrl("http://localhost:3000/images/collection/stage/ruby-gold-plate-memento-1.webp?v=2#piece"))
      .toBe(`${target}?v=2#piece`)
    expect(localizeImageUrl("/images/collection/wooden/ruby-gold-plate-memento-1.webp")).toBe(target)
    expect(localizeImageUrl(target)).toBe(target)
    expect(localizeImageUrl("/images/catalog/trophy-figure-award.png")).toBe(
      "/images/collection/neutral/ascent-figure-award-1.webp",
    )
  })

  it("repoints File-module copies of known catalogue views to the white assets", () => {
    expect(localizeImageUrl("https://api.trophyheaven.com/static/1797904825508-ruby-star-wave-plaque-1.webp"))
      .toBe("/images/collection/neutral/ruby-star-wave-plaque-1.webp")
    expect(localizeImageUrl("https://medusa.example/static/1795617001372-gold-statuette-1.webp"))
      .toBe("/images/collection/neutral/gold-statuette-1.webp")
    expect(
      existsSync(
        resolve(__dirname, "../../public/images/collection/neutral/ruby-star-wave-plaque-1.webp"),
      ),
    ).toBe(true)
  })

  it("leaves custom File-module photos and unknown views alone", () => {
    for (const url of [
      "https://medusa.example/static/1795617001372-IMG_2031.jpg",
      "https://external.example/images/collection/stage/gold-statuette-1.webp",
      "/images/collection/stage/gold-statuette-9.webp",
    ]) {
      expect(localizeImageUrl(url)).toBe(url)
    }
  })
})
