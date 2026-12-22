import Image from "next/image"
import Link from "next/link"
import { SiteNavPoster } from "@/components/layout/site-nav/site-nav"
import type { NavCategory } from "@/components/layout/site-nav/constants"
import { Wordmark } from "@/components/brand/wordmark"
import {
  HERO_CTA,
  HERO_CTA_HREF,
  HERO_CTA_SECONDARY,
  HERO_CTA_SECONDARY_HREF,
  HERO_TROPHIES,
} from "./constants"

const linkClass =
  "inline-flex min-h-12 items-center justify-center px-4 py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon sm:px-6"

/**
 * The home poster pairs the original outlined wordmark with a still life of the
 * workshop's own awards. Inner pages use the regular site chrome.
 */
export function PosterHero({ categories }: { categories: NavCategory[] }) {
  return (
    <section
      data-poster-hero
      data-home-hero
      aria-labelledby="home-hero-title"
      className="relative isolate bg-background text-foreground"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-10 lg:pt-4">
        <div className="hidden lg:block">
          <SiteNavPoster categories={categories} />
        </div>
        <div aria-hidden className="h-16 lg:hidden" />

        <div className="grid gap-y-6 border-y border-maroon/15 pt-5 pb-7 sm:gap-y-8 sm:pt-7 lg:grid-cols-[1.02fr_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-[5vw] lg:py-10">
          <div className="self-end lg:col-start-1 lg:row-start-1">
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-gold-dark uppercase sm:mb-5">
              Trophies · Awards · Plaques
            </p>
            <Wordmark title="Trophy Heaven" className="w-full max-w-[42rem] text-maroon select-none" />
          </div>
          <div
            aria-hidden
            className="relative flex h-[clamp(12.5rem,62vw,24rem)] flex-col justify-end rounded-sm border border-maroon/10 bg-[radial-gradient(ellipse_at_50%_42%,white_22%,var(--color-ivory)_100%)] px-4 pt-6 pb-3.5 sm:px-7 sm:pb-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[clamp(25rem,39vw,36rem)]"
          >
            <div className="flex h-[92%] items-end justify-center gap-1 pb-3 sm:gap-3 sm:pb-5 lg:gap-5">
              {HERO_TROPHIES.map((trophy, index) => (
                <div key={trophy.src} className="flex min-w-0 items-end" style={{ height: trophy.height }}>
                  <Image
                    src={trophy.src}
                    alt=""
                    width={trophy.width}
                    height={trophy.intrinsicHeight}
                    loading="eager"
                    fetchPriority={index === 1 ? "high" : "auto"}
                    sizes="(min-width: 1024px) 13vw, (min-width: 640px) 19vw, 27vw"
                    className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_8px_9px_rgba(51,18,7,0.19)]"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between gap-2 border-t border-maroon/15 pt-2.5 text-[0.625rem] font-semibold tracking-[0.16em] text-gold-dark uppercase sm:text-xs">
              <span>From the collection</span>
              <span>01 — 03</span>
            </div>
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:pb-4">
            <h1 id="home-hero-title" className="m-0 text-[clamp(1.65rem,3vw,2.75rem)] font-semibold leading-[1.1] tracking-tight text-maroon">
              Trophies designed for recognition.
            </h1>
            <p className="mt-2 max-w-[34ch] text-base leading-snug text-foreground/80 sm:mt-3 sm:text-lg">
              Crystal, metal and hardwood awards, made to mark the moment and engraved to make it yours.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 lg:mt-6">
              <Link href={HERO_CTA_HREF} className={`${linkClass} bg-maroon text-white hover:bg-accent`}>
                {HERO_CTA}
              </Link>
              <Link href={HERO_CTA_SECONDARY_HREF} className={`${linkClass} border border-maroon/30 text-maroon hover:bg-ivory`}>
                {HERO_CTA_SECONDARY}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
