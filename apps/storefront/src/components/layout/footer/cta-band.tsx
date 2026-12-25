import Image from "next/image"

import { CtaButton } from "./cta-button"
import { FOOTER_BODY, FOOTER_HEADLINE, FOOTER_ORBIT } from "./constants"

const PHOTO_LABEL = `Pieces from the collection: ${[...new Set(FOOTER_ORBIT.map((item) => item.alt))].join("; ")}`

/** Still photo row — revolving orbit replaced so the footer stays quiet. */
export function CtaBand() {
  return (
    <section
      aria-labelledby="footer-cta-heading"
      className="grid w-full items-center gap-8 px-[clamp(1.25rem,2.78vw,2.5em)] pt-[clamp(2rem,2.92vw,2.625em)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12"
    >
      <h2 id="footer-cta-heading" className="sr-only">
        {FOOTER_HEADLINE}
      </h2>

      <ul
        aria-label={PHOTO_LABEL}
        className="m-0 flex list-none items-end justify-center gap-[2%] p-0"
      >
        {FOOTER_ORBIT.map((item) => (
          <li key={item.src} className="relative h-[9rem] max-w-[18%] flex-1 sm:h-[12rem] lg:h-[14rem]">
            <Image
              src={item.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 15vw, 18vw"
              className="object-contain object-bottom"
            />
          </li>
        ))}
      </ul>

      <div className="flex max-w-[34.75em] flex-col items-start gap-[1.5em]">
        <p className="m-0 font-outfit text-[clamp(1.125rem,4vw,1.75em)] leading-[1.4] font-normal tracking-[-0.03em] text-[#6B635C] lg:text-[1.75em]">
          {FOOTER_BODY}
        </p>
        <CtaButton />
      </div>
    </section>
  )
}
