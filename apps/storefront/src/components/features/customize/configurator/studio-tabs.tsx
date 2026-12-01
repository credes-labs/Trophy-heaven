"use client"

import { useRef } from "react"
import { cn } from "@/lib/utils"

/** WAI-ARIA tablist with equal columns, so every tab is a full-size touch target on phones. */
export function StudioTabs<Id extends string>({
  tabs,
  value,
  onChange,
  idBase,
  label,
}: {
  tabs: readonly { id: Id; label: string }[]
  value: Id
  onChange: (id: Id) => void
  idBase: string
  label: string
}) {
  const refs = useRef<Partial<Record<Id, HTMLButtonElement | null>>>({})
  function onKey(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    const target =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? tabs.length - 1
          : delta
            ? (index + delta + tabs.length) % tabs.length
            : -1
    if (target < 0) return
    e.preventDefault()
    const next = tabs[target]!.id
    onChange(next)
    refs.current[next]?.focus()
  }
  return (
    <div
      role="tablist"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col border-b border-[#131111]/10"
    >
      {tabs.map((t, index) => {
        const selected = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            aria-selected={selected}
            aria-controls={`${idBase}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, index)}
            className={cn(
              "-mb-px flex h-11 min-w-0 items-center justify-center border-b-2 px-0.5 font-outfit text-[12px] tracking-[-0.01em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#131111] lg:text-[13px]",
              selected
                ? "border-maroon font-medium text-maroon"
                : "border-transparent text-[#6B635C] hover:text-[#131111]"
            )}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
