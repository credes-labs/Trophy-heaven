import Image from "next/image"
import Link from "next/link"
import { Emblem } from "@/components/brand/emblem"
import { SectionEyebrow, TextCta } from "@/components/sections/_editorial"
import { CUTOUTS, HOME_CATEGORIES } from "./constants"

/** Category tiles share the quieter 4/5 catalogue module. */
export function HomeCategories() {
  return (
    <section aria-labelledby="categories-heading" className="bg-white text-[#331207]">
      <div className="mx-auto w-full max-w-[90em] px-[clamp(1.25rem,2.78vw,2.5em)] py-[clamp(3rem,6vw,5em)]">
        <SectionEyebrow>categories</SectionEyebrow>
        <div className="mt-2 mb-[clamp(1.75em,3.5vw,3em)] flex flex-col gap-[1em] sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="categories-heading"
            className="m-0 font-outfit text-[clamp(1.75em,4vw,3em)] leading-[1.15] font-normal tracking-[-0.03em] text-balance"
          >
            Browse by discipline.
          </h2>
          <TextCta href="/shop">View all</TextCta>
        </div>

        <ul className="m-0 grid list-none grid-cols-2 gap-[1.25em] p-0 lg:grid-cols-4">
          {HOME_CATEGORIES.map((cat) => {
            const cut = cat.cutout ? CUTOUTS[cat.cutout] : null
            return (
              <li key={cat.label}>
                <Link
                  href={cat.href}
                  className="group block no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden stage-tile">
                    {cut ? (
                      <Image
                        src={cut.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 22vw, 48vw"
                        className="object-contain p-[8%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="flex h-full flex-col items-center justify-center gap-3 text-center">
                        <Emblem className="w-[clamp(4rem,9vw,8rem)] text-maroon" />
                        <span className="text-[11px] font-semibold tracking-[0.04em] text-gold-dark uppercase">
                          Open the studio →
                        </span>
                      </span>
                    )}
                  </div>
                  <p className="mt-[0.85em] m-0 font-outfit text-[1em] leading-[1.3] tracking-[-0.02em] text-[#331207]">
                    {cat.label}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
