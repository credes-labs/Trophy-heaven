import type { Design3DState } from "@trophy-heaven/schemas"
import {
  ALIGNS,
  FONTS,
  LINE_LIMITS,
  cleanLine,
  labelOf,
  type AlignId,
  type FontId,
  type LineKey,
} from "./plaque"
import type { StudioArea } from "./studio-areas"

/**
 * Option model for the photo studio: any catalogue piece, engraved on its own photo.
 * Pure, so the page, the panel, the canvas renderer and the tests share one whitelist.
 * Every choice is included in the size's price.
 */

export const FRAME_W = 960
export const FRAME_H = 1200

export type MetalSpec = { id: string; label: string; stops: readonly [string, string, string]; surface: "light" | "dark" }
export const METALS = [
  { id: "gold", label: "Gold", stops: ["#f6e2a8", "#d1a954", "#a37a2e"], surface: "light" },
  { id: "silver", label: "Silver", stops: ["#f6f6f4", "#cfcfcc", "#9a9a98"], surface: "light" },
  { id: "black", label: "Black", stops: ["#4a4642", "#1e1c1a", "#0d0c0b"], surface: "dark" },
] as const satisfies readonly MetalSpec[]
export type MetalId = (typeof METALS)[number]["id"]

/** Engraving colours by the surface they sit on, so a choice is always readable. */
export const INKS = {
  light: [
    { id: "natural", label: "Deep cut", color: "#2f2113" },
    { id: "black", label: "Black fill", color: "#0f0d0b" },
  ],
  dark: [
    { id: "natural", label: "Gold", color: "#e6c67c" },
    { id: "silver", label: "Silver", color: "#eceae6" },
  ],
} as const
export type InkId = "natural" | "black" | "silver"

export const LOGO_PLACES = [
  { id: "top", label: "Above the text" },
  { id: "left", label: "Beside the text" },
] as const
export type LogoPlace = (typeof LOGO_PLACES)[number]["id"]

export const LOGO_STYLES = [
  { id: "engraved", label: "Engraved" },
  { id: "colour", label: "Colour sticker" },
] as const
export type LogoStyle = (typeof LOGO_STYLES)[number]["id"]

export const LOGO_SIZE = { min: 60, max: 160, step: 10 } as const

export type PhotoConfig = {
  metal: MetalId
  font: FontId
  ink: InkId
  align: AlignId
  place: LogoPlace
  logo: LogoStyle
  /** Logo size, percent of its default. */
  scale: number
} & Record<LineKey, string>

export const DEFAULT_PHOTO_CONFIG: PhotoConfig = {
  metal: "gold",
  font: "serif",
  ink: "natural",
  align: "center",
  place: "top",
  logo: "engraved",
  scale: 100,
  title: "",
  name: "",
  detail: "",
}

const OPTION_IDS = {
  metal: METALS.map((m) => m.id),
  font: FONTS.map((f) => f.id),
  ink: ["natural", "black", "silver"],
  align: ALIGNS.map((a) => a.id),
  place: LOGO_PLACES.map((p) => p.id),
  logo: LOGO_STYLES.map((s) => s.id),
} as const
type OptionKey = keyof typeof OPTION_IDS
const OPTION_KEYS = Object.keys(OPTION_IDS) as OptionKey[]
const LINE_KEYS = Object.keys(LINE_LIMITS) as LineKey[]

type Source = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Whitelists every option and cleans the lines; anything unknown falls back to the default. */
export function parsePhotoConfig(source: Source): PhotoConfig {
  const config: PhotoConfig = { ...DEFAULT_PHOTO_CONFIG }
  for (const key of OPTION_KEYS) {
    const value = one(source[key])
    if (value && (OPTION_IDS[key] as readonly string[]).includes(value)) {
      ;(config as Record<OptionKey, string>)[key] = value
    }
  }
  const scale = Number(one(source.scale))
  if (Number.isFinite(scale) && scale >= LOGO_SIZE.min && scale <= LOGO_SIZE.max) {
    config.scale = Math.round(scale)
  }
  for (const key of LINE_KEYS) {
    const value = one(source[key])
    if (value) config[key] = cleanLine(value, LINE_LIMITS[key]).trim()
  }
  return config
}

/** Only what differs from the default, so shared links stay short. */
export function photoConfigParams(config: PhotoConfig): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of OPTION_KEYS) if (config[key] !== DEFAULT_PHOTO_CONFIG[key]) out[key] = config[key]
  if (config.scale !== DEFAULT_PHOTO_CONFIG.scale) out.scale = String(config.scale)
  for (const key of LINE_KEYS) if (config[key].trim()) out[key] = config[key].trim()
  return out
}

export function photoLines(config: PhotoConfig): Record<LineKey, string> {
  return { title: config.title.trim(), name: config.name.trim(), detail: config.detail.trim() }
}
export const hasPhotoEngraving = (config: PhotoConfig) => Object.values(photoLines(config)).some(Boolean)

/** The surface the engraving is cut into: the added plate if there is one, else the piece. */
export function surfaceOf(area: StudioArea, config: Pick<PhotoConfig, "metal">): "light" | "dark" {
  if (area.shape !== "plate") return area.surface
  return METALS.find((m) => m.id === config.metal)?.surface ?? "light"
}

export function inksFor(area: StudioArea, config: Pick<PhotoConfig, "metal">) {
  return INKS[surfaceOf(area, config)]
}

/** The chosen ink if it reads on this surface, else the surface's natural one. */
export function resolveInk(area: StudioArea, config: Pick<PhotoConfig, "metal" | "ink">) {
  const inks = inksFor(area, config)
  return inks.find((i) => i.id === config.ink) ?? inks[0]
}

/** The engraving area in frame pixels, and the box text may use inside it. */
export function areaBox(area: StudioArea) {
  const w = (area.w / 100) * FRAME_W
  const h = (area.h / 100) * FRAME_H
  const x = (area.cx / 100) * FRAME_W - w / 2
  const y = (area.cy / 100) * FRAME_H - h / 2
  const [rw, rh] = area.shape === "oval" ? [0.8, 0.72] : area.shape === "plate" ? [0.9, 0.82] : [0.94, 0.92]
  return { x, y, w, h, inner: { x: x + (w * (1 - rw)) / 2, y: y + (h * (1 - rh)) / 2, w: w * rw, h: h * rh } }
}

export type EngravingItem = { key: LineKey | "logo"; weight: number; gap: number }
const WEIGHTS: Record<LineKey, number> = { title: 0.52, name: 1, detail: 0.46 }

/** Vertical rhythm of the block: relative heights, with a gap after every item but the last. */
export function engravingStack(lines: Record<LineKey, string>, logo: { scale: number } | null): EngravingItem[] {
  const items: EngravingItem[] = []
  if (logo) items.push({ key: "logo", weight: (1.9 * logo.scale) / 100, gap: 0.3 })
  for (const key of LINE_KEYS) if (lines[key]) items.push({ key, weight: WEIGHTS[key], gap: 0.34 })
  if (items.length) items[items.length - 1]!.gap = 0
  return items
}

/** Height of one weight unit so the stack fits the box and lettering never looks oversized. */
export function stackUnit(items: EngravingItem[], box: { w: number; h: number }): number {
  const total = items.reduce((sum, i) => sum + i.weight + i.gap, 0)
  return total ? Math.min(box.h / total, box.w * 0.17, box.h * 0.4) : 0
}

export type PhotoPiece = { handle: string; title: string; area: StudioArea }

export function summarizePhoto(piece: PhotoPiece, config: PhotoConfig, size: string | null, logo: string | null) {
  const plate = piece.area.shape === "plate"
  return {
    model: piece.title,
    piece: piece.handle,
    ...(size ? { size } : {}),
    position: plate ? "Plate on the base" : "Engraving face",
    ...(plate ? { plate: labelOf(METALS, config.metal) } : {}),
    font: labelOf(FONTS, config.font),
    fill: resolveInk(piece.area, config).label,
    align: labelOf(ALIGNS, config.align),
    ...(logo
      ? {
          logo,
          logoStyle: labelOf(LOGO_STYLES, config.logo),
          logoPlace: labelOf(LOGO_PLACES, config.place),
          logoSize: `${config.scale}%`,
        }
      : {}),
    engraving: photoLines(config),
  }
}

/** Saved-design record: schema-valid for the API, with the full spec for the workshop. */
export function buildPhotoDesign(
  piece: PhotoPiece,
  config: PhotoConfig,
  extra: { preview: string | null; logo: string | null }
) {
  const lines = photoLines(config)
  const text = Object.values(lines).filter(Boolean).join(" / ")
  const state: Design3DState & { configurator: Record<string, unknown> } = {
    version: 1,
    baseModelId: piece.handle,
    lod: "auto",
    material: config.metal === "silver" ? "brushed_silver" : config.metal === "black" ? "matte_black" : "polished_gold",
    environment: "studio",
    engraving: text
      ? { text, fontFamily: labelOf(FONTS, config.font), method: "texture", surfaceAnchor: "front" }
      : null,
    logo: null,
    configurator: {
      kind: "photo",
      options: photoConfigParams(config),
      lines,
      preview: extra.preview,
      logo: extra.logo,
    },
  }
  return state
}

export function photoDesignName(piece: PhotoPiece, config: PhotoConfig): string {
  const lines = photoLines(config)
  return `${lines.name || lines.title || "Custom engraving"} — ${piece.title}`.slice(0, 120)
}
