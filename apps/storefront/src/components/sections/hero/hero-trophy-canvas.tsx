"use client"

import { Suspense, useEffect, useRef, useState, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import type { Group } from "three"

function TrophyModel({ url }: { url: string }) {
  const group = useRef<Group>(null)
  const { scene } = useGLTF(url)
  useFrame(({ pointer }) => {
    if (!group.current) return
    group.current.rotation.y = pointer.x * 0.14
    group.current.rotation.x = pointer.y * 0.07
  })
  return <primitive ref={group} object={scene} />
}

function CapDpr() {
  const setDpr = useThree((state) => state.setDpr)
  useEffect(() => {
    setDpr(Math.min(window.devicePixelRatio || 1, 1.5))
  }, [setDpr])
  return null
}

function useCanvasVisible(ref: RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible((entry?.isIntersecting ?? false) && document.visibilityState === "visible"),
      { threshold: 0.15 }
    )
    observer.observe(node)
    const onVis = () => {
      setVisible(document.visibilityState === "visible")
    }
    document.addEventListener("visibilitychange", onVis)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [ref])
  return visible
}

/** Ready for a matching GLB; the homepage currently stays on the photographic fallback. */
export default function HeroTrophyCanvas({
  modelUrl,
  onFailure,
}: {
  modelUrl: string
  onFailure: () => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const visible = useCanvasVisible(wrapRef)

  return (
    <div ref={wrapRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [0, 0.4, 3.4], fov: 32 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.domElement.addEventListener("webglcontextlost", onFailure)
        }}
      >
        <CapDpr />
        <ambientLight intensity={0.55} />
        <directionalLight position={[2.4, 3.2, 2]} intensity={1.35} />
        <Suspense fallback={null}>
          <TrophyModel url={modelUrl} />
        </Suspense>
      </Canvas>
    </div>
  )
}
