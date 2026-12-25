import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Emblem } from "@/components/brand/emblem"
import {
  HERO_COPY,
  HERO_CTA,
  HERO_CTA_HREF,
  HERO_CTA_SECONDARY,
  HERO_CTA_SECONDARY_HREF,
  HERO_EYEBROW,
  HERO_HEADLINE,
  HERO_HEADLINE_LINES,
} from "./constants"
import { HeroTrophy } from "./hero-trophy"

/**
 * Full-viewport homepage hero on the burgundy studio. The shared site header
 * sits over this surface; later homepage sections start below the fold.
 */
export function PosterHero() {
  return (
    <section
      data-poster-hero
      data-home-hero
      aria-labelledby="home-hero-title"
      className="hero-studio relative isolate min-h-[100svh] overflow-hidden text-[#F8F0DF]"
    >
      <Image
        src="/images/hero/hero-velvet-drapes.webp"
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        className="pointer-events-none z-0 object-cover opacity-100 max-lg:opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-[16%] right-[-2%] z-0 w-[min(48vw,34rem)] text-[#F8F0DF] opacity-[0.045] lg:right-[8%]"
      >
        <Emblem className="w-full" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1600px] grid-cols-1 items-center gap-4 px-[6vw] pt-[4.75rem] pb-6 lg:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] lg:items-end lg:gap-4 lg:px-[6.5vw] lg:pt-[5.25rem] lg:pb-[7vh]">
        <div className="hero-copy order-2 self-center lg:order-1 lg:mb-[6vh] lg:self-center">
          <p className="mb-3 text-[12px] font-medium tracking-[0.2em] text-[#D9B46C] uppercase sm:mb-4 sm:text-[13px]">
            {HERO_EYEBROW}
          </p>
          <h1
            id="home-hero-title"
            aria-label={HERO_HEADLINE}
            className="m-0 font-[family-name:var(--font-editorial)] text-[clamp(2.25rem,9vw,3rem)] leading-[1.02] font-normal tracking-[-0.02em] text-[#F8F0DF] lg:text-[clamp(3rem,4.7vw,4.75rem)] lg:leading-[0.98]"
          >
            <span className="lg:whitespace-nowrap">{HERO_HEADLINE_LINES[0]}</span>{" "}
            <br />
            {HERO_HEADLINE_LINES[1]}
          </h1>
          <p className="mt-4 max-w-[31.25rem] text-[1.0625rem] leading-[1.5] text-[#E4D5CF] sm:mt-5 sm:text-[1.125rem] lg:text-[1.1875rem]">
            {HERO_COPY}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={HERO_CTA_HREF}
              className="inline-flex h-[3.25rem] items-center justify-center gap-2 rounded-[7px] bg-[#F8F0DF] px-6 text-[15px] font-medium text-[#481D1B] transition-colors hover:bg-[#efe4cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F0DF]"
            >
              {HERO_CTA}
              <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
            </Link>
            <Link
              href={HERO_CTA_SECONDARY_HREF}
              className="inline-flex h-[3.25rem] items-center justify-center gap-2 rounded-[7px] border border-[#F8F0DF]/70 bg-transparent px-6 text-[15px] font-medium text-[#F8F0DF] transition-colors hover:bg-[#F8F0DF]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F0DF]"
            >
              {HERO_CTA_SECONDARY}
              <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        </div>

        <div className="relative order-1 flex items-end justify-center lg:order-2 lg:h-[78svh] lg:items-end">
          <HeroTrophy />
        </div>
      </div>
    </section>
  )
}
