"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Menu, Search } from "lucide-react"
import dynamic from "next/dynamic"
import { SiteCartControl } from "./site-cart-control"
import { SiteCurrency } from "./site-currency"
import { Emblem } from "@/components/brand/emblem"
import { siteNavLinks, type NavCategory, type SiteNavItem } from "./constants"
import { useHoverIntent } from "./use-hover-intent"

export const siteNavItemClass =
  "inline-flex min-h-6 min-w-6 items-center gap-2 font-sans text-[13px] leading-none font-medium tracking-[0.14em] text-[#F8F0DF] uppercase underline-offset-[6px] transition-[text-decoration-color,opacity] hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[#F8F0DF]"

/** `light` = ivory type for the burgundy homepage; `ink` = dark type for light inner pages. */
export type SiteNavTone = "light" | "ink"

const siteNavInkItemClass =
  "inline-flex min-h-6 min-w-6 items-center gap-2 font-sans text-[13px] leading-none font-medium tracking-[0.14em] text-[#331207] uppercase underline-offset-[6px] transition-[text-decoration-color,opacity] hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[#331207]"

function focusMenuItem(panel: HTMLElement | null, index: number | "next" | "prev") {
  const items = Array.from(panel?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
  if (items.length === 0) return
  const current = items.indexOf(document.activeElement as HTMLElement)
  const target =
    index === "next"
      ? (current + 1) % items.length
      : index === "prev"
        ? (current - 1 + items.length) % items.length
        : (index + items.length) % items.length
  items[target]?.focus()
}

function NavFlyout({
  item,
  open,
  onOpen,
  onClose,
  onPointerEnter,
  onPointerLeave,
  itemClass,
  stacked = false,
}: {
  item: SiteNavItem
  open: boolean
  onOpen: () => void
  onClose: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
  itemClass: string
  /** Items stacked vertically: keep the hover pad horizontal so it can't cover the next item. */
  stacked?: boolean
}) {
  const panelId = useId()
  const triggerRef = useRef<HTMLAnchorElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pointerTypeRef = useRef<string>("mouse")
  const openAtPointerDownRef = useRef(false)
  const pendingFocusRef = useRef<number | null>(null)
  const children = item.children ?? []
  const hasMenu = children.length > 0

  useEffect(() => {
    if (!open || pendingFocusRef.current === null) return
    focusMenuItem(panelRef.current, pendingFocusRef.current)
    pendingFocusRef.current = null
  }, [open])

  const openAndFocus = (index: number) => {
    if (open) {
      focusMenuItem(panelRef.current, index)
      return
    }
    pendingFocusRef.current = index
    onOpen()
  }

  return (
    <li
      className={
        hasMenu
          ? stacked
            ? "pointer-events-auto relative -mx-2 px-2"
            : "pointer-events-auto relative -mx-2 -my-3 px-2 py-3"
          : "relative"
      }
      onPointerEnter={
        hasMenu
          ? (event) => {
              if (event.pointerType === "mouse" || event.pointerType === "pen") onPointerEnter()
            }
          : undefined
      }
      onPointerLeave={
        hasMenu
          ? (event) => {
              if (event.pointerType === "mouse" || event.pointerType === "pen") onPointerLeave()
            }
          : undefined
      }
      onBlur={
        hasMenu
          ? (event) => {
              const next = event.relatedTarget as Node | null
              if (!open || (next && event.currentTarget.contains(next))) return
              onClose()
            }
          : undefined
      }
      onKeyDown={
        hasMenu
          ? (event) => {
              if (event.key === "Escape" && open) {
                event.stopPropagation()
                onClose()
                triggerRef.current?.focus()
              }
            }
          : undefined
      }
    >
      <Link
        ref={triggerRef}
        href={item.href}
        className={itemClass}
        aria-expanded={hasMenu ? (open ? "true" : "false") : undefined}
        aria-controls={hasMenu ? panelId : undefined}
        aria-haspopup={hasMenu ? "true" : undefined}
        onFocus={hasMenu ? onOpen : undefined}
        onPointerDown={(event) => {
          pointerTypeRef.current = event.pointerType
          openAtPointerDownRef.current = open
        }}
        onClick={(event) => {
          if (!hasMenu || pointerTypeRef.current !== "touch" || openAtPointerDownRef.current) return
          event.preventDefault()
          onOpen()
        }}
        onKeyDown={(event) => {
          if (!hasMenu) return
          if (event.key === "ArrowDown") {
            event.preventDefault()
            openAndFocus(0)
          } else if (event.key === "ArrowUp") {
            event.preventDefault()
            openAndFocus(-1)
          }
        }}
      >
        {item.label}
      </Link>
      {hasMenu && open ? (
        <div
          ref={panelRef}
          id={panelId}
          role="menu"
          aria-label={item.label}
          className="absolute top-full left-2 z-50 min-w-[16rem]"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              focusMenuItem(panelRef.current, "next")
            } else if (event.key === "ArrowUp") {
              event.preventDefault()
              focusMenuItem(panelRef.current, "prev")
            } else if (event.key === "Home") {
              event.preventDefault()
              focusMenuItem(panelRef.current, 0)
            } else if (event.key === "End") {
              event.preventDefault()
              focusMenuItem(panelRef.current, -1)
            }
          }}
        >
          <ul className="m-0 list-none border border-[#131111]/10 bg-white py-3 shadow-[0_12px_40px_rgba(19,17,17,0.12)]">
            {children.map((child) => (
              <li key={`${child.href}-${child.label}`}>
                <Link
                  href={child.href}
                  role="menuitem"
                  className="flex min-h-6 items-center px-5 py-2 font-outfit text-[13px] font-normal tracking-[0.08em] text-[#131111] uppercase transition-colors hover:text-[#6B635C] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[#131111]"
                  onClick={onClose}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  )
}

/** Single-row header: links, centred monogram, search, cart, currency. */
export function SiteNav({
  categories,
  tone = "light",
}: {
  categories?: NavCategory[]
  tone?: SiteNavTone
}) {
  const links = useMemo(() => siteNavLinks(categories), [categories])
  const { openId, open, close, pointerEnter, pointerLeave } = useHoverIntent()
  const itemClass = tone === "ink" ? siteNavInkItemClass : siteNavItemClass
  const markClass = tone === "ink" ? "text-maroon" : "text-[#F8F0DF]"

  useEffect(() => {
    if (!openId) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openId, close])

  return (
    <div className="grid h-[4.75rem] grid-cols-[1fr_auto_1fr] items-center gap-4 lg:h-20">
      <nav aria-label="Primary" className="justify-self-start">
        <ul className="m-0 flex list-none items-center gap-5 p-0 xl:gap-7">
          {links.map((item) => (
            <NavFlyout
              key={item.id}
              item={item}
              open={openId === item.id}
              onOpen={() => open(item.id)}
              onClose={close}
              onPointerEnter={() => pointerEnter(item.id)}
              onPointerLeave={pointerLeave}
              itemClass={itemClass}
            />
          ))}
        </ul>
      </nav>
      <Link
        href="/"
        aria-label="Trophy Heaven home"
        className={`${markClass} inline-flex min-h-6 min-w-6 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current`}
      >
        <Emblem className="w-11" />
      </Link>
      <div className="flex items-center justify-end gap-5 xl:gap-7">
        <Link href="/search" aria-label="Search" className={itemClass}>
          <Search className="size-4" strokeWidth={1.5} aria-hidden />
          SEARCH
        </Link>
        <SiteCartControl className={itemClass} />
        <SiteCurrency className={itemClass} tone={tone} />
      </div>
    </div>
  )
}

const MobileMenu = dynamic(() => import("./mobile-menu").then((m) => m.MobileMenu), { ssr: false })

export function SiteNavMobile({
  categories,
  tone = "light",
}: {
  categories?: NavCategory[]
  tone?: SiteNavTone
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const links = useMemo(() => siteNavLinks(categories), [categories])
  const close = useCallback(() => setOpen(false), [])
  const controlClass =
    "flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"

  useEffect(() => {
    if (!open) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = original
      triggerRef.current?.focus()
    }
  }, [open])

  return (
    <>
      <header
        className={`relative grid h-16 grid-cols-[1fr_auto_1fr] items-center ${tone === "ink" ? "text-[#331207]" : "text-[#F8F0DF]"}`}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          className={`${controlClass} justify-self-start`}
        >
          <Menu className="size-6" strokeWidth={1.5} aria-hidden />
        </button>
        <Link href="/" aria-label="Trophy Heaven home" className="inline-flex min-h-6 min-w-6 items-center justify-center justify-self-center">
          <Emblem className="w-10" />
        </Link>
        <div className="flex items-center justify-self-end gap-1">
          <Link href="/search" aria-label="Search" className={controlClass}>
            <Search className="size-5" strokeWidth={1.5} aria-hidden />
          </Link>
          <SiteCartControl icon className={controlClass} />
        </div>
      </header>
      {open ? <MobileMenu id={menuId} links={links} onClose={close} /> : null}
    </>
  )
}
