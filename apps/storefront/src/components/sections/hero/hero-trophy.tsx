"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"

const HeroTrophyCanvas = dynamic(() => import("./hero-trophy-canvas"), { ssr: false })

const MODEL_URL = "/models/hero-award.glb"

/**
 * Homepage trophy: image fallback is always in the document. A matching GLB, if
 * one is added later, loads in a lazy R3F canvas. No UI text is drawn in WebGL.
 */
export function HeroTrophy() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [reduceMotion, setReduceMotion] = useState(false)
  const [useCanvas, setUseCanvas] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(motion.matches)
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch(MODEL_URL, { method: "HEAD" })
      .then((response) => {
        if (!cancelled && response.ok) setUseCanvas(true)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (reduceMotion) return
    const node = frameRef.current
    if (!node) return
    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      setOffset({
        x: Math.max(-8, Math.min(8, px * 16)),
        y: Math.max(-4, Math.min(4, py * 8)),
      })
    }
    const onLeave = () => setOffset({ x: 0, y: 0 })
    node.addEventListener("pointermove", onMove)
    node.addEventListener("pointerleave", onLeave)
    return () => {
      node.removeEventListener("pointermove", onMove)
      node.removeEventListener("pointerleave", onLeave)
    }
  }, [reduceMotion])

  return (
    <div
      ref={frameRef}
      className="hero-trophy relative mx-auto flex h-full w-full max-w-[34rem] items-end justify-center"
    >
      <div className="hero-trophy-image relative z-10">
        <Image
          src="/images/hero/hero-award-cup.webp"
          alt="Antique brass trophy cup on a mahogany base"
          width={508}
          height={690}
          priority
          sizes="(min-width: 1024px) 42vw, 70vw"
          className="h-auto max-h-[34svh] w-auto max-w-[min(100%,18rem)] object-contain drop-shadow-[0_28px_40px_rgba(33,9,11,0.45)] sm:max-h-[38svh] sm:max-w-[22rem] lg:max-h-[min(72vh,38rem)] lg:max-w-[min(100%,30rem)]"
          style={
            reduceMotion
              ? undefined
              : {
                  transform: `rotateY(${offset.x}deg) rotateX(${-offset.y}deg)`,
                  transformStyle: "preserve-3d",
                }
          }
        />
      </div>
      {useCanvas && !reduceMotion ? (
        <div className="absolute inset-0 z-20" aria-hidden>
          <HeroTrophyCanvas modelUrl={MODEL_URL} onFailure={() => setUseCanvas(false)} />
        </div>
      ) : null}
    </div>
  )
}
