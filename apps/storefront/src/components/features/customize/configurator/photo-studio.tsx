"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Bookmark, Link2, RotateCcw } from "lucide-react"
import { useCartStore } from "@/stores/cart-store"
import { designApi } from "@/lib/design-client"
import { LINE_DESIGN_KEY, designUploadError, uploadDesignFile, type DesignFile } from "@/lib/design-uploads"
import { DesignDropzone } from "@/components/features/cart/design-dropzone"
import { DEFAULT_ENGRAVE } from "@/lib/configurator/engrave"
import { PhotoError, prepareOriginal, renderEngraved } from "@/lib/configurator/engrave-image"
import { loadImage, renderProof } from "@/lib/configurator/draw-photo"
import { loadEngravingFonts, resolveFontFamily } from "@/lib/configurator/engraving"
import {
  DEFAULT_PHOTO_CONFIG,
  LOGO_PLACES,
  LOGO_SIZE,
  LOGO_STYLES,
  METALS,
  buildPhotoDesign,
  hasPhotoEngraving,
  inksFor,
  parsePhotoConfig,
  photoConfigParams,
  photoDesignName,
  resolveInk,
  summarizePhoto,
  surfaceOf,
  type PhotoConfig,
} from "@/lib/configurator/photo-studio"
import { ALIGNS, FONTS, LINE_LIMITS, cleanLine, getFont, type LineKey, type PlaqueVariant } from "@/lib/configurator/plaque"
import type { StudioArea } from "@/lib/configurator/studio-areas"
import type { StudioEntry } from "@/lib/data/studio"
import { formatMoney } from "@/lib/format"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import { PhotoStage, photoStageButton } from "./photo-stage"
import { StudioCatalog } from "./studio-catalog"
import { StudioFooter } from "./studio-footer"
import { StudioTabs } from "./studio-tabs"
import { StudioTopBar } from "./studio-top-bar"
import { SwatchGroup, type SwatchOption } from "./swatch-group"

export type PhotoProduct = { id: string; title: string; handle: string }

const LINE_FIELDS: { key: LineKey; label: string; placeholder: string }[] = [
  { key: "title", label: "Title", placeholder: "Excellence Award" },
  { key: "name", label: "Recipient", placeholder: "Ananya Rao" },
  { key: "detail", label: "Detail", placeholder: "Annual Honours 2026" },
]

type TabId = "trophy" | "size" | "text" | "style" | "logo"

const field =
  "h-12 w-full rounded-[var(--radius-control)] border border-[#331207]/20 bg-white pr-14 pl-3.5 font-outfit text-base text-[#331207] placeholder:text-[#6B635C]/70 focus-visible:border-[#331207] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#331207] lg:h-11 lg:text-[14px]"

/** Segmented choice between two or three words. */
function Choice<Id extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: Id
  options: readonly { id: Id; label: string }[]
  onChange: (id: Id) => void
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="p-0 font-outfit text-[13px] font-medium text-[#331207]">{legend}</legend>
      <div className="mt-2 grid auto-cols-fr grid-flow-col gap-2">
        {options.map((o) => (
          <label key={o.id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={o.id === value}
              onChange={() => onChange(o.id)}
              className="peer sr-only"
            />
            <span className="flex h-11 items-center justify-center rounded-[var(--radius-control)] border border-[#331207]/20 px-2 text-center font-outfit text-[13px] leading-tight text-[#331207] transition-colors peer-checked:border-maroon peer-checked:bg-maroon peer-checked:text-[#F6EFE4] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#331207] hover:border-[#331207]">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Design studio for any catalogue piece: engraving drawn on its own photo, real sizes and
 * prices, a logo, and a proof image that follows the order to the workshop.
 */
export function PhotoStudio({
  product,
  handle,
  title,
  area,
  views,
  variants,
  initialVariantId,
  initialConfig,
  catalog,
  designId,
}: {
  product: PhotoProduct | null
  handle: string
  title: string
  area: StudioArea
  views: string[]
  variants: PlaqueVariant[]
  initialVariantId?: string
  initialConfig: PhotoConfig
  catalog: StudioEntry[]
  /** Saved design to resume (from /account/designs "Open"). */
  designId?: string
}) {
  const [config, setConfig] = useState(initialConfig)
  const [variantId, setVariantId] = useState(
    variants.find((v) => v.id === initialVariantId)?.id ?? (variants.find((v) => v.inStock) ?? variants[0])?.id
  )
  const [tab, setTab] = useState<TabId>("text")
  const [zoom, setZoom] = useState(false)
  const [original, setOriginal] = useState<string | null>(null)
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const [logoFile, setLogoFile] = useState<DesignFile | null>(null)
  const [status, setStatus] = useState<{ tone: "info" | "error"; text: string } | null>(null)
  const [busy, setBusy] = useState<"cart" | "save" | null>(null)
  const [savedId, setSavedId] = useState(designId ?? null)
  const addItem = useCartStore((s) => s.addItem)
  const cartLoading = useCartStore((s) => s.loading)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tabsId = useId()
  const fieldId = useId()

  const piece = { handle, title, area }
  const variant = variants.find((v) => v.id === variantId)
  const price = variant?.amount != null ? formatMoney(variant.amount, variant.currency) : null
  const sized = variants.length > 1
  const canBuy = Boolean(product && variant?.inStock)
  const plate = area.shape === "plate"

  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = previous
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  function say(tone: "info" | "error", text: string) {
    if (timer.current) clearTimeout(timer.current)
    setStatus({ tone, text })
    timer.current = setTimeout(() => setStatus(null), tone === "error" ? 6000 : 3500)
  }
  function set<K extends keyof PhotoConfig>(key: K, value: PhotoConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }))
    setStatus(null)
  }
  function changeTab(next: TabId) {
    setTab(next)
    // Editing wants a close look; choosing wants the whole piece.
    setZoom(next === "text" || next === "style" || next === "logo" ? zoom : false)
  }

  // The URL is the shareable record of the design (see plaque-configurator for the history note).
  const params = useMemo(() => {
    const p = new URLSearchParams({ piece: handle, ...photoConfigParams(config) })
    if (sized && variantId) p.set("variant", variantId)
    if (savedId) p.set("design", savedId)
    return p.toString()
  }, [handle, config, sized, variantId, savedId])
  useEffect(() => {
    if (window.location.search.slice(1) === params) return
    const url = `${window.location.pathname}?${params}`
    const state = window.history.state as { __NA?: boolean; _N?: boolean } | null
    if (state && (state.__NA || state._N)) window.history.replaceState(state, "", url)
    else History.prototype.replaceState.call(window.history, state, "", url)
  }, [params])

  useEffect(() => {
    if (!designId) return
    let cancelled = false
    designApi
      .get(designId)
      .then(({ design }) => {
        const saved = (
          design.state_json as {
            configurator?: { options?: Record<string, string>; lines?: Record<string, string> }
          }
        ).configurator
        if (cancelled || !saved) return
        setConfig(parsePhotoConfig({ ...saved.options, ...saved.lines }))
      })
      .catch(() => {
        // Deleted or somebody else's: keep what the link carries and save as new.
        if (!cancelled) setSavedId(null)
      })
    return () => {
      cancelled = true
    }
  }, [designId])

  // The engraved look is a pixel effect on the uploaded picture; the sticker is the picture itself.
  useEffect(() => {
    if (!original) return setLogo(null)
    let cancelled = false
    renderEngraved(original, { ...DEFAULT_ENGRAVE, style: "bold", fade: 0, enabled: config.logo === "engraved" })
      .then(loadImage)
      .then((img) => {
        if (!cancelled) setLogo(img)
      })
      .catch(() => {
        if (!cancelled) say("error", "We couldn't read that image. Try a JPG or PNG.")
      })
    return () => {
      cancelled = true
    }
  }, [original, config.logo])

  async function pickLogo(files: File[]) {
    const file = files[0]
    if (!file) return
    const invalid = designUploadError(file)
    if (invalid) return say("error", invalid)
    try {
      const isImage = file.type.startsWith("image/")
      const preview = isImage ? await prepareOriginal(file) : null
      setStatus(null)
      setLogoFile(await uploadDesignFile(file))
      setOriginal(preview)
      if (!isImage) say("info", "PDF attached. It isn't drawn here; our team places it on your proof.")
    } catch (e) {
      say("error", e instanceof PhotoError ? e.message : (e as Error).message || "Upload failed. Please try again.")
    }
  }
  function removeLogo() {
    setOriginal(null)
    setLogo(null)
    setLogoFile(null)
  }

  /** Renders and uploads the finished piece. The order still goes through without it. */
  async function uploadProof(): Promise<string | null> {
    try {
      const font = getFont(config.font)
      await loadEngravingFonts(font, resolveFontFamily(font.cssVar))
      const blob = await renderProof(views[area.view - 1]!, area, config, logo)
      const file = await uploadDesignFile(new File([blob], `proof-${handle}.jpg`, { type: "image/jpeg" }))
      return file.url
    } catch {
      return null
    }
  }

  async function saveDesign() {
    const preview = await uploadProof()
    const state = buildPhotoDesign(piece, config, { preview, logo: logoFile?.url ?? null })
    const name = photoDesignName(piece, config)
    return { preview, state, name }
  }

  function ready() {
    if (hasPhotoEngraving(config) || logoFile) return true
    say("error", "Add a line of engraving or a logo first.")
    setTab("text")
    requestAnimationFrame(() => document.getElementById(`${fieldId}-name`)?.focus())
    return false
  }

  async function addToCart() {
    if (!product || !variant || !ready()) return
    setBusy("cart")
    try {
      const { preview, state, name } = await saveDesign()
      // Each cart line keeps its own record, so editing afterwards can't change an ordered piece.
      const { design } = await designApi.create({
        name,
        mode: "3d",
        product_id: product.id,
        variant_id: variant.id,
        state_json: state,
      })
      await addItem(variant.id, 1, {
        design_id: design.id,
        design_name: design.name,
        preview_url: preview,
        customization_mode: "photo",
        configuration: summarizePhoto(piece, config, sized ? variant.sizeLabel : null, logoFile?.filename ?? null),
        ...(logoFile ? { [LINE_DESIGN_KEY]: logoFile } : {}),
      })
      track("add_to_cart", {
        item_id: product.id,
        variant_id: variant.id,
        value: variant.amount ?? undefined,
        currency: variant.currency,
        quantity: 1,
      })
      say("info", "Added to your cart. We'll send a proof before we engrave.")
    } catch {
      say("error", "We couldn't add this design. Please try again in a moment.")
    } finally {
      setBusy(null)
    }
  }

  async function save() {
    if (!product || !ready()) return
    setBusy("save")
    try {
      const { state, name } = await saveDesign()
      if (savedId) await designApi.update(savedId, { name, state_json: state })
      else {
        const { design } = await designApi.create({
          name,
          mode: "3d",
          product_id: product.id,
          variant_id: variant?.id,
          state_json: state,
        })
        setSavedId(design.id)
      }
      say("info", "Saved. Signed-in customers find it under Account › Designs.")
    } catch {
      say("error", "We couldn't save this design. Please try again in a moment.")
    } finally {
      setBusy(null)
    }
  }

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      say("info", logoFile ? "Link copied. It carries everything except your logo." : "Link copied.")
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") say("info", `Copy this link to share: ${url}`)
    }
  }

  function reset() {
    setConfig(DEFAULT_PHOTO_CONFIG)
    removeLogo()
    say("info", "Design cleared.")
  }

  const tabs = [
    { id: "trophy", label: "Trophy" },
    ...(sized ? [{ id: "size", label: "Size" } as const] : []),
    { id: "text", label: "Text" },
    { id: "style", label: "Style" },
    { id: "logo", label: "Logo" },
  ] as { id: TabId; label: string }[]

  const surface = surfaceOf(area, config)
  const face = plate
    ? METALS.find((m) => m.id === config.metal)!.stops
    : surface === "light"
      ? (["#f3dfa6", "#d8b55f", "#a9853a"] as const)
      : (["#4a1712", "#2a0c0a", "#140505"] as const)
  const metalOptions: SwatchOption<PhotoConfig["metal"]>[] = METALS.map((m) => ({
    id: m.id,
    label: m.label,
    visual: (
      <span
        className="size-full"
        style={{ background: `radial-gradient(circle at 32% 28%, ${m.stops[0]}, ${m.stops[1]} 45%, ${m.stops[2]})` }}
      />
    ),
  }))
  const fontOptions: SwatchOption<PhotoConfig["font"]>[] = FONTS.map((f) => ({
    id: f.id,
    label: f.label,
    visual: (
      <span
        className="text-[19px] leading-none text-[#331207]"
        style={{ fontFamily: `var(${f.cssVar})`, fontStyle: f.style, fontWeight: f.weight }}
      >
        Aa
      </span>
    ),
  }))
  const inkOptions: SwatchOption<PhotoConfig["ink"]>[] = inksFor(area, config).map((ink) => ({
    id: ink.id,
    label: ink.label,
    visual: (
      <span
        className="flex size-full items-center justify-center text-[17px] leading-none font-semibold"
        style={{
          background: `linear-gradient(135deg, ${face[0]}, ${face[1]} 55%, ${face[2]})`,
          color: ink.color,
          fontFamily: "var(--font-playfair)",
        }}
      >
        Aa
      </span>
    ),
  }))

  return (
    <section
      aria-labelledby="configurator-heading"
      className="grid h-full min-h-0 grid-rows-[minmax(0,42dvh)_minmax(0,1fr)] overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)] lg:grid-rows-1"
    >
      <div className="relative min-h-0 w-full overflow-hidden">
        <PhotoStage
          key={handle}
          title={title}
          views={views}
          area={area}
          config={config}
          logo={logo}
          zoom={zoom}
          onZoomChange={setZoom}
          actions={
            <>
              <button type="button" onClick={save} disabled={busy !== null || !product} aria-label="Save design" title="Save design" className={cn(photoStageButton, "disabled:opacity-50")}>
                <Bookmark className="size-[17px]" strokeWidth={1.5} aria-hidden />
              </button>
              <button type="button" onClick={share} aria-label="Copy share link" title="Copy share link" className={photoStageButton}>
                <Link2 className="size-[17px]" strokeWidth={1.5} aria-hidden />
              </button>
              <button type="button" onClick={reset} aria-label="Clear design" title="Clear design" className={photoStageButton}>
                <RotateCcw className="size-[17px]" strokeWidth={1.5} aria-hidden />
              </button>
            </>
          }
        />
        <StudioTopBar mode="3d" />
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden bg-white lg:border-l lg:border-[#331207]/10">
        <div className="shrink-0 px-2 lg:px-6 lg:pt-6">
          <h1
            id="configurator-heading"
            className="sr-only m-0 font-outfit text-[22px] leading-tight font-normal tracking-[-0.03em] text-[#331207] lg:not-sr-only lg:mb-3"
          >
            {title}
          </h1>
          <StudioTabs tabs={tabs} value={tab} onChange={changeTab} idBase={tabsId} label="Customise" />
        </div>

        <div
          role="tabpanel"
          id={`${tabsId}-panel`}
          aria-labelledby={`${tabsId}-tab-${tab}`}
          tabIndex={-1}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-width:thin] lg:px-6 lg:py-5"
        >
          {tab === "trophy" ? (
            <StudioCatalog entries={catalog} current={handle} carry={photoConfigParams(config)} />
          ) : null}

          {tab === "size" ? (
            <fieldset className="m-0 border-0 p-0">
              <legend className="sr-only">Size</legend>
              <div className="grid grid-cols-2 gap-2">
                {variants.map((v) => (
                  <label key={v.id} className={cn(v.inStock ? "cursor-pointer" : "opacity-45")}>
                    <input
                      type="radio"
                      name="size"
                      value={v.id}
                      checked={v.id === variantId}
                      disabled={!v.inStock}
                      onChange={() => setVariantId(v.id)}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-16 flex-col justify-center rounded-[var(--radius-control)] border border-[#331207]/20 px-3.5 py-2 font-outfit text-[#331207] transition-colors peer-checked:border-maroon peer-checked:bg-maroon peer-checked:text-[#F6EFE4] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#331207] hover:border-[#331207]">
                      <span className="text-[14px] leading-tight">{v.sizeLabel}</span>
                      <span className="mt-0.5 text-[13px] tabular-nums opacity-70">
                        {!v.inStock ? "Out of stock" : v.amount != null ? formatMoney(v.amount, v.currency) : "—"}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {tab === "text" ? (
            <div className="flex flex-col gap-3">
              {LINE_FIELDS.map((f) => (
                <div key={f.key}>
                  <label htmlFor={`${fieldId}-${f.key}`} className="mb-1.5 block font-outfit text-[13px] font-medium text-[#331207]">
                    {f.label}
                  </label>
                  <div className="relative">
                    <input
                      id={`${fieldId}-${f.key}`}
                      value={config[f.key]}
                      maxLength={LINE_LIMITS[f.key]}
                      placeholder={f.placeholder}
                      autoComplete="off"
                      onFocus={() => setZoom(true)}
                      onChange={(e) => set(f.key, cleanLine(e.target.value, LINE_LIMITS[f.key]))}
                      className={field}
                    />
                    <span aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 font-outfit text-[12px] text-[#6B635C] tabular-nums">
                      {config[f.key].length}/{LINE_LIMITS[f.key]}
                    </span>
                  </div>
                </div>
              ))}
              <p className="m-0 font-outfit text-[13px] leading-[1.4] text-[#6B635C]">
                {plate
                  ? "Engraved on a metal plate fixed to the base."
                  : "Engraved on the face of this piece."}{" "}
                Included in the price. We send a proof before we engrave.
              </p>
            </div>
          ) : null}

          {tab === "style" ? (
            <div className="flex flex-col gap-5">
              {plate ? (
                <SwatchGroup legend="Plate" name="metal" value={config.metal} options={metalOptions} onChange={(v) => set("metal", v)} />
              ) : null}
              <SwatchGroup legend="Lettering" name="font" value={config.font} options={fontOptions} onChange={(v) => set("font", v)} />
              <SwatchGroup
                legend="Engraving colour"
                name="ink"
                value={resolveInk(area, config).id}
                options={inkOptions}
                onChange={(v) => set("ink", v)}
              />
              <Choice legend="Alignment" name="align" value={config.align} options={ALIGNS} onChange={(v) => set("align", v)} />
            </div>
          ) : null}

          {tab === "logo" ? (
            <div className="flex flex-col gap-5">
              <DesignDropzone
                label="Your logo or artwork"
                description="It appears on the trophy and goes with your order."
                files={logoFile ? [logoFile] : []}
                onAdd={() => undefined}
                onFiles={pickLogo}
                onRemove={removeLogo}
              />
              {original ? (
                <>
                  <Choice legend="Finish" name="logo" value={config.logo} options={LOGO_STYLES} onChange={(v) => set("logo", v)} />
                  <Choice legend="Position" name="place" value={config.place} options={LOGO_PLACES} onChange={(v) => set("place", v)} />
                  <div>
                    <label htmlFor={`${fieldId}-scale`} className="flex justify-between font-outfit text-[13px] font-medium text-[#331207]">
                      Logo size <span className="font-normal text-[#6B635C] tabular-nums">{config.scale}%</span>
                    </label>
                    <input
                      id={`${fieldId}-scale`}
                      type="range"
                      min={LOGO_SIZE.min}
                      max={LOGO_SIZE.max}
                      step={LOGO_SIZE.step}
                      value={config.scale}
                      onChange={(e) => set("scale", Number(e.target.value))}
                      className="mt-2 h-8 w-full accent-[var(--color-maroon)]"
                    />
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        <StudioFooter
          title={title}
          href={product ? `/products/${product.handle}` : undefined}
          detail={sized ? variant?.sizeLabel : null}
          price={price}
          label={!product ? "Unavailable" : variant && !variant.inStock ? "Out of stock" : "Add to cart"}
          onAdd={addToCart}
          disabled={!canBuy || busy !== null || cartLoading}
          loading={busy === "cart"}
          status={status}
        />
      </div>
    </section>
  )
}
