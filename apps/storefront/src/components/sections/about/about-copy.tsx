import Link from "next/link"

import { ABOUT_BODY, ABOUT_CTA_HREF, ABOUT_CTA_LABEL } from "./constants"

export function AboutCopy() {
  return (
    <div className="flex w-full max-w-[27.3125em] flex-col items-start gap-[1.5em]">
      <div className="flex flex-col gap-[2.5em]">
        {ABOUT_BODY.map((paragraph) => (
          <p
            key={paragraph.slice(0, 24)}
            className="m-0 font-outfit text-[1em] leading-[1.4] font-normal tracking-[-0.02em] text-pretty text-[#331207]"
          >
            {paragraph}
          </p>
        ))}
      </div>
      <Link
        href={ABOUT_CTA_HREF}
        className="inline-flex h-[3.25rem] items-center justify-center rounded-[7px] bg-maroon px-6 font-outfit text-[15px] font-medium text-[#F6EFE4] no-underline transition-colors hover:bg-[#8A2D25]"
      >
        {ABOUT_CTA_LABEL}
      </Link>
    </div>
  )
}
