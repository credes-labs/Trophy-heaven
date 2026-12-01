"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** One-row purchase bar: what it is and costs on the left, the action on the right. */
export function StudioFooter({
  title,
  href,
  detail,
  price,
  label,
  onAdd,
  disabled,
  loading,
  status,
  extra,
}: {
  title: string
  href?: string
  detail?: string | null
  price: string | null
  label: string
  onAdd: () => void
  disabled?: boolean
  loading?: boolean
  status: { tone: "info" | "error"; text: string } | null
  /** Secondary action beside the button (e.g. Save). */
  extra?: React.ReactNode
}) {
  return (
    <div className="relative shrink-0 border-t border-[#131111]/10 bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:px-6 lg:py-4">
      <p
        role="status"
        className={cn(
          "pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-10 m-0 w-max max-w-[calc(100%-2.5rem)] -translate-x-1/2 rounded-lg px-3.5 py-2 font-outfit text-[13px] leading-[1.35] text-[#F2F1EF] shadow-[0_10px_30px_-14px_rgba(19,17,17,0.6)] transition-opacity duration-200",
          status ? "opacity-100" : "opacity-0",
          status?.tone === "error" ? "bg-[#8A2D25]" : "bg-[#131111]"
        )}
      >
        {status?.text ?? ""}
      </p>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate font-outfit text-[12px] leading-[1.3] tracking-[-0.01em] text-[#6B635C]">
            {href ? (
              <Link href={href} className="text-[#6B635C] underline underline-offset-[0.2em] hover:text-[#131111]">
                {title}
              </Link>
            ) : (
              title
            )}
            {detail ? ` · ${detail}` : null}
          </p>
          <p className="m-0 font-outfit text-[18px] leading-[1.3] tracking-[-0.03em] text-[#131111] tabular-nums" aria-live="polite">
            {price ?? "—"}
          </p>
        </div>
        {extra}
        <Button
          onClick={onAdd}
          disabled={disabled}
          loading={loading}
          className="h-12 min-w-[9.5rem] shrink-0 rounded-full px-6 font-outfit text-[14px] tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#131111] lg:h-11"
          style={{ backgroundColor: "var(--color-maroon)", color: "#FFFFFF" }}
        >
          {label}
        </Button>
      </div>
    </div>
  )
}
