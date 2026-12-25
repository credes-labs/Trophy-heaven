"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { SectionEyebrow, TextCta } from "@/components/sections/_editorial"
import {
  ALL_PIECES,
  CUTOUTS,
  EDITION_PRODUCTS,
  EDITION_SORTS,
  EDITIONS_HEADLINE,
  editionFilters,
  withLiveDetails,
  type EditionProduct,
  type EditionSortId,
  type LiveEdition,
} from "./constants"

/**
 * Filterable 4/5 catalogue grid. `live` carries the admin's current names and
 * prices for the coded tiles.
 */
export function SelectedEditions({
  live,
}: {
  live?: Readonly<Record<string, LiveEdition>> | null
}) {
  const [filter, setFilter] = useState(ALL_PIECES)
  const [sort, setSort] = useState<EditionSortId>("featured")

  const products = useMemo(() => withLiveDetails(EDITION_PRODUCTS, live), [live])
  const filters = useMemo(() => editionFilters(products), [products])

  const items = useMemo(() => {
    const list = products.filter((p) => filter === ALL_PIECES || p.category === filter)
    if (sort === "price-asc") return [...list].sort((a, b) => a.amount - b.amount)
    if (sort === "price-desc") return [...list].sort((a, b) => b.amount - a.amount)
    return list
  }, [products, filter, sort])

  return (
    <section aria-labelledby="editions-heading" className="bg-white text-[#331207]">
      <div className="mx-auto w-full max-w-[90em] px-[clamp(1.25rem,2.78vw,2.5em)] pb-[clamp(3rem,6vw,5em)]">
        <SectionEyebrow>selected editions</SectionEyebrow>
        <div className="mt-2 mb-[clamp(1.75em,3.5vw,3em)] flex flex-col gap-[1em] sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="editions-heading"
            className="m-0 font-outfit text-[clamp(1.75em,4vw,3em)] leading-[1.15] font-normal tracking-[-0.03em] text-balance"
          >
            {EDITIONS_HEADLINE}.
          </h2>
          <TextCta href="/shop">View all</TextCta>
        </div>

        <div className="mb-[clamp(1.75em,3.5vw,3em)] flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <ul
            aria-label="Filter pieces"
            className="m-0 flex list-none flex-wrap items-center p-0 text-[15px]"
          >
            {filters.map((f, i) => (
              <li key={f} className="flex items-center">
                {i > 0 ? (
                  <span aria-hidden className="px-1.5 text-[#6B635C]">
                    /
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={`inline-flex min-h-6 items-center transition-colors focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#331207] ${
                    filter === f ? "text-[#331207]" : "text-[#331207]/70 hover:text-[#331207]"
                  }`}
                >
                  {f}
                </button>
              </li>
            ))}
          </ul>
          <label className="relative ml-auto flex items-center text-[15px]">
            <span className="sr-only">Sort pieces</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as EditionSortId)}
              className="min-h-6 cursor-pointer appearance-none bg-transparent pr-6 text-right focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#331207]"
            >
              {EDITION_SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-0 size-4" strokeWidth={2} />
          </label>
        </div>

        {items.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-2 gap-[1.25em] p-0 lg:grid-cols-4">
            {items.map((product) => (
              <li key={product.id}>
                <EditionTile product={product} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

function EditionTile({ product }: { product: EditionProduct }) {
  const cut = CUTOUTS[product.id]
  return (
    <Link
      href={product.href}
      className="group block no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden stage-tile">
        <Image
          src={cut.src}
          alt={product.alt}
          fill
          sizes="(min-width: 1024px) 22vw, 48vw"
          className="object-contain p-[8%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <p className="mt-[0.85em] m-0 font-outfit text-[1em] leading-[1.3] tracking-[-0.02em] text-[#331207]">
        {product.name}
      </p>
      <p className="mt-[0.25em] m-0 font-outfit text-[0.875em] text-[#331207]/65 tabular-nums">
        {product.price}
      </p>
    </Link>
  )
}
