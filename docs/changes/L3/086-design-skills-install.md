# 086 — Design skills installed for later storefront work

- Date: 2026-12-25 · Branch: cursor/install-design-skills-dbe7 · Status: in-progress
- Layer-2 anchor: WP-135

## Context / why

The owner asked to install five design skills and use them to improve the storefront. The skills require an audit, a score, and approval before a layout cleanup. This change installs the skills and records that gate. Storefront files are unchanged.

## Decisions made (and alternatives rejected)

- Real skill files live in `.agents/skills/`, matching the existing Vercel skills. `.claude/skills/` and `.cursor/skills/` point at those copies, except Impeccable’s official installer, which also wrote a real tree at `.cursor/skills/impeccable` and agent files under `.claude/agents/`, `.codex/agents/`, and `.cursor/agents/`.
- Existing Vercel skills were left in place. `skills-lock.json` moved to version 2 because the Skills CLI rewrote it; the four original Vercel `computedHash` values were restored.
- `npx skills add marcosnovo/unslop-design` failed on a YAML parse error, so that skill was copied from commit `b60cb400dee864b470d7de66c16998d183733eb0` (v1.14.3), without `.git`, `tests`, or `.github`.
- Impeccable was installed with `npx impeccable install -y --project --providers=claude,codex,cursor --no-hooks`. The design hook was not installed.
- No storefront edit was applied. Unslop stops after the direction. Unslop-design waits for a yes before project files change. Impeccable critique and audit do not fix. Taste critiques the largest issue first. Frontend Design plans before building. Brand eyebrows, the official mark, and the current palette stay.

## Changes (file → what)

- `.agents/skills/unslop/` — unslop, commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`
- `.agents/skills/unslop-design/` — unslop-design v1.14.3, commit `b60cb400dee864b470d7de66c16998d183733eb0`
- `.agents/skills/impeccable/` — Impeccable skill 4.13.21, engine 0.1.56, commit `baf94cc174f06237455ae511b7c0fff5ee38390f`
- `.agents/skills/design-taste-frontend/` — Taste Skill 2.6, commit `bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb` (about 122 MB, including the photo library)
- `.agents/skills/frontend-design/` — Anthropic frontend-design, commit `719bc4d770751e89b8937629f83a2f87bcdef070`
- `.claude/skills/{unslop,unslop-design,impeccable,design-taste-frontend,frontend-design}` — symlinks
- `.cursor/skills/{unslop,unslop-design,design-taste-frontend,frontend-design}` — symlinks; `.cursor/skills/impeccable` is the installer copy
- `skills-lock.json` — Skills CLI entries for unslop, Taste, and frontend-design
- `docs/changes/` — this entry

## Gotchas for future work

- Do not treat the unslop-design source score of 21/100 as a redesign brief. Most hits are brand hexes, fluid `em` type, and tracked-cap eyebrows the brand contract keeps.
- Rendered contrast failures that report cream header text at 1.13:1 on the homepage, and shop text at 1:1, did not match the screenshots. Header cream sits on the burgundy hero. Shop text sits on white.
- The local catalogue was empty and product pages stayed on “Loading…” because Medusa on port 9000 was not running. Do not judge product-card layout from that session.
- Taste Skill’s photo library is large. Keep it if later work needs the skill’s photo tools.

## Verification (commands + evidence)

Each installed skill has a readable `SKILL.md` under `.agents/skills/`, `.claude/skills/`, and `.cursor/skills/`. Local storefront pages were opened at 1440×900 and 390×844: home, shop, trophies, about, contact, cart, login, product, privacy, and customize. `unslop-score.py` on `apps/storefront/src` reported 21/100. With brand rules allowed (`tracked-caps`, `raw-color`, `arbitrary-value`) it reported 41/100. No storefront code changed, so lint, typecheck, and unit tests were not rerun.
