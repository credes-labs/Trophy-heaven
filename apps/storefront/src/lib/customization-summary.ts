/** What a customer asked for on a line, from the metadata the design studio writes. */
type Meta = Record<string, unknown> | null | undefined

/** The finished-piece image, when the studio made one for this line. */
export function customProof(meta: Meta): string | undefined {
  return meta?.customization_mode === "photo" && typeof meta.preview_url === "string" && meta.preview_url
    ? meta.preview_url
    : undefined
}

/** "Excellence Award / Ananya Rao", or null when the line has no engraving. */
export function engravedText(meta: Meta): string | null {
  const configuration = meta?.configuration as { engraving?: Record<string, unknown> } | undefined
  const lines = ["title", "name", "detail"]
    .map((k) => configuration?.engraving?.[k])
    .filter((v): v is string => typeof v === "string" && v.trim() !== "")
  return lines.length ? lines.join(" / ") : null
}
