import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getCategoryByHandle, listProducts } from "@/lib/data/catalog"
import { ProductCard } from "@/components/features/catalog/product-card"
import { categoryKeyFromHandle, CATEGORY_CONFIG, hrefForCategoryHandle } from "@/lib/category-config"
import { sortProducts } from "@/lib/product-filters"

export const revalidate = 300

type Props = {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ page?: string; order?: string }>
}

function categoryPageNumber(page?: string): number {
  const number = Number(page)
  return Number.isSafeInteger(number) && number > 1 ? number : 1
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { page, order }] = await Promise.all([params, searchParams])
  const category = await getCategoryByHandle(slug[slug.length - 1])
  if (!category) return { title: "Category" }
  const path = hrefForCategoryHandle(category.handle)
  const currentPage = categoryPageNumber(page)
  return {
    title: category.name,
    description: category.description ?? `Shop ${category.name} at Trophy Heaven.`,
    alternates: { canonical: currentPage > 1 ? `${path}?page=${currentPage}` : path },
    ...(order && order !== "-created_at" ? { robots: { index: false, follow: false } } : {}),
  }
}

const PAGE_SIZE = 12

const SORT_OPTIONS = [
  { label: "Newest", value: "-created_at" },
  { label: "Price: Low to High", value: "variants.calculated_price" },
  { label: "Price: High to Low", value: "-variants.calculated_price" },
]

export default async function CategoryCatchAllPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { page = "1", order = "-created_at" } = await searchParams
  const handle = slug[slug.length - 1]

  const category = await getCategoryByHandle(handle).catch(() => null)
  if (!category) notFound()

  const currentPage = categoryPageNumber(page)
  const path = hrefForCategoryHandle(category.handle)
  const categoryIds = [
    category.id,
    ...(category.category_children?.map((c) => c.id) ?? []),
  ]
  // Calculated price is not a store column; ordering by it 500s and empties the page.
  const priceSort =
    order === "variants.calculated_price"
      ? "price_asc"
      : order === "-variants.calculated_price"
        ? "price_desc"
        : null
  const { products: listed, count } = await listProducts({
    categoryIds,
    limit: PAGE_SIZE,
    offset: (currentPage - 1) * PAGE_SIZE,
    order: priceSort ? "-created_at" : order,
  }).catch(() => ({ products: [], count: 0 }))
  const products = priceSort ? sortProducts(listed, priceSort) : listed

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))
  const accent = categoryKeyFromHandle(category.handle ?? handle)
  const accentToken = accent ? CATEGORY_CONFIG[accent].accent : undefined

  return (
    <div className="mx-auto max-w-7xl bg-white px-4 py-5 font-outfit sm:py-10 text-[#331207]">
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-[#6B635C]">
        <Link href="/" className="hover:text-[#331207]">
          Home
        </Link>{" "}
        / <span className="text-[#331207]">{category.name}</span>
      </nav>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
        <div>
          <h1 className="font-outfit text-3xl font-semibold text-balance text-[#331207]">{category.name}</h1>
          {category.description && (
            <p className="mt-1 max-w-2xl text-pretty text-[#6B635C]">{category.description}</p>
          )}
        </div>
        <form className="flex w-full items-center gap-2 sm:w-auto">
          <label htmlFor="order" className="text-sm text-[#6B635C]">
            Sort
          </label>
          <select
            id="order"
            name="order"
            defaultValue={order}
            className="h-10 min-w-0 flex-1 rounded-[0.125em] border border-[#331207]/15 bg-white px-3 font-outfit text-sm text-[#331207] sm:flex-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border-0 bg-maroon px-5 text-sm font-medium text-[#F6EFE4] hover:bg-[#8A2D25]">Apply</button>
        </form>
      </div>

      {category.category_children?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {category.category_children.map((child) => (
            <Link
              key={child.id}
              href={hrefForCategoryHandle(child.handle)}
              className="rounded-[var(--radius-control)] border border-[#331207]/15 px-3 py-1 font-sans text-xs text-[#331207] hover:bg-white"
            >
              {child.name}
            </Link>
          ))}
        </div>
      ) : null}

      {products.length ? (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} accent={accentToken} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={`${path}?page=${n}${order === "-created_at" ? "" : `&order=${encodeURIComponent(order)}`}`}
                  className={`inline-flex h-11 min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[#331207]/15 px-3 font-sans text-sm ${
                    n === currentPage ? "bg-maroon text-[#F6EFE4]" : "text-[#6B635C] hover:text-[#331207]"
                  }`}
                >
                  {n}
                </Link>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="mt-10 text-pretty text-[#6B635C]">No products in this category yet.</p>
      )}
    </div>
  )
}
