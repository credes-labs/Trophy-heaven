"use client"

import { useDeferredValue, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Check, Search } from "lucide-react"
import type { StudioEntry } from "@/lib/data/studio"
import { cn } from "@/lib/utils"

/** Trophy picker: the whole catalogue as a searchable photo grid. Text already typed is carried over. */
export function StudioCatalog({
  entries,
  current,
  carry,
}: {
  entries: StudioEntry[]
  /** Selected `?piece=` value. */
  current: string
  /** Engraving params kept when switching piece. */
  carry: Record<string, string>
}) {
  const [query, setQuery] = useState("")
  const [group, setGroup] = useState<string | null>(null)
  const deferred = useDeferredValue(query.trim().toLowerCase())
  const groups = useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of entries) for (const g of e.groups) counts.set(g, (counts.get(g) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name)
  }, [entries])
  const shown = useMemo(() => {
    const list = entries.filter(
      (e) => (!group || e.groups.includes(group)) && (!deferred || e.title.toLowerCase().includes(deferred))
    )
    // The piece in hand comes first, so it is never lost in a long grid.
    return list.sort((a, b) => Number(b.piece === current) - Number(a.piece === current))
  }, [entries, group, deferred, current])

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6B635C]" strokeWidth={1.5} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${entries.length} trophies`}
          aria-label="Search trophies"
          className="h-11 w-full rounded-[var(--radius-control)] border border-[#331207]/20 bg-white pr-4 pl-10 font-outfit text-base text-[#331207] placeholder:text-[#6B635C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207] lg:h-10 lg:text-[14px]"
        />
      </div>
      <div
        role="group"
        aria-label="Filter by type"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {[null, ...groups].map((g) => (
          <button
            key={g ?? "all"}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            className={cn(
              "h-9 shrink-0 rounded-[var(--radius-control)] border px-3.5 font-outfit text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207] lg:h-8",
              group === g
                ? "border-maroon bg-maroon text-white"
                : "border-[#331207]/20 text-[#331207] hover:border-[#331207]"
            )}
          >
            {g ?? "All"}
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-x-2 gap-y-3 p-0">
          {shown.map((entry) => {
            const selected = entry.piece === current
            return (
              <li key={entry.piece} className="min-w-0">
                <Link
                  href={`/customize?${new URLSearchParams({ piece: entry.piece, ...carry })}`}
                  aria-current={selected ? "true" : undefined}
                  className="group block text-[#331207] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207]"
                >
                  <span
                    className={cn(
                      "stage-tile relative block aspect-[4/5] overflow-hidden rounded-md",
                      selected && "ring-2 ring-maroon ring-offset-2"
                    )}
                  >
                    <Image
                      src={entry.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 130px, 30vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none"
                    />
                    {entry.has3d ? (
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-white/90 px-1.5 py-0.5 font-outfit text-[10px] leading-none font-medium text-maroon">
                        3D
                      </span>
                    ) : null}
                    {selected ? (
                      <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-white text-maroon">
                        <Check aria-hidden className="size-3" strokeWidth={2.5} />
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 line-clamp-2 block font-outfit text-[12px] leading-[1.25] tracking-[-0.01em]">
                    {entry.title}
                  </span>
                  {entry.price ? (
                    <span className="mt-0.5 block font-outfit text-[11px] text-[#6B635C] tabular-nums">{entry.price}</span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p role="status" className="m-0 py-6 text-center font-outfit text-[14px] text-[#6B635C]">
          {entries.length ? "No trophies match. Try another word or type." : "The trophy list is unavailable right now."}
        </p>
      )}
    </div>
  )
}
