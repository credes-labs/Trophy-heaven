import type { Metadata } from "next"
import { Suspense } from "react"
import { HeroSection } from "@/components/sections/hero-section"
import { HomeCategories } from "@/components/sections/editions/categories"
import { SelectedEditions } from "@/components/sections/editions/selected-editions"
import { EDITION_PRODUCTS, type LiveEdition } from "@/components/sections/editions/constants"
import { getProductsByHandles } from "@/lib/data/catalog"
import { productPrice } from "@/lib/product-filters"
import { AboutSection } from "@/components/sections/about-section"
import { WoodenFeatureSection } from "@/components/sections/wooden-feature"
import { ProductsCategoriesSection } from "@/components/sections/products-categories-section"
import { RecentWorkSection } from "@/components/sections/recent-work"
import { MaterialsSection } from "@/components/sections/materials"
import { SignupSection } from "@/components/sections/signup"
import { getSiteUrl } from "@/lib/site-url"
import { SHARE_IMAGE } from "@/lib/images"

/** ISR: refresh the homepage every five minutes. */
export const revalidate = 300

const homeUrl = `${getSiteUrl()}/`
const title = "Custom Trophies, Awards & Engraved Plaques | Trophy Heaven India"
const description =
  "Shop custom trophies, corporate awards, sports cups and engraved plaques made in India. Preview your engraving or request a quote for bulk orders."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Trophy Heaven",
    locale: "en_IN",
    url: homeUrl,
    title,
    description,
    images: [SHARE_IMAGE],
  },
}

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Trophy Heaven",
  url: homeUrl,
}

/**
 * Editorial top (white poster hero → categories → selected editions), then the
 * story sections. Explore is no longer on the homepage: Selected Editions is
 * the same filterable product grid in the reference layout.
 */
export default async function HomePage() {
  const found = await getProductsByHandles(EDITION_PRODUCTS.map((p) => p.id))
  const live: Record<string, LiveEdition> | null = found
    ? Object.fromEntries(
        [...found].map(([handle, p]) => [handle, { title: p.title ?? "", amount: productPrice(p) }])
      )
    : null
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }}
      />
      <HeroSection />
      <HomeCategories />
      <SelectedEditions live={live} />
      <WoodenFeatureSection />
      <Suspense fallback={null}>
        <RecentWorkSection />
      </Suspense>
      <AboutSection />
      <MaterialsSection />
      <ProductsCategoriesSection />
      <SignupSection />
    </>
  )
}
