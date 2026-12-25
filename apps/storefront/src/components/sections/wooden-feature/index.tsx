import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionEyebrow } from "@/components/sections/_editorial"
import { BRAND } from "@/lib/brand-facts"

/** Placed in code; names and photos match products in the Wooden category. */
const PIECES = [
  {
    handle: "ivory-crest-frame-with-crystal-award",
    name: "Ivory Crest Frame with Crystal Award",
    src: "/images/cutouts/gold/ivory-crest-frame-with-crystal-award.webp",
    width: 305,
    height: 321,
  },
  {
    handle: "rosewood-ring-memento",
    name: "Rosewood Ring Memento",
    src: "/images/cutouts/gold/rosewood-ring-memento.webp",
    width: 369,
    height: 432,
  },
  {
    handle: "twin-pillar-citation-stand",
    name: "Twin Pillar Citation Stand",
    src: "/images/cutouts/gold/twin-pillar-citation-stand.webp",
    width: 257,
    height: 345,
  },
] as const

/** Still maroon workshop band. The scrolling line is gone. */
export function WoodenFeatureSection() {
  return (
    <section
      aria-labelledby="wooden-feature-heading"
      className="bg-maroon-deep font-outfit text-[#F6EFE4]"
    >
      <div className="mx-auto w-full max-w-[90em] px-[clamp(1.25rem,2.78vw,2.5em)] py-[clamp(3rem,6vw,5em)]">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionEyebrow className="[--eyebrow-color:var(--color-gold-soft)]">
              wooden collection
            </SectionEyebrow>
            <h2
              id="wooden-feature-heading"
              className="mt-2 mb-6 m-0 font-outfit text-[clamp(1.75em,4vw,3em)] leading-[1.15] font-normal tracking-[-0.03em] text-balance"
            >
              Made to be remembered.
            </h2>
            <p className="mb-8 max-w-[34em] text-[1.125em] leading-[1.5] text-[#F6EFE4]/80">
              Rosewood, walnut and gilt, shaped in our {BRAND.city} workshop. Mementos, citation
              plaques and shields in every size from a desk piece to a stage award, each ready for
              an engraved name, logo or citation.
            </p>
            <Link
              href="/categories/trophies/wooden"
              className="inline-flex h-[3.25rem] items-center justify-center gap-2 rounded-[7px] bg-[#F8F0DF] px-6 text-[15px] font-medium text-[#481D1B] transition-colors hover:bg-[#efe4cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
            >
              View the wooden collection
              <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
          <Image
            src="/images/brand/winner-cup-cutout.webp"
            alt="A winner smiling as he lifts a gold cup"
            width={918}
            height={874}
            sizes="(min-width: 1024px) 44vw, 100vw"
            className="h-auto w-full object-contain"
          />
        </div>
        <ul className="mt-12 m-0 grid list-none grid-cols-3 gap-4 p-0">
          {PIECES.map((piece) => (
            <li key={piece.handle}>
              <Link
                href={`/products/${piece.handle}`}
                aria-label={piece.name}
                className="group flex aspect-[4/5] items-center justify-center bg-white/5 p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-soft"
              >
                <Image
                  src={piece.src}
                  alt=""
                  width={piece.width}
                  height={piece.height}
                  sizes="(min-width: 1024px) 28vw, 30vw"
                  className="h-full w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
