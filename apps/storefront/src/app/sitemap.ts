import type { MetadataRoute } from "next"
import { listPosts } from "@/lib/blog"
import { hrefForCategoryHandle } from "@/lib/category-config"
import { medusa } from "@/lib/medusa"
import { getSiteUrl } from "@/lib/site-url"

export const revalidate = 300

const baseUrl = getSiteUrl()
const pageSize = 50
const publicPaths = [
  "/",
  "/shop",
  "/trophies",
  "/customize",
  "/blog",
  "/about",
  "/faq",
  "/contact",
  "/shipping-returns",
  "/gift-cards",
  "/terms",
  "/privacy",
  "/corporate",
  "/corporate/quote",
  "/corporate/bulk",
  "/press",
  "/careers",
  "/trade",
  "/guides/size",
  "/guides/care",
  "/guides/customization",
  "/sitemap",
]

async function collectPages<T>(
  readPage: (offset: number) => Promise<{ entries: T[]; count: number }>
): Promise<T[]> {
  const all: T[] = []
  while (true) {
    const { entries, count } = await readPage(all.length)
    all.push(...entries)
    if (!entries.length || all.length >= count) return all
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // CI can build without Medusa. A failure in one source still leaves the other URLs available.
  const [products, categories, posts] = await Promise.all([
    collectPages(async (offset) => {
      const { products, count } = await medusa.store.product.list({
        fields: "id,handle,updated_at",
        order: "id",
        limit: pageSize,
        offset,
      })
      return { entries: products, count }
    }).catch(() => []),
    collectPages(async (offset) => {
      const { product_categories, count } = await medusa.store.category.list({
        fields: "id,handle",
        order: "id",
        limit: pageSize,
        offset,
      })
      return { entries: product_categories, count }
    }).catch(() => []),
    collectPages(async (offset) => {
      const { posts, count } = await listPosts({ limit: pageSize, offset })
      return { entries: posts, count }
    }).catch(() => []),
  ])

  const paths = new Set([
    ...publicPaths,
    ...categories.map((category) => hrefForCategoryHandle(category.handle)),
    ...posts.map((post) => `/blog/${encodeURIComponent(post.slug)}`),
  ])

  return [
    ...Array.from(paths, (path) => ({ url: `${baseUrl}${path}` })),
    ...products.map((product) => ({
      url: `${baseUrl}/products/${encodeURIComponent(product.handle)}`,
      lastModified: product.updated_at ?? undefined,
    })),
  ]
}
