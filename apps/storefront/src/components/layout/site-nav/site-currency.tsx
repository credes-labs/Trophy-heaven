"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"

/** Shop prices are INR-only; the control matches the header reference and stays keyboard-usable. */
export function SiteCurrency({
  className,
  tone = "light",
}: {
  className?: string
  tone?: "light" | "ink"
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("pointerdown", onPointer)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className={className}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label="Currency, Indian rupees"
        onClick={() => setOpen((value) => !value)}
      >
        INR
        <ChevronDown className="size-4 opacity-90" strokeWidth={1.5} aria-hidden />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Currency"
          className={
            tone === "ink"
              ? "absolute top-full right-0 z-50 mt-2 min-w-[7.5rem] border border-[#331207]/10 bg-white py-1 text-[#331207] shadow-[0_12px_40px_rgba(19,17,17,0.12)]"
              : "absolute top-full right-0 z-50 mt-2 min-w-[7.5rem] border border-[#F8F0DF]/25 bg-[#21090B] py-1 text-[#F8F0DF] shadow-[0_12px_40px_rgba(33,9,11,0.35)]"
          }
        >
          <li role="option" aria-selected="true">
            <button
              type="button"
              className="flex min-h-6 w-full items-center px-4 py-2 text-left text-[13px] tracking-[0.12em] uppercase"
              onClick={() => setOpen(false)}
            >
              INR
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  )
}
