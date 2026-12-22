import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { basename, resolve } from "node:path"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateProductsWorkflow, uploadFilesWorkflow } from "@medusajs/medusa/core-flows"
import { neutralCataloguePath } from "./catalog-photo-path"
import { repointCatalogPhotoReferences } from "./catalog-photo-references"

/**
 * The seed points product photos at the storefront's own static files
 * (`/images/collection/…`), which the owner cannot replace from the admin. This
 * copies each one into the File module (the Railway volume, or R2/S3 in
 * production) and repoints the product, so every shop photo is an ordinary
 * admin image. Products already on the File module, and images the owner
 * uploaded, are never touched. Safe to run repeatedly.
 */

const MIME: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"])

/** `/images/…` path of a storefront static image, or null for anything else. */
export function storefrontImagePath(
  url: string | null | undefined,
  fileHosts: string[] = [],
  allowedOrigins?: string[],
): string | null {
  if (!url) return null
  try {
    const relative = url.startsWith("/")
    const base = "http://relative.invalid"
    const parsed = new URL(url, base)
    if (relative ? parsed.origin !== base : allowedOrigins && !allowedOrigins.includes(parsed.origin)) return null
    // A File-module URL never lives under /images/, but guard against a CDN that does.
    if (fileHosts.includes(parsed.host)) return null
    const path = decodeURIComponent(parsed.pathname)
    if (!path.startsWith("/images/") || path.split("/").includes("..") || path.includes("\\") || path.includes("\0")) return null
    return path
  } catch {
    return null
  }
}

/** Public storefront origins to download from: STOREFRONT_PUBLIC_URL, then STORE_CORS. */
export function storefrontOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = [env.STOREFRONT_PUBLIC_URL, ...(env.STORE_CORS ?? "").split(",")]
  const origins: string[] = []
  for (const value of raw) {
    const v = value?.trim()
    if (!v || v.includes("*")) continue
    try {
      const u = new URL(v)
      if (LOCAL_HOSTS.has(u.hostname)) continue
      if (!origins.includes(u.origin)) origins.push(u.origin)
    } catch {
      continue
    }
  }
  return origins
}

function hostOf(url: string | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).host
  } catch {
    return null
  }
}

/** Storefront `public/` folders a local or monorepo run can read directly. */
function localPublicDirs(): string[] {
  const cwd = process.cwd()
  return [
    resolve(cwd, "../storefront/public"), // apps/medusa
    resolve(cwd, "../../../storefront/public"), // apps/medusa/.medusa/server
  ].filter((dir) => existsSync(dir))
}

async function loadImage(path: string, origins: string[]): Promise<Buffer | null> {
  for (const dir of localPublicDirs()) {
    const file = resolve(dir, `.${path}`)
    if (file.startsWith(dir) && existsSync(file)) return readFile(file)
  }
  for (const origin of origins) {
    try {
      const res = await fetch(`${origin}${path}`, { signal: AbortSignal.timeout(20_000) })
      const type = res.headers.get("content-type") ?? ""
      if (res.ok && type.startsWith("image/")) return Buffer.from(await res.arrayBuffer())
    } catch {
      continue
    }
  }
  return null
}

type ProductImageRow = { id: string; url: string; rank?: number | null }

type ProductRow = {
  id: string
  handle?: string | null
  thumbnail?: string | null
  images?: Array<ProductImageRow | null> | null
  variants?: Array<{ thumbnail?: string | null } | null> | null
}

type RefreshOptions = {
  resolveLegacy: (url: string, handle: ProductRow["handle"]) => Promise<string | null>
  verifyUpload: (url: string, bytes: Buffer) => Promise<void>
  dryRun: boolean
}

export async function importCatalogImages(
  container: MedusaContainer,
  refresh?: RefreshOptions,
): Promise<{ products: number; files: number; failed: string[] }> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fileHosts = [process.env.MEDUSA_BACKEND_URL, process.env.CDN_BASE_URL]
    .map(hostOf)
    .filter((h): h is string => Boolean(h))
  const origins = storefrontOrigins()
  const allowedOrigins = [
    ...origins,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    ...(process.env.STOREFRONT_URL ? [new URL(process.env.STOREFRONT_URL).origin] : []),
  ]

  let products = 0
  let files = 0
  const failed: string[] = []
  const limit = 100
  const fields = ["id", "handle", "thumbnail", "images.id", "images.url", "images.rank"]
  if (refresh) fields.push("variants.thumbnail")
  for (let skip = 0; ; skip += limit) {
    const { data } = await query.graph({
      entity: "product",
      fields,
      pagination: { skip, take: limit, order: { id: "ASC" } },
    })
    for (const product of data as ProductRow[]) {
      const gallery = [...(product.images ?? [])]
        .filter((image): image is ProductImageRow => Boolean(image?.url))
        .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
      const urls = new Set(gallery.map(({ url }) => url))
      if (product.thumbnail) urls.add(product.thumbnail)
      for (const variant of product.variants ?? []) {
        if (variant?.thumbnail) urls.add(variant.thumbnail)
      }

      // Resolve and read every replacement first. If one file is missing, leave
      // the entire product as-is and let a later run retry it.
      const sources: Array<{ url: string; path: string; bytes: Buffer; ext: string }> = []
      for (const url of urls) {
        const path = refresh
          ? await refresh.resolveLegacy(url, product.handle)
          : storefrontImagePath(url, fileHosts, allowedOrigins)
        if (!path) continue
        const source = neutralCataloguePath(path, product.handle)
        const ext = source.split(".").pop()?.toLowerCase() ?? ""
        const bytes = MIME[ext] ? await loadImage(source, origins) : null
        if (!bytes) {
          failed.push(product.handle ?? product.id)
          sources.length = 0
          break
        }
        sources.push({ url, path: source, bytes, ext })
      }
      if (!sources.length) continue

      if (refresh?.dryRun) {
        logger.info(`catalog-images: ${product.handle ?? product.id} → ${sources.map((s) => basename(s.path)).join(", ")}`)
      } else {
        const { result } = await uploadFilesWorkflow(container).run({
          input: {
            files: sources.map((s) => ({
              filename: basename(s.path),
              mimeType: MIME[s.ext],
              content: s.bytes.toString("base64"),
              access: "public" as const,
            })),
          },
        })
        const moved = new Map(sources.map((s, i) => [s.url, result[i].url]))
        if (refresh) {
          await Promise.all(sources.map((s, i) => refresh.verifyUpload(result[i].url, s.bytes)))
          await repointCatalogPhotoReferences(container, product, moved)
        } else {
          const swap = (url: string) => moved.get(url) ?? url
          await updateProductsWorkflow(container).run({
            input: {
              selector: { id: product.id },
              update: {
                thumbnail: product.thumbnail ? swap(product.thumbnail) : undefined,
                // Keep image identities and their attached variant links intact.
                images: gallery.map(({ id, url }) => ({ id, url: swap(url) })),
              },
            },
          })
        }
      }
      files += sources.length
      products++
    }
    if (data.length < limit) break
  }

  if (products || failed.length || refresh) {
    logger.info(
      `catalog-images: ${refresh?.dryRun ? "would move" : "moved"} ${files} photo(s) for ${products} product(s) into file storage` +
        (failed.length ? `; will retry ${failed.join(", ")} (source not reachable from ${origins.join(", ") || "no storefront origin"})` : "")
    )
  }
  return { products, files, failed }
}
