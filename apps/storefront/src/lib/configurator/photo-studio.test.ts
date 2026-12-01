import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { Design3DState } from "@trophy-heaven/schemas"
import { stageViews } from "@/lib/stage-photos"
import {
  DEFAULT_PHOTO_CONFIG,
  FRAME_H,
  FRAME_W,
  areaBox,
  buildPhotoDesign,
  engravingStack,
  inksFor,
  parsePhotoConfig,
  photoConfigParams,
  resolveInk,
  stackUnit,
  summarizePhoto,
  surfaceOf,
} from "./photo-studio"
import { STUDIO_AREAS, studioArea } from "./studio-areas"

const entries = Object.entries(STUDIO_AREAS)

describe("studio areas", () => {
  it("covers the owner's 86 pieces, each with its cut-outs", () => {
    expect(entries).toHaveLength(86)
    for (const [handle, area] of entries) {
      expect(area.view, handle).toBeLessThanOrEqual(stageViews(handle))
      for (let i = 1; i <= stageViews(handle); i++) {
        expect(existsSync(resolve(__dirname, `../../../public/images/studio/${handle}-${i}.webp`)), handle).toBe(true)
      }
    }
  })

  it("keeps every area, and the text box in it, inside the frame", () => {
    for (const [handle, area] of entries) {
      const { x, y, w, h, inner } = areaBox(area)
      expect(x >= 0 && y >= 0 && x + w <= FRAME_W && y + h <= FRAME_H, handle).toBe(true)
      expect(inner.x >= x && inner.y >= y && inner.w < w && inner.h < h, handle).toBe(true)
    }
  })
})

describe("photo studio options", () => {
  it("round-trips a design through the link and rejects unknown values", () => {
    const config = {
      ...DEFAULT_PHOTO_CONFIG,
      metal: "black" as const,
      ink: "silver" as const,
      align: "left" as const,
      scale: 120,
      name: "Ananya Rao",
    }
    expect(parsePhotoConfig(photoConfigParams(config))).toEqual(config)
    expect(photoConfigParams(DEFAULT_PHOTO_CONFIG)).toEqual({})
    expect(parsePhotoConfig({ metal: "platinum", scale: "9000", name: "A".repeat(99) })).toMatchObject({
      metal: "gold",
      scale: 100,
      name: "A".repeat(28),
    })
  })

  it("never offers or keeps a colour that cannot be read on the surface", () => {
    const cup = studioArea("heritage-silver-cup")!
    const frame = studioArea("rosewood-ring-memento")!
    expect(surfaceOf(cup, { metal: "gold" })).toBe("light")
    expect(surfaceOf(cup, { metal: "black" })).toBe("dark")
    expect(surfaceOf(frame, { metal: "gold" })).toBe("dark")
    expect(inksFor(frame, { metal: "gold" }).map((i) => i.id)).not.toContain("black")
    expect(resolveInk(frame, { metal: "gold", ink: "black" }).id).toBe("natural")
  })

  it("fits the stack in the box", () => {
    const lines = { title: "Excellence", name: "Ananya", detail: "2026" }
    for (const [handle, area] of entries) {
      const { inner } = areaBox(area)
      const items = engravingStack(lines, { scale: 160 })
      const unit = stackUnit(items, inner)
      const height = items.reduce((sum, i) => sum + (i.weight + i.gap) * unit, 0)
      expect(height, handle).toBeLessThanOrEqual(inner.h + 0.001)
    }
    expect(engravingStack({ title: "", name: "", detail: "" }, null)).toEqual([])
  })

  it("saves a valid design and a spec the workshop can follow", () => {
    const piece = { handle: "gold-statuette", title: "Gold Statuette", area: studioArea("gold-statuette")! }
    const config = { ...DEFAULT_PHOTO_CONFIG, metal: "silver" as const, name: "Ananya Rao" }
    const state = buildPhotoDesign(piece, config, { preview: "https://x/p.jpg", logo: null })
    expect(Design3DState.safeParse(state).success).toBe(true)
    expect(state.configurator).toMatchObject({ kind: "photo", preview: "https://x/p.jpg" })
    expect(summarizePhoto(piece, config, "A · 31 cm", "logo.png")).toMatchObject({
      model: "Gold Statuette",
      size: "A · 31 cm",
      position: "Plate on the base",
      plate: "Silver",
      logo: "logo.png",
      engraving: { name: "Ananya Rao" },
    })
    const plaque = { handle: "arched-gold-memento", title: "A", area: studioArea("arched-gold-memento")! }
    expect(summarizePhoto(plaque, config, null, null)).not.toHaveProperty("plate")
  })
})
