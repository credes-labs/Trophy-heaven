import type { Metadata } from "next"
import { getImageProps } from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getProductByHandle, listProducts } from "@/lib/data/catalog"
import { ProductActions } from "@/components/features/catalog/product-actions"
import { ImageGallery } from "@/components/features/catalog/image-gallery"
import { ProductTabs } from "@/components/features/catalog/product-tabs"
import { RelatedProducts } from "@/components/features/catalog/related-products"
import { CATEGORIES, hrefForCategoryHandle, type CategoryKey } from "@/lib/category-config"
import { getReviewSummary } from "@/lib/reviews"
import { firstOptionSelection, selectedProductVariant, variantInStock } from "@/lib/product-filters"
import "./pdp.css"
import { getSiteUrl } from "@/lib/site-url"
import { localizeImageUrl, shareImages } from "@/lib/images"

export const revalidate = 300

/**
 * Empty list = no product pages at build time, but each one is rendered on its first
 * visit and then served from cache (revalidated every 5 minutes). Without this the
 * route ignores `revalidate` and re-renders on every request.
 */
export async function generateStaticParams() {
  return []
}

const BASE_URL = getSiteUrl()
const PUBLIC_MEDUSA_ORIGIN = URL.parse(process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "")?.origin

type Props = { params: Promise<{ handle: string }> }

function resolveCategory(product: {
  categories?: { id?: string; name?: string | null; handle?: string | null }[] | null
}) {
  const handles = (product.categories ?? [])
    .map((c) => c.handle?.toLowerCase() ?? "")
    .filter(Boolean)

  for (const key of Object.keys(CATEGORIES) as CategoryKey[]) {
    const cfg = CATEGORIES[key]
    if (handles.some((h) => h === cfg.slug || h.includes(cfg.slug) || cfg.slug.includes(h))) {
      return {
        ...cfg,
        key,
        categoryId: product.categories?.find((c) =>
          c.handle?.toLowerCase().includes(cfg.slug)
        )?.id,
      }
    }
  }

  if (handles.some((h) => h.includes("trophi"))) {
    return { ...CATEGORIES.trophies, key: "trophies" as const, categoryId: product.categories?.[0]?.id }
  }

  const first = product.categories?.[0]
  return {
    ...CATEGORIES.trophies,
    key: "trophies" as const,
    label: first?.name ?? CATEGORIES.trophies.label,
    href: first?.handle ? hrefForCategoryHandle(first.handle) : CATEGORIES.trophies.href,
    categoryId: first?.id,
  }
}

function productExcerpt(description: string | null | undefined, maxChars = 220) {
  if (!description) return null
  const collapsed = description.replace(/\s+/g, " ").trim()
  if (!collapsed) return null
  if (collapsed.length <= maxChars) return collapsed
  const clipped = collapsed.slice(0, maxChars)
  const lastSpace = clipped.lastIndexOf(" ")
  return `${clipped.slice(0, lastSpace > 140 ? lastSpace : maxChars)}…`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const product = await getProductByHandle(handle).catch(() => null)
  if (!product) return { title: "Product" }
  const description = productExcerpt(product.description, 160) ?? undefined
  const path = `/products/${encodeURIComponent(handle)}`
  return {
    title: product.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: product.title,
      description,
      url: path,
      images: shareImages(product.thumbnail),
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params
  const product = await getProductByHandle(handle).catch(() => null)
  if (!product) notFound()

  const category = resolveCategory(product)
  const excerpt = productExcerpt(product.description)

  const related = await listProducts({
    categoryId: category.categoryId,
    limit: 8,
  })
    .then((r) => r.products.filter((p) => p.id !== product.id).slice(0, 4))
    .catch(() => [] as Awaited<ReturnType<typeof listProducts>>["products"])

  const fallbackRelated =
    related.length >= 2
      ? related
      : await listProducts({ limit: 8 })
          .then((r) => r.products.filter((p) => p.id !== product.id).slice(0, 4))
          .catch(() => related)

  const galleryImages = [
    ...(product.thumbnail
      ? [{ id: "thumb", url: product.thumbnail, alt: product.title }]
      : []),
    ...(product.images ?? [])
      .filter((img) => img.url !== product.thumbnail)
      .map((img) => ({ id: img.id, url: img.url, alt: product.title })),
  ]

  const reviewSummary = await getReviewSummary(product.id)
  const summary = reviewSummary && reviewSummary.count > 0 ? reviewSummary : null
  const productUrl = `${BASE_URL}/products/${encodeURIComponent(handle)}`
  const variants = product.variants ?? []
  const initialVariant = selectedProductVariant(
    product,
    firstOptionSelection(product.options ?? [], variants)
  )
  const price = initialVariant?.calculated_price
  const offers =
    initialVariant && price?.calculated_amount != null && price.currency_code
      ? {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: price.currency_code.toUpperCase(),
          price: price.calculated_amount,
          availability: `https://schema.org/${variantInStock(initialVariant) ? "InStock" : "OutOfStock"}`,
          seller: { "@type": "Organization", name: "Trophy Heaven" },
        }
      : undefined
  const productImages = galleryImages.flatMap(({ url }) => {
    const image = url ? URL.parse(localizeImageUrl(url), BASE_URL) : null
    if (!image || (image.protocol !== "https:" && image.protocol !== "http:")) return []
    // The API host uses noindex for uploads. Use the public storefront image
    // optimizer for the same product photos customers see in the gallery.
    if (image.origin !== PUBLIC_MEDUSA_ORIGIN) return [image.href]
    const { props } = getImageProps({ src: image.href, alt: product.title, width: 640, height: 640 })
    return [new URL(props.src, BASE_URL).href]
  })

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    url: productUrl,
    description: product.description ?? undefined,
    image: [...new Set(productImages)],
    brand: { "@type": "Brand", name: "Trophy Heaven" },
    sku: initialVariant?.sku || undefined,
    offers,
    ...(summary
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: summary.average_rating,
            reviewCount: summary.count,
          },
        }
      : {}),
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: category.label,
        item: `${BASE_URL}${category.href}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: productUrl,
      },
    ],
  }

  return (
    <div className="pdp-page under-site-header">
      <div className="pdp-shell">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
        />

        <nav aria-label="Breadcrumb">
          <ol className="pdp-breadcrumb">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={category.href}>{category.label}</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">
              {product.title}
            </li>
          </ol>
        </nav>

        <div className="pdp-hero">
          <div className="min-w-0">
            <ImageGallery images={galleryImages} title={product.title} />
          </div>

          <div className="min-w-0">
            <h1 className="pdp-title">{product.title}</h1>

            <p className="pdp-rating">
              <span className="inline-flex items-center gap-0.5" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = Boolean(summary && i < Math.round(summary.average_rating))
                  return (
                    <svg
                      key={i}
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill={filled ? "#131111" : "none"}
                      stroke="#131111"
                      strokeWidth="1.5"
                      strokeOpacity={filled ? 1 : 0.25}
                      aria-hidden
                    >
                      <path d="M12 3.2 14.6 9l6.4.7-4.8 4.3 1.4 6.3L12 17.2 6.4 20.3l1.4-6.3L3 9.7 9.4 9z" />
                    </svg>
                  )
                })}
              </span>
              {summary ? (
                <a href="#reviews">
                  {summary.count} Rating{summary.count === 1 ? "" : "s"}
                  <span aria-hidden> | </span>
                  Add your rating
                </a>
              ) : (
                <a href="#reviews">Add your rating</a>
              )}
            </p>

            {excerpt ? <p className="pdp-excerpt">{excerpt}</p> : null}

            <div className="mt-[1.5em]">
              <ProductActions product={product} />
            </div>
          </div>
        </div>

        <ProductTabs product={product} />

        <RelatedProducts
          products={fallbackRelated}
          categoryLabel={category.label}
          categoryHref={category.href}
        />
      </div>
    </div>
  )
}
