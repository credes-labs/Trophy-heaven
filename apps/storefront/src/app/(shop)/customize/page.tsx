import type { Metadata } from "next"
import { EditorialShell } from "@/components/layout/editorial/editorial-shell"
import { PhotoStudio } from "@/components/features/customize/configurator/photo-studio"
import { PlaqueConfigurator } from "@/components/features/customize/configurator/plaque-configurator"
import { getProductByHandle } from "@/lib/data/catalog"
import { getStudioCatalog } from "@/lib/data/studio"
import { PLAQUE_HANDLE, parseConfig, sizeForVariant } from "@/lib/configurator/plaque"
import { parsePhotoConfig } from "@/lib/configurator/photo-studio"
import { studioChoice, studioPiece } from "@/lib/configurator/studio-pieces"
import { stageViews } from "@/lib/stage-photos"
import { toPlaqueVariants } from "@/lib/configurator/variants"

export const metadata: Metadata = {
  title: "Design Studio",
  description:
    "Choose any trophy, cup or memento, add your engraving and logo, and see it on the piece before you order.",
  alternates: { canonical: "/customize" },
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default async function CustomizeLandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const choice = studioChoice(params)
  const handle = choice.kind === "photo" ? choice.handle : studioPiece(choice.id).handle
  const [product, catalog] = await Promise.all([
    getProductByHandle(handle),
    getStudioCatalog().catch(() => []),
  ])
  const variants = toPlaqueVariants(product)

  if (choice.kind === "photo") {
    return (
      <EditorialShell className="fixed inset-0 z-30 h-dvh overflow-hidden overscroll-none">
        <PhotoStudio
          key={handle}
          product={product ? { id: product.id, title: product.title ?? handle, handle } : null}
          handle={handle}
          title={product?.title ?? catalog.find((e) => e.piece === handle)?.title ?? "Trophy"}
          area={choice.area}
          views={Array.from({ length: stageViews(handle) }, (_, i) => `/images/studio/${handle}-${i + 1}.webp`)}
          variants={variants}
          initialVariantId={first(params.variant)}
          initialConfig={parsePhotoConfig(params)}
          catalog={catalog}
          designId={first(params.design)}
        />
      </EditorialShell>
    )
  }

  const award = choice.id === "plaque" ? undefined : choice.id
  const config = parseConfig(params)
  // A `variant` id (PDP links, saved 2D links) is the source of truth for size.
  const size = award ? "m" : (sizeForVariant(variants, first(params.variant)) ?? config.size)

  return (
    <EditorialShell className="fixed inset-0 z-30 h-dvh overflow-hidden overscroll-none">
      <PlaqueConfigurator
        key={choice.id}
        award={award}
        restoreDraft={!first(params.face)}
        catalog={catalog}
        product={
          product
            ? {
                id: product.id,
                title: product.title ?? "Engraved plaque",
                handle: product.handle ?? PLAQUE_HANDLE,
                thumbnail: product.thumbnail ?? null,
              }
            : null
        }
        variants={variants}
        initialConfig={{
          ...config,
          size,
          ...(award
            ? ({ pshape: "rect", art: "plate", emblem: "none", mount: "desk" } as const)
            : {}),
        }}
        initialMode={first(params.mode) === "2d" ? "2d" : "3d"}
        designId={first(params.design)}
      />
    </EditorialShell>
  )
}
