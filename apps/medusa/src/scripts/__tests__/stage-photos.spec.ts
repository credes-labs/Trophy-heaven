import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { WOODEN_PRICE_LIST } from "../data/wooden-price-list"
import { stagePhotoPath } from "../catalog-updates"

const STORED = "https://x.app/static/1795617006424"

describe("stagePhotoPath", () => {
  it("maps our seeded photos, stored or static, to the spotlight file", () => {
    expect(stagePhotoPath("crystal-laurel-award", `${STORED}-crystal-laurel-award-2.webp`)).toBe(
      "/images/collection/stage/crystal-laurel-award-2.webp"
    )
    expect(
      stagePhotoPath(
        "arched-gold-memento",
        "http://localhost:3000/images/collection/wooden/arched-gold-memento-1.webp"
      )
    ).toBe("/images/collection/stage/arched-gold-memento-1.webp")
    expect(stagePhotoPath("engraved-wooden-plaque", `${STORED}-plaque-engraved.webp`)).toBe(
      "/images/collection/stage/engraved-wooden-plaque-1.webp"
    )
  })

  it("leaves owner uploads and already swapped photos alone", () => {
    expect(stagePhotoPath("crystal-laurel-award", `${STORED}-IMG_2031.jpg`)).toBeNull()
    expect(stagePhotoPath("crystal-laurel-award", `${STORED}-crystal-halo-award-1.webp`)).toBeNull()
    expect(
      stagePhotoPath("crystal-laurel-award", "/images/collection/stage/crystal-laurel-award-1.webp")
    ).toBeNull()
    expect(stagePhotoPath("crystal-laurel-award", null)).toBeNull()
  })

  it("has a spotlight file for every wooden item", () => {
    const dir = resolve(__dirname, "../../../../storefront/public/images/collection/stage")
    for (const item of WOODEN_PRICE_LIST) {
      expect(existsSync(resolve(dir, `${item.handle}-1.webp`))).toBe(true)
    }
  })
})
