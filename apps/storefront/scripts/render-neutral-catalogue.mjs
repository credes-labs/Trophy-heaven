import { mkdir, readdir } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const source = new URL("../public/images/studio/", import.meta.url)
const target = new URL("../public/images/collection/neutral/", import.meta.url)
await mkdir(target, { recursive: true })

const views = (await readdir(source)).filter((file) => /^[a-z0-9-]+-[1-9]\.webp$/.test(file))
await Promise.all(
  views.map(async (file) => {
    const piece = sharp(fileURLToPath(new URL(file, source)))
    const { width, height, hasAlpha } = await piece.metadata()
    if (width !== 960 || height !== 1200 || !hasAlpha) {
      throw new Error(`Not a measured 4:5 studio cutout: ${file}`)
    }
    // Keep the exact studio view, placement and product colours. In particular,
    // ruby enamel, ribbons and rosewood are part of the actual pieces.
    await piece
      .flatten({ background: "#ffffff" })
      .webp({ quality: 90 })
      .toFile(fileURLToPath(new URL(file, target)))
  }),
)
console.log(`Rendered ${views.length} catalogue views on white.`)
