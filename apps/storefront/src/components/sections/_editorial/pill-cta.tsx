import Link from "next/link"
import { cn } from "@/lib/utils"

const lightOnDark =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-[7px] bg-[#F8F0DF] px-6 py-3 font-outfit text-[15px] leading-5 font-medium tracking-[-0.02em] text-[#481D1B] transition-colors hover:bg-[#efe4cc] sm:h-[3.25rem]"

const darkOnCream =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-[7px] bg-maroon px-6 py-3 font-outfit text-[15px] leading-5 font-medium tracking-[-0.02em] text-[#F6EFE4] transition-colors hover:bg-[#8A2D25] sm:h-[3.25rem]"

/** Homepage CTA — 7px maroon on light surfaces, cream on dark. */
export function PillCta({
  href,
  children,
  variant = "light",
  className,
}: {
  href: string
  children: string
  variant?: "light" | "dark"
  className?: string
}) {
  const isLight = variant === "light"
  return (
    <Link href={href} className={cn(isLight ? lightOnDark : darkOnCream, "w-full sm:w-auto", className)}>
      {children}
    </Link>
  )
}

export function TextCta({
  href,
  children,
  className,
}: {
  href: string
  children: string
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-6 items-center font-outfit text-[1.125em] leading-[1.25em] font-normal tracking-[-0.02em] text-current underline underline-offset-[0.15em] transition-opacity hover:opacity-70",
        className
      )}
    >
      {children}
    </Link>
  )
}
