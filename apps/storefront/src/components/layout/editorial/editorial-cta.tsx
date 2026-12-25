import Link from "next/link"
import { cn } from "@/lib/utils"

const ctaClass =
  "inline-flex h-[3.25rem] w-auto max-w-full shrink-0 items-center justify-center rounded-[7px] bg-maroon px-6 font-outfit text-[15px] leading-none font-medium tracking-[-0.02em] text-[#F6EFE4] transition-colors hover:bg-[#8A2D25] disabled:opacity-50"

export function EditorialCtaLink({
  href,
  children,
  className,
}: {
  href: string
  children: string
  className?: string
}) {
  return (
    <Link href={href} className={cn(ctaClass, className)}>
      {children}
    </Link>
  )
}

export function EditorialCtaButton({
  children,
  className,
  type = "submit",
  disabled,
  onClick,
}: {
  children: string
  className?: string
  type?: "button" | "submit"
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(ctaClass, "cursor-pointer border-0", className)}
    >
      {children}
    </button>
  )
}

export function EditorialTextLink({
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
        "inline-flex min-h-6 items-center font-outfit text-[1.25em] leading-[1.25em] font-normal tracking-[-0.02em] text-[#331207] uppercase underline underline-offset-[0.15em] transition-opacity hover:opacity-70",
        className
      )}
    >
      {children}
    </Link>
  )
}

export const editorialFieldClass =
  "mt-[0.5em] h-12 w-full rounded-none border-0 border-b border-[#331207]/20 bg-transparent px-0 font-outfit text-[1em] leading-[1.4] font-normal tracking-[-0.02em] text-[#331207] placeholder:text-[#6B635C] focus:border-[#331207] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#331207]"

export const editorialLabelClass =
  "block font-outfit text-[0.875em] leading-[1.25em] font-normal tracking-[-0.02em] text-[#331207] uppercase"
