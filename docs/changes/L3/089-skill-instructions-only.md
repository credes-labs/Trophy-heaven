# 089 — Design skills kept as instructions only

- Date: 2026-12-25 · Branch: cursor/quieter-workshop-2f7d · Status: in-progress
- Layer-2 anchor: WP-138

## Context / why

PR #5 targets `main`, so its diff includes the design-skill install from [L3/086](086-design-skills-install.md). That install copied full upstream trees. Taste Skill alone was about 3,531 files and 122 MB, including photos, HTML examples, scripts, and a pattern library. The pull request was about 3,931 files and 437,000 added lines and was not reviewable. The Quieter Workshop layout and the approved copy cleanup stay. The wholesale skill clones do not land.

## Decisions made (and alternatives rejected)

- Keep each design skill in the repo so later agents can still read it, but only the Markdown instructions and the skill's own license file.
- Drop scripts, photo libraries, HTML demos, videos, generated indexes, caches, and example apps. Those are upstream repository assets, not the instructions a reviewer needs.
- Replace the duplicate Impeccable tree under `.cursor/skills/impeccable` with a symlink to `.agents/skills/impeccable`, matching the other skills. The Impeccable agent notes under `.claude/agents/`, `.codex/agents/`, and `.cursor/agents/` stay; they are short instruction files.
- Leave `skills-lock.json` as the record of the upstream source and commit. The hashes describe the original full copies, so a Skills CLI reinstall would restore the upstream trees and should not be run casually.
- Do not rewrite [L3/086](086-design-skills-install.md). This entry corrects what the branch now contains.

## Changes (file → what)

- `.agents/skills/unslop/`, `unslop-design/`, `impeccable/`, `design-taste-frontend/`, `frontend-design/` — Markdown instructions and root license files only
- `.cursor/skills/impeccable` — symlink to `.agents/skills/impeccable`
- Storefront layout, copy cleanup, routes, and commerce files — unchanged by this entry

## Gotchas for future work

- Taste Skill and Impeccable still describe Node helpers and photo tools in their Markdown. Those programs are no longer in the tree. Follow the written guidance, or install the upstream skill outside the repo if a later task needs the tools.
- `skills-lock.json` still points at the full upstream commits. Do not treat a lock hash mismatch as a reason to recommit the clones.

## Verification (commands + evidence)

The branch diff against `main` is 326 files, 18,547 insertions, and 2,202 deletions. Of those, 136 files are design-skill Markdown and license files under `.agents/skills/`. Storefront files are the Quieter Workshop layout and the approved cleanup: 156 files, +924/−2,187. Root `pnpm lint && pnpm typecheck && pnpm test` passed. Lint reported the existing Medusa warnings and one storefront warning, and no errors. CI is recorded on the pull request after the push.
