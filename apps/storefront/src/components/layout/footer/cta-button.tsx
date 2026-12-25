import Link from "next/link"

import { FOOTER_CTA_HREF, FOOTER_CTA_LABEL } from "./constants"

export function CtaButton() {
  return (
    <Link
      href={FOOTER_CTA_HREF}
      className="inline-flex h-[3.25rem] items-center justify-center rounded-[7px] bg-maroon px-6 font-outfit text-[15px] leading-none font-medium tracking-[-0.02em] text-[#F6EFE4] transition-colors hover:bg-[#8A2D25]"
    >
      {FOOTER_CTA_LABEL}
    </Link>
  )
}
