/**
 * Where each catalogue piece is engraved, read off its studio photo
 * (`public/images/studio/<handle>-<view>.webp`, 960×1200). Values are percent of that
 * frame: centre x/y, width, height.
 *
 * - `rect` / `oval`: an engraving face the piece already has.
 * - `plate`: no flat face, so a metal plate is added to the base.
 * - `surface`: how light the face is, which decides the engraving colour.
 */
export type StudioArea = {
  shape: "rect" | "oval" | "plate"
  cx: number
  cy: number
  w: number
  h: number
  surface: "light" | "dark"
  /** Which photo faces the engraving (1-based). */
  view: number
}

const area = (
  shape: StudioArea["shape"],
  cx: number,
  cy: number,
  w: number,
  h: number,
  surface: StudioArea["surface"],
  view = 1
): StudioArea => ({ shape, cx, cy, w, h, surface, view })

export const STUDIO_AREAS: Record<string, StudioArea> = {
  "arched-gold-memento": area("oval", 49, 32.5, 34, 26, "light"),
  "arched-plate-memento": area("oval", 50, 54.5, 32, 24, "light"),
  "champion-figure-memento": area("rect", 48.5, 69, 19, 27, "light"),
  "championship-silver-bowl": area("plate", 49.5, 73, 24, 11, "dark"),
  "citation-plaque-with-crystal-torch": area("rect", 38, 56.5, 28, 31, "light"),
  "classic-gold-plate-memento": area("oval", 50.5, 34, 26, 20.5, "light"),
  "classic-silver-cup": area("plate", 49.5, 71.5, 24, 10, "dark"),
  "cricket-batsman-plaque": area("plate", 50, 82.5, 28, 9, "dark"),
  "cricket-batsman-trophy": area("plate", 49.5, 82, 19, 7, "dark"),
  "cricket-star-plaque": area("plate", 50, 83.5, 27, 8, "dark"),
  "cricket-stumps-plaque": area("plate", 51, 83.5, 27, 8, "dark"),
  "crown-crystal-trophy": area("plate", 49.5, 74.5, 17, 6, "dark"),
  "crystal-halo-award": area("plate", 49.5, 80, 16, 8, "dark"),
  "crystal-laurel-award": area("plate", 49, 80.5, 17, 8, "dark"),
  "crystal-ring-column": area("plate", 49.5, 80, 18, 8, "dark"),
  "crystal-sphere-award": area("plate", 50, 79, 15, 8, "dark"),
  "crystal-torch-award": area("plate", 51, 80, 14, 6, "dark"),
  "diamond-crown-trophy": area("plate", 50, 82, 17, 8, "dark"),
  "emblem-citation-plaque": area("rect", 51.5, 51.5, 31, 25, "light"),
  "emerald-oval-plate": area("oval", 51, 36, 50, 29, "light"),
  "five-star-medallion-plaque": area("rect", 49.5, 59.5, 18, 21, "light"),
  "football-player-plaque": area("plate", 50.5, 83.5, 27, 8, "dark"),
  "gilt-border-plaque": area("rect", 47.5, 48, 31, 46, "light"),
  "gilt-frame-plaque": area("rect", 50, 57, 48, 23, "dark"),
  "gold-arch-gate-memento": area("oval", 50, 50.5, 23, 17, "light"),
  "gold-arch-oval-memento": area("oval", 49.5, 53.5, 18, 21, "light"),
  "gold-leaf-citation-plaque": area("rect", 50.5, 43.5, 36, 38, "light"),
  "gold-ring-wall-plate": area("oval", 49.5, 50, 38, 30, "light"),
  "gold-statuette": area("plate", 49.5, 75, 19, 8, "dark"),
  "grace-figure-award": area("plate", 50, 73.5, 16, 8, "dark"),
  "grand-gilt-frame-with-pillar": area("rect", 40, 51, 30, 29, "dark"),
  "grand-lidded-cup": area("plate", 49.5, 76, 14, 7, "dark"),
  "handshake-memento": area("oval", 38, 45.5, 22, 18, "light"),
  "heritage-shield-plaque": area("rect", 50, 77.3, 50, 7, "light"),
  "heritage-silver-cup": area("plate", 50, 71.5, 20, 7, "dark"),
  "ivory-arch-frame-plaque": area("rect", 49.5, 64, 32, 17, "light"),
  "ivory-crest-frame-plaque": area("oval", 49.5, 48, 39, 40, "dark"),
  "ivory-crest-frame-with-crystal-award": area("oval", 39.5, 50, 33, 33, "dark"),
  "ivory-ruby-oval-memento": area("oval", 48.5, 47, 34, 38, "dark"),
  "ivory-wreath-memento": area("oval", 50, 37, 33, 26, "light"),
  "jewelled-frame-plaque": area("rect", 50.5, 43.5, 36, 38, "dark"),
  "jewelled-ivory-frame-plaque": area("rect", 48, 45, 35, 39, "dark"),
  "jewelled-plaque-with-crystal-column": area("rect", 36.5, 53, 21, 23, "dark"),
  "laurel-medallion-plaque": area("rect", 50, 60.5, 30, 33, "light"),
  "laurel-panel-plaque": area("rect", 51.5, 45.5, 21, 26, "light"),
  "marble-oval-with-gold-bouquet": area("oval", 36, 35.5, 24, 28, "light"),
  "marble-plate-with-crystal-wave": area("oval", 36.5, 48, 25, 20, "light"),
  "medallion-figure-award": area("plate", 49.5, 76, 14, 8, "dark"),
  "medallion-wave-plaque": area("rect", 52, 57, 22, 19, "light"),
  "mirror-arch-frame": area("oval", 49.5, 44.5, 22, 25, "light"),
  "onyx-oval-frame-memento": area("oval", 36, 49, 28, 28, "dark"),
  "ornate-gold-frame-plaque": area("rect", 50, 44, 30, 32, "light"),
  "oval-frame-with-lion-pillar": area("oval", 38, 52.5, 22, 23, "dark"),
  "oval-gilt-frame-memento": area("oval", 48.5, 43, 34, 34, "dark"),
  "oval-wreath-memento": area("oval", 48, 40, 28, 32, "light"),
  "peacock-gold-plaque": area("rect", 42, 51, 42, 46, "light"),
  "peacock-lantern-memento": area("rect", 43, 41, 36, 42, "light"),
  "peacock-medallion-plaque": area("rect", 50, 60, 27, 30, "light"),
  "pillar-medallion-stand": area("oval", 50.5, 27, 32, 21, "light"),
  "rising-star-award": area("plate", 49.5, 74, 17, 6, "dark"),
  "rosewood-ring-memento": area("oval", 49, 42, 42, 30, "dark"),
  "royal-gilt-citation-plaque": area("rect", 50, 56, 42, 23, "dark"),
  "royal-lidded-cup": area("plate", 51, 78, 17, 8, "dark"),
  "ruby-gold-plate-memento": area("oval", 50, 33.5, 34, 26, "light"),
  "ruby-ring-plate-with-gold-fan": area("oval", 37, 58, 27, 21, "dark"),
  "ruby-star-wave-plaque": area("rect", 51, 55, 21, 20, "light"),
  "sail-medallion-plaque": area("rect", 45, 53.5, 18, 22, "light"),
  "scroll-memento-with-crystal": area("rect", 48, 50, 36, 44, "dark"),
  "shooting-star-plaque": area("rect", 54.5, 54, 29, 34, "light"),
  "silver-citation-plaque": area("rect", 50, 45, 34, 38, "light"),
  "silver-petal-plate-memento": area("oval", 50, 39, 40, 32, "light"),
  "silver-plate-with-shooting-star": area("oval", 38, 39, 34, 25, "light"),
  "silver-ring-memento": area("oval", 50, 38, 42, 33, "light"),
  "silver-wave-frame-memento": area("rect", 48, 47, 31, 31, "dark"),
  "star-column-trophy": area("plate", 50, 80, 18, 7, "dark", 2),
  "star-flame-award": area("plate", 49.5, 74, 14, 8, "dark"),
  "star-medallion-plaque": area("rect", 57, 53, 20, 21, "light"),
  "star-shield-memento": area("rect", 50, 37, 46, 38, "dark"),
  "star-window-memento": area("rect", 51, 72, 40, 16, "dark"),
  "starfield-citation-plaque": area("rect", 51, 47, 28, 44, "light"),
  "sunburst-plate-with-crystal-figure": area("rect", 50, 80, 68, 8, "light"),
  "team-spirit-award": area("plate", 49.5, 70.5, 19, 6, "dark"),
  "triangle-star-memento": area("rect", 49, 79.5, 46, 12, "dark"),
  "tricolour-wave-plaque": area("rect", 51, 38.5, 25, 30, "light"),
  "twin-pillar-citation-stand": area("rect", 48.5, 53.5, 28, 28, "light"),
  "wave-gilt-frame-plaque": area("rect", 50.5, 45, 34, 37, "dark"),
}

export function studioArea(handle: string | null | undefined): StudioArea | undefined {
  return handle && Object.hasOwn(STUDIO_AREAS, handle) ? STUDIO_AREAS[handle] : undefined
}
