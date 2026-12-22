"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

/** Full-viewport app screens that render without any site chrome. */
const BARE_ROUTES = new Set(["/customize"])
/** The 2D layout editor shares the studio's fullscreen shell. */
const BARE_PATTERN = /^\/customize\/[^/]+\/2d$/

/**
 * Vercel's background ISR refresh renders the root route as `/index`, while the
 * browser sees `/`. Treating both as home keeps the server and client headers
 * identical (otherwise React throws hydration error #418 on the homepage).
 */
export function isHomePath(pathname: string | null) {
  return pathname === "/" || pathname === "/index"
}

export function isBareRoute(pathname: string | null) {
  return pathname != null && (BARE_ROUTES.has(pathname) || BARE_PATTERN.test(pathname))
}

/**
 * Shared header on every page except bare studio screens. The homepage keeps
 * the announcement strip off so the hero fills the first viewport.
 */
export function SiteChrome({
  announcement,
  header,
}: {
  announcement: ReactNode
  header: ReactNode
}) {
  const pathname = usePathname()
  const hidden = isBareRoute(pathname)
  const isHome = isHomePath(pathname)

  return (
    <>
      {hidden || isHome ? null : announcement}
      {hidden ? null : header}
    </>
  )
}

/** Footer: everywhere except bare app screens. */
export function ChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return isBareRoute(pathname) ? null : <>{children}</>
}
