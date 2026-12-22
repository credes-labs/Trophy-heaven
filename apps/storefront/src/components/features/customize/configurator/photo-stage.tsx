"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Image from "next/image"
import { ZoomIn, ZoomOut } from "lucide-react"
import { getFont } from "@/lib/configurator/plaque"
import { loadEngravingFonts, resolveFontFamily } from "@/lib/configurator/engraving"
import { drawPhotoEngraving } from "@/lib/configurator/draw-photo"
import { FRAME_H, FRAME_W, photoLines, type PhotoConfig } from "@/lib/configurator/photo-studio"
import type { StudioArea } from "@/lib/configurator/studio-areas"
import { cn } from "@/lib/utils"

/** Canvas pixels per frame pixel: sharp when zoomed in on the plate. */
const SCALE = 1.5
/** Space the top bar takes over the stage. */
const TOP = 52

export const stageButton =
  "flex size-10 items-center justify-center rounded-full bg-white/90 text-maroon shadow-[0_4px_14px_rgba(0,0,0,0.25)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export const photoStageButton =
  "flex size-10 items-center justify-center rounded-full border border-maroon/20 bg-white/95 text-maroon shadow-sm transition-colors hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"

/** The real photo on white with the engraving drawn live on its own plate. */
export function PhotoStage({
  title,
  views,
  area,
  config,
  logo,
  zoom,
  onZoomChange,
  actions,
}: {
  title: string
  /** Cut-outs, in view order. */
  views: string[]
  area: StudioArea
  config: PhotoConfig
  logo: HTMLImageElement | null
  zoom: boolean
  onZoomChange: (zoom: boolean) => void
  actions?: ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState(area.view - 1)
  const front = view === area.view - 1

  useEffect(() => {
    const el = frame.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      setSize({ w: width, h: height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Draw now, and again once the chosen face has loaded.
  useEffect(() => {
    let cancelled = false
    const draw = () => {
      const ctx = canvas.current?.getContext("2d")
      if (!ctx || cancelled) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, FRAME_W * SCALE, FRAME_H * SCALE)
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
      drawPhotoEngraving(ctx, area, config, logo, { sample: true })
    }
    draw()
    const font = getFont(config.font)
    void loadEngravingFonts(font, resolveFontFamily(font.cssVar)).then(draw)
    return () => {
      cancelled = true
    }
  }, [area, config, logo])

  // Zooming always means "show me the engraving".
  useEffect(() => {
    if (zoom) setView(area.view - 1)
  }, [zoom, area.view])

  const boxH = Math.min(size.h, size.w * (FRAME_H / FRAME_W))
  const boxW = boxH * (FRAME_W / FRAME_H)
  const scale =
    zoom && front && boxH
      ? Math.max(
          1,
          Math.min(
            4,
            (size.w * 0.86) / ((area.w / 100) * boxW),
            ((size.h - TOP - 64) * 0.9) / ((area.h / 100) * boxH)
          )
        )
      : 1
  const ax = (size.w - boxW) / 2 + (area.cx / 100) * boxW
  const ay = size.h - boxH + (area.cy / 100) * boxH
  const tx = scale > 1 ? size.w / 2 - ax * scale : 0
  const ty = scale > 1 ? (size.h - 12) / 2 - ay * scale : 0
  const text = Object.values(photoLines(config)).filter(Boolean).join(", ")

  return (
    <div
      ref={frame}
      data-photo-stage
      className="relative h-full w-full overflow-hidden bg-white"
    >
      <div
        role="img"
        aria-label={`${title}${text ? `, engraved: ${text}` : ", sample engraving"}`}
        className="absolute inset-0 origin-top-left transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}
      >
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ width: boxW, height: boxH }}>
          {views.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes="(min-width: 1024px) 900px, 100vw"
              preload={i === area.view - 1}
              className={cn(
                "object-contain transition-opacity duration-300 motion-reduce:transition-none",
                i === view ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          <canvas
            ref={canvas}
            width={FRAME_W * SCALE}
            height={FRAME_H * SCALE}
            aria-hidden
            className={cn("absolute inset-0 size-full transition-opacity duration-300", front ? "opacity-100" : "opacity-0")}
          />
        </div>
      </div>

      {/* Keeps the logo and cart link readable when the piece is zoomed under them. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent" />

      {views.length > 1 ? (
        <div role="group" aria-label="Views" className="absolute bottom-3 left-3 flex flex-col gap-2 lg:bottom-5 lg:left-5 lg:flex-row">
          {views.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`View ${i + 1}`}
              aria-pressed={i === view}
              onClick={() => {
                setView(i)
                if (i !== area.view - 1) onZoomChange(false)
              }}
              className={cn(
                "relative h-12 w-[38px] overflow-hidden rounded-md bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon",
                i === view ? "ring-2 ring-maroon" : "ring-1 ring-maroon/25"
              )}
            >
              <Image src={src} alt="" fill sizes="40px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="absolute right-3 bottom-3 flex flex-col gap-2 lg:right-5 lg:bottom-5 lg:flex-row">
        <button
          type="button"
          aria-pressed={zoom}
          aria-label={zoom ? "Show the whole trophy" : "Zoom to the engraving"}
          title={zoom ? "Show the whole trophy" : "Zoom to the engraving"}
          onClick={() => onZoomChange(!zoom)}
          className={photoStageButton}
        >
          {zoom ? <ZoomOut className="size-[18px]" strokeWidth={1.5} aria-hidden /> : <ZoomIn className="size-[18px]" strokeWidth={1.5} aria-hidden />}
        </button>
        {actions}
      </div>
    </div>
  )
}
