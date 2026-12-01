import { studioArea, type StudioArea } from "./studio-areas"

/** The pieces with a true 3D model. Every other catalogue piece uses the photo studio (studio-areas.ts). */
export const STUDIO_PIECES = [
  {
    id: "achievement",
    label: "Achievement Statuette",
    shortLabel: "Achievement",
    handle: "achievement-statuette",
    image: "/images/catalog/trophy-achievement-statuette.webp",
    cutout: "/images/footer/orbit-statuette.webp",
    detail: "Gilded figure · marble plinth",
  },
  {
    id: "ascent",
    label: "Ascent Figure Award",
    shortLabel: "Ascent",
    handle: "ascent-figure-award",
    image: "/images/catalog/trophy-figure-award.webp",
    cutout: "/images/footer/orbit-figure-award.webp",
    detail: "Open-ring figure · walnut base",
  },
  {
    id: "plaque",
    label: "Engraved Wooden Plaque",
    shortLabel: "Plaque",
    handle: "engraved-wooden-plaque",
    image: "/images/catalog/plaque-engraved.webp",
    cutout: "/images/catalog/plaque-engraved.webp",
    detail: "Walnut · engraved brass",
  },
] as const

export type StudioPieceId = (typeof STUDIO_PIECES)[number]["id"]
export type AwardId = Exclude<StudioPieceId, "plaque">
export const AWARD_SAFE_AREA = { x: 120, y: 300, width: 560, height: 200 }

export function studioPiece(id: string | undefined) {
  return STUDIO_PIECES.find((p) => p.id === id) ?? STUDIO_PIECES[0]
}

export function studioPieceForHandle(handle: string | null | undefined) {
  return STUDIO_PIECES.find((p) => p.handle === handle)
}

/** What an empty studio opens with: one of the owner's pieces with a large engraving face. */
export const DEFAULT_PHOTO_PIECE = "arched-gold-memento"

/** Query keys only ever written by the plaque configurator, which had no `piece` in old links. */
const PLAQUE_KEYS = ["form", "edge", "size", "wood", "border", "pshape", "emblem", "face", "mount"]

export type StudioChoice =
  | { kind: "3d"; id: StudioPieceId }
  | { kind: "photo"; handle: string; area: StudioArea }

/** `?piece=` is a 3D piece id or a catalogue handle. Old plaque links keep resolving. */
export function studioChoice(params: Record<string, unknown>): StudioChoice {
  const raw = typeof params.piece === "string" ? params.piece : undefined
  const threeD = STUDIO_PIECES.find((p) => p.id === raw || p.handle === raw)
  if (threeD) return { kind: "3d", id: threeD.id }
  const area = studioArea(raw)
  if (raw && area) return { kind: "photo", handle: raw, area }
  if (!raw && PLAQUE_KEYS.some((key) => key in params)) return { kind: "3d", id: "plaque" }
  return { kind: "photo", handle: DEFAULT_PHOTO_PIECE, area: studioArea(DEFAULT_PHOTO_PIECE)! }
}

/** The `?piece=` value that opens a product in the studio, if it is there at all. */
export function studioPieceParam(handle: string | null | undefined): string | undefined {
  return studioPieceForHandle(handle)?.id ?? (studioArea(handle) ? handle! : undefined)
}
