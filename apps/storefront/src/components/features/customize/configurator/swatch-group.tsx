"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type SwatchOption<Id extends string> = {
  id: Id
  label: string
  visual: ReactNode
  /** Extra detail shown next to the current choice (e.g. a price). */
  note?: string
}

/**
 * One option group as a native radio group: arrow keys move the selection, the swatch is
 * the visual, the ring marks the choice and every swatch is named under it. The grid keeps
 * columns even and targets at least 44px on phones.
 */
export function SwatchGroup<Id extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: Id
  options: readonly SwatchOption<Id>[]
  onChange: (id: Id) => void
}) {
  const current = options.find((o) => o.id === value)
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="flex w-full items-baseline gap-2 p-0 font-outfit">
        <span className="text-[13px] font-medium text-[#131111]">{legend}</span>
        {current?.note ? <span className="truncate text-[13px] text-[#6B635C]">{current.note}</span> : null}
      </legend>
      <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-x-1.5 gap-y-3">
        {options.map((option) => {
          const checked = option.id === value
          return (
            <label key={option.id} className="group relative flex min-w-0 cursor-pointer flex-col items-center gap-1.5" title={option.label}>
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={checked}
                onChange={() => onChange(option.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-12 items-center text-[16px] justify-center overflow-hidden rounded-full ring-offset-[2px] ring-offset-white transition-[box-shadow,transform] duration-200 motion-reduce:transition-none",
                  "group-hover:scale-[1.05] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[4px] peer-focus-visible:outline-[#131111]",
                  checked ? "ring-2 ring-maroon" : "ring-1 ring-[#131111]/12"
                )}
              >
                {option.visual}
              </span>
              <span
                className={cn(
                  "line-clamp-2 text-center font-outfit text-[11px] leading-[1.2]",
                  checked ? "font-medium text-[#131111]" : "text-[#6B635C]"
                )}
              >
                {option.label}
                {option.note ? <span className="sr-only">, {option.note}</span> : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
