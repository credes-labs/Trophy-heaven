"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { SiteNav, SiteNavMobile } from "./site-nav/site-nav"
import type { NavCategory } from "./site-nav/constants"
import { isHomePath } from "./site-chrome"

/**
 * Shared header. Homepage sits transparent over the burgundy hero; inner pages
 * keep a light surface with ink type. Overlay height is `--site-header-h`.
 */
export function SiteHeader({ categories }: { categories?: NavCategory[] }) {
  const pathname = usePathname()
  const home = isHomePath(pathname)
  const [overHero, setOverHero] = useState(home)

  useEffect(() => {
    if (!home) {
      setOverHero(false)
      return
    }
    const hero = document.querySelector("[data-home-hero]")
    if (!hero) {
      setOverHero(false)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => setOverHero(entry?.isIntersecting ?? false),
      { rootMargin: "-72px 0px 0px" }
    )
    observer.observe(hero)
    setOverHero(true)
    return () => observer.disconnect()
  }, [home, pathname])

  const tone = home && overHero ? "light" : "ink"

  return (
    <div
      data-site-header
      data-header-tone={tone}
      data-home-header={home ? "" : undefined}
      className="sticky top-0 z-40 h-0"
    >
      <div
        className={`pointer-events-none px-[4vw] py-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_[role=dialog]]:pointer-events-auto [&_[role=listbox]]:pointer-events-auto [&_[role=menu]]:pointer-events-auto ${
          tone === "light"
            ? "border-b border-[#F8F0DF]/25 bg-transparent"
            : "border-b border-[#331207]/10 bg-white/95"
        }`}
      >
        <div className="mx-auto hidden max-w-[1600px] lg:block">
          <header>
            <SiteNav categories={categories} tone={tone} />
          </header>
        </div>
        <div className="lg:hidden">
          <SiteNavMobile categories={categories} tone={tone} />
        </div>
      </div>
    </div>
  )
}
