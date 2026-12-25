"use client"

import { useState } from "react"

import { SectionEyebrow } from "@/components/sections/_editorial"
import { CategoryStage } from "./category-stage"
import { PRODUCTS_BY_TAB, type ProductTabId } from "./constants"
import { ProductRail } from "./product-rail"
import { ProductTabs } from "./product-tabs"

export function ProductsCategoriesSection() {
  const [tab, setTab] = useState<ProductTabId>("new-arrivals")
  const products = PRODUCTS_BY_TAB[tab]

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="scroll-mt-[7rem] overflow-x-clip bg-white font-outfit text-[#331207] lg:[font-size:min(1rem,calc(100vw/90))]"
    >
      <div className="mx-auto w-full max-w-[90em] px-[clamp(1.25rem,2.78vw,2.5em)] pt-[clamp(2.5rem,4.72vw,4.25em)] pb-[clamp(3rem,6vw,5em)]">
        <SectionEyebrow>products</SectionEyebrow>
        <h2
          id="products-heading"
          className="mt-2 m-0 font-outfit text-[clamp(1.75em,4vw,3em)] leading-[1.15] font-normal tracking-[-0.03em] text-balance"
        >
          From the workshop.
        </h2>
        <ProductTabs active={tab} onChange={setTab} />
        <ProductRail products={products} />
        <CategoryStage />
      </div>
    </section>
  )
}
