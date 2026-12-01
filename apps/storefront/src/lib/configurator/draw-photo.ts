import { SAMPLE_LINES, getFont, type LineKey } from "./plaque"
import { fontShorthand, resolveFontFamily } from "./engraving"
import {
  FRAME_H,
  FRAME_W,
  METALS,
  areaBox,
  engravingStack,
  hasPhotoEngraving,
  photoLines,
  resolveInk,
  stackUnit,
  surfaceOf,
  type PhotoConfig,
} from "./photo-studio"
import type { StudioArea } from "./studio-areas"

/** Letters and logos sit in the metal: a hairline highlight under dark cuts, shadow over pale ones. */
function cut(ctx: CanvasRenderingContext2D, light: boolean, size: number, paint: () => void) {
  ctx.save()
  ctx.shadowColor = light ? "rgba(255,248,225,0.75)" : "rgba(0,0,0,0.7)"
  ctx.shadowOffsetY = (light ? 1 : -1) * Math.max(0.8, size * 0.028) * ctx.getTransform().d
  ctx.shadowBlur = 0
  paint()
  ctx.restore()
}

function drawPlate(ctx: CanvasRenderingContext2D, area: StudioArea, config: PhotoConfig) {
  const { x, y, w, h } = areaBox(area)
  const metal = METALS.find((m) => m.id === config.metal) ?? METALS[0]
  const r = Math.min(w, h) * 0.06
  const fill = ctx.createLinearGradient(x, y, x + w, y + h)
  fill.addColorStop(0, metal.stops[0])
  fill.addColorStop(0.42, metal.stops[1])
  fill.addColorStop(0.62, metal.stops[0])
  fill.addColorStop(1, metal.stops[2])
  ctx.save()
  ctx.shadowColor = "rgba(0,0,0,0.55)"
  ctx.shadowBlur = 6 * ctx.getTransform().a
  ctx.shadowOffsetY = 2 * ctx.getTransform().a
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = metal.surface === "light" ? "rgba(70,45,10,0.5)" : "rgba(230,198,124,0.55)"
  ctx.beginPath()
  ctx.roundRect(x + h * 0.06, y + h * 0.06, w - h * 0.12, h - h * 0.12, r * 0.6)
  ctx.stroke()
}

/** Ink-coloured copy of an engraved logo; its alpha already carries the depth. */
function tint(logo: HTMLImageElement, color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = logo.naturalWidth
  canvas.height = logo.naturalHeight
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(logo, 0, 0)
  ctx.globalCompositeOperation = "source-in"
  ctx.fillStyle = color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return canvas
}

/**
 * Draws the plate (if any) and the engraving in the 960×1200 frame. The live stage and the
 * proof image sent with the order both use this, so the customer and workshop see one thing.
 */
export function drawPhotoEngraving(
  ctx: CanvasRenderingContext2D,
  area: StudioArea,
  config: PhotoConfig,
  logo: HTMLImageElement | null,
  { sample = false }: { sample?: boolean } = {}
) {
  if (area.shape === "plate") drawPlate(ctx, area, config)

  const real = hasPhotoEngraving(config) || Boolean(logo)
  if (!real && !sample) return
  const lines = real ? photoLines(config) : SAMPLE_LINES
  const ink = resolveInk(area, config)
  const light = surfaceOf(area, config) === "light"
  const font = getFont(config.font)
  const family = resolveFontFamily(font.cssVar)
  const { inner } = areaBox(area)
  const hasLines = Object.values(lines).some(Boolean)
  const beside = Boolean(logo) && config.place === "left" && hasLines

  ctx.save()
  ctx.globalAlpha = real ? 0.94 : 0.34

  // Beside: the logo takes a column; otherwise it is the first row of the stack.
  const box = { ...inner }
  if (beside && logo) {
    const col = inner.w * Math.min(0.5, (0.3 * config.scale) / 100)
    paintLogo(inner.x, inner.y, col, inner.h, "center")
    box.x += col + inner.w * 0.05
    box.w -= col + inner.w * 0.05
  }
  const items = engravingStack(lines, logo && !beside ? { scale: config.scale } : null)
  const unit = stackUnit(items, box)

  const rows = items.map((item) => {
    if (item.key === "logo") return { ...item, size: item.weight * unit, text: "", tracking: 0 }
    const caps = font.caps || item.key === "title"
    const text = caps ? lines[item.key].toUpperCase() : lines[item.key]
    const tracking = caps ? 0.12 : 0
    let size = item.weight * unit
    ctx.font = fontOf(item.key, size)
    const width = ctx.measureText(text).width + size * tracking * Math.max(0, text.length - 1)
    if (width > box.w) size *= box.w / width
    return { ...item, size, text, tracking }
  })
  const height = rows.reduce((sum, r) => sum + r.size + r.gap * unit, 0)
  let y = box.y + (box.h - height) / 2
  for (const row of rows) {
    if (row.key === "logo") paintLogo(box.x, y, box.w, row.size, config.align)
    else {
      const left = config.align === "left"
      ctx.font = fontOf(row.key, row.size)
      ctx.letterSpacing = `${row.size * row.tracking}px`
      ctx.textBaseline = "alphabetic"
      ctx.textAlign = left ? "left" : "center"
      ctx.fillStyle = ink.color
      // Cap height is about 0.72 em, so this centres the letters in their row.
      const x = left ? box.x : box.x + box.w / 2 + (row.size * row.tracking) / 2
      cut(ctx, light, row.size, () => ctx.fillText(row.text, x, y + row.size * 0.84))
      ctx.letterSpacing = "0px"
    }
    y += row.size + row.gap * unit
  }
  ctx.restore()

  function fontOf(key: LineKey | "logo", px: number) {
    return fontShorthand(font, family, px, key === "name" ? font.weight : 500)
  }
  function paintLogo(x: number, top: number, w: number, h: number, align: "left" | "center") {
    if (!logo) return
    const s = Math.min(w / logo.naturalWidth, h / logo.naturalHeight)
    const lw = logo.naturalWidth * s
    const lh = logo.naturalHeight * s
    const lx = align === "left" ? x : x + (w - lw) / 2
    const ly = top + (h - lh) / 2
    if (config.logo === "colour") {
      ctx.save()
      ctx.globalAlpha = 1
      ctx.drawImage(logo, lx, ly, lw, lh)
      ctx.restore()
    } else {
      const inked = tint(logo, ink.color)
      cut(ctx, light, h * 0.3, () => ctx.drawImage(inked, lx, ly, lw, lh))
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Image failed to load"))
    img.src = src
  })
}

/** The finished piece as a JPEG: shown in the cart and sent to the workshop with the order. */
export async function renderProof(
  cutout: string,
  area: StudioArea,
  config: PhotoConfig,
  logo: HTMLImageElement | null
): Promise<Blob> {
  const [backdrop, piece] = await Promise.all([loadImage("/images/brand/stage-studio.webp"), loadImage(cutout)])
  const canvas = document.createElement("canvas")
  canvas.width = FRAME_W
  canvas.height = FRAME_H
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("No canvas")
  const s = FRAME_H / backdrop.naturalHeight
  const bw = backdrop.naturalWidth * s
  ctx.drawImage(backdrop, (FRAME_W - bw) / 2, 0, bw, FRAME_H)
  ctx.drawImage(piece, 0, 0, FRAME_W, FRAME_H)
  drawPhotoEngraving(ctx, area, config, logo)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/jpeg", 0.88)
  )
}

export { loadImage }
