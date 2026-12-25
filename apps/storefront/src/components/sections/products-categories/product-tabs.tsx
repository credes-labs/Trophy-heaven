"use client"

import { PRODUCT_TABS, type ProductTabId } from "./constants"

type Props = {
  active: ProductTabId
  onChange: (id: ProductTabId) => void
}

export function ProductTabs({ active, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Product collections"
      className="mt-[1.125em] flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      {PRODUCT_TABS.map((tab, i) => {
        const isActive = tab.id === active
        return (
          <span key={tab.id} className="inline-flex items-center">
            {i > 0 ? (
              <span aria-hidden className="mr-4 text-[#6B635C]">
                /
              </span>
            ) : null}
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              id={`product-tab-${tab.id}`}
              className={`inline-flex min-h-6 cursor-pointer border-0 bg-transparent p-0 font-outfit text-[15px] leading-none tracking-[-0.02em] ${
                isActive ? "text-[#331207]" : "text-[#331207]/70 hover:text-[#331207]"
              }`}
              onClick={() => onChange(tab.id)}
            >
              {tab.label}
            </button>
          </span>
        )
      })}
    </div>
  )
}
