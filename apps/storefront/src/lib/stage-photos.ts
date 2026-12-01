/**
 * Our seeded photos that have a crimson-stage version in `public/images/collection/stage/`
 * (handle → number of views). Until the backend's `stage-photos` catalogue update has run,
 * product URLs still point at the older grey-tile copies in file storage; this maps those to
 * the stage version. Only files stored before the stage photos existed are mapped, so any
 * photo the owner uploads later always wins, and the map is inert after the update.
 */
const STAGE_VIEWS: Record<string, number> = {
  "achievement-statuette": 1,
  "arched-gold-memento": 1,
  "arched-plate-memento": 1,
  "ascent-figure-award": 1,
  "champion-figure-memento": 1,
  "championship-silver-bowl": 3,
  "citation-plaque-with-crystal-torch": 1,
  "classic-gold-plate-memento": 1,
  "classic-silver-cup": 4,
  "cricket-batsman-plaque": 1,
  "cricket-batsman-trophy": 3,
  "cricket-star-plaque": 1,
  "cricket-stumps-plaque": 1,
  "crown-crystal-trophy": 2,
  "crystal-halo-award": 2,
  "crystal-laurel-award": 3,
  "crystal-ring-column": 2,
  "crystal-sphere-award": 3,
  "crystal-torch-award": 3,
  "diamond-crown-trophy": 3,
  "emblem-citation-plaque": 1,
  "emerald-oval-plate": 1,
  "engraved-wooden-plaque": 1,
  "five-star-medallion-plaque": 1,
  "football-player-plaque": 1,
  "gilt-border-plaque": 1,
  "gilt-frame-plaque": 2,
  "gold-arch-gate-memento": 1,
  "gold-arch-oval-memento": 1,
  "gold-leaf-citation-plaque": 1,
  "gold-ring-wall-plate": 1,
  "gold-statuette": 2,
  "grace-figure-award": 3,
  "grand-gilt-frame-with-pillar": 1,
  "grand-lidded-cup": 3,
  "handshake-memento": 3,
  "heritage-shield-plaque": 1,
  "heritage-silver-cup": 3,
  "ivory-arch-frame-plaque": 1,
  "ivory-crest-frame-plaque": 1,
  "ivory-crest-frame-with-crystal-award": 1,
  "ivory-ruby-oval-memento": 1,
  "ivory-wreath-memento": 1,
  "jewelled-frame-plaque": 1,
  "jewelled-ivory-frame-plaque": 1,
  "jewelled-plaque-with-crystal-column": 1,
  "laurel-medallion-plaque": 1,
  "laurel-panel-plaque": 1,
  "marble-oval-with-gold-bouquet": 1,
  "marble-plate-with-crystal-wave": 1,
  "medallion-figure-award": 3,
  "medallion-wave-plaque": 1,
  "mirror-arch-frame": 1,
  "onyx-oval-frame-memento": 1,
  "ornate-gold-frame-plaque": 1,
  "oval-frame-with-lion-pillar": 1,
  "oval-gilt-frame-memento": 1,
  "oval-wreath-memento": 1,
  "peacock-gold-plaque": 1,
  "peacock-lantern-memento": 1,
  "peacock-medallion-plaque": 1,
  "pillar-medallion-stand": 1,
  "rising-star-award": 3,
  "rosewood-ring-memento": 1,
  "royal-gilt-citation-plaque": 1,
  "royal-lidded-cup": 3,
  "ruby-gold-plate-memento": 1,
  "ruby-ring-plate-with-gold-fan": 1,
  "ruby-star-wave-plaque": 1,
  "sail-medallion-plaque": 1,
  "scroll-memento-with-crystal": 1,
  "shooting-star-plaque": 1,
  "silver-citation-plaque": 1,
  "silver-petal-plate-memento": 1,
  "silver-plate-with-shooting-star": 1,
  "silver-ring-memento": 1,
  "silver-wave-frame-memento": 1,
  "star-column-trophy": 3,
  "star-flame-award": 3,
  "star-medallion-plaque": 1,
  "star-shield-memento": 1,
  "star-window-memento": 1,
  "starfield-citation-plaque": 1,
  "sunburst-plate-with-crystal-figure": 1,
  "team-spirit-award": 3,
  "triangle-star-memento": 1,
  "tricolour-wave-plaque": 1,
  "twin-pillar-citation-stand": 1,
  "wave-gilt-frame-plaque": 1,
}

/** How many photos a catalogue piece has. */
export const stageViews = (handle: string) => STAGE_VIEWS[handle] ?? 1

const LEGACY_NAMES: Record<string, string> = {
  "plaque-engraved.webp": "engraved-wooden-plaque-1.webp",
  "trophy-figure-award.webp": "ascent-figure-award-1.webp",
  "trophy-achievement-statuette.webp": "achievement-statuette-1.webp",
}

/** 2026-11-30 09:05 UTC, when the stage photos were published. */
const STAGE_PUBLISHED_MS = 1796029551000

/** `/images/collection/stage/…` for an old stored copy of a seeded photo, else null. */
export function stagePhotoFor(url: string): string | null {
  const match = /\/static\/(\d{13})-([a-z0-9-]+\.webp)(?:[?#]|$)/.exec(url)
  if (!match || Number(match[1]) >= STAGE_PUBLISHED_MS) return null
  const file = LEGACY_NAMES[match[2]!] ?? match[2]!
  const parts = /^(.+)-([1-9])\.webp$/.exec(file)
  if (!parts || Number(parts[2]) > (STAGE_VIEWS[parts[1]!] ?? 0)) return null
  return `/images/collection/stage/${file}`
}
