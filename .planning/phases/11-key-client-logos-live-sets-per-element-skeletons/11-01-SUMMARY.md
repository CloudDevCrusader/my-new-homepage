---
phase: 11-key-client-logos-live-sets-per-element-skeletons
plan: 01
subsystem: importer
tags: [notion-importer, zod-schema, client-logos, audio-embeds, allowlist, tracer, clnt-01, sound-01]
dependency_graph:
  requires: [phase-10-design-refresh-content]
  provides: [clients-frontmatter-schema, audio-embeds-frontmatter-schema, audio-embeds-allowlist-helper, extracted-client-logos, extracted-audio-embeds]
  affects: [11-03, 11-06, content-en-profile, content-de-profile, public-notion-assets]
tech_stack:
  added: []
  patterns: [zod-optional-frontmatter-extension, pure-url-allowlist-helper, fail-closed-embed-extraction, importer-asset-pruning-retention]
key_files:
  created:
    - app/utils/audioEmbeds.ts
    - public/notion/ritter-sport.webp
    - public/notion/zermatt.jpeg
    - public/notion/daimler.jpeg
    - public/notion/porsche.webp
    - public/notion/landeshauptstadt-stuttgart-logo.jpeg
    - public/notion/kornwestheim.jpg
    - public/notion/kaercher.webp
    - public/notion/dnb.webp
  modified:
    - schemas/content-frontmatter.ts
    - importer/profile.ts
    - importer/run.ts
    - content/en/profile/profile.md
    - content/de/profile/profile.md
    - import-report.md
decisions:
  - Kept schemas/content-frontmatter.ts zod-only with CONTENT_TYPES unchanged; made clients[] and audioEmbeds[] optional and title inside audioEmbeds optional so sparse records stay valid (MODEL-02, D-06)
  - Used non-numeric slug IDs (soundcloud-playlist, mixcloud-diox-dj) so the 10-digit SoundCloud playlist ID remains strictly inside https:// URLs and passes tests/importer/pii.test.ts
  - Extracted markdown link targets first, blanked them out, then scanned bare scheme URLs, dangerous schemes (javascript:, data:, vbscript:), and bare protocol-relative // URLs before passing every candidate through parseAudioEmbed() so My Sound fails closed
  - Retained clients[].logo entries in importer/run.ts referenced set so all 8 sanitized logos survive asset pruning into public/notion/ (34 total assets)
  - Zero new npm packages installed; importer/split.ts MAP and uncommitted/flag files left untouched
metrics:
  duration_min: ~4
  completed_date: 2026-12-28
  tasks: 2
  commits: 1
  plan_head_before: 18b3acb10c8d19c7f08d7a8945eba3a30bea5fd0
  plan_head_after: 23f067e9ca3eb476751cec43cced11607138fefe
actuals:
  tokens: 3982
  tasks: 2
  commits: 1
status: complete
---

# Phase 11 Plan 01: Offline Data Pipeline Tracer Summary

**One-liner:** Extended the shared Zod frontmatter schema with optional `clients[]` and `audioEmbeds[]`, added pure HTTPS exact-host allowlist helper `app/utils/audioEmbeds.ts`, implemented fail-closed extraction of all 8 Key Client logos and both My Sound embeds (SoundCloud + Mixcloud) in `importer/profile.ts`, and updated `importer/run.ts` asset pruning so all 8 sanitized logo files survive into `public/notion/` and propagate to EN/DE profile content.

## Completed Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (tracer) | End-to-end schema, host allowlist, fail-closed importer extraction & asset regeneration | `23f067e` | `schemas/content-frontmatter.ts`, `app/utils/audioEmbeds.ts`, `importer/profile.ts`, `importer/run.ts`, `content/en/profile/profile.md`, `content/de/profile/profile.md`, `import-report.md`, `public/notion/{ritter-sport.webp,zermatt.jpeg,daimler.jpeg,porsche.webp,landeshauptstadt-stuttgart-logo.jpeg,kornwestheim.jpg,kaercher.webp,dnb.webp}` |
| 2 (auto) | Smoke-check fail-closed URL rejection, 8 public logo assets & report integrity | (read-only verification) | `importer/profile.ts`, `app/utils/audioEmbeds.ts`, `import-report.md` |

## Verification

- `pnpm import:notion && pnpm vitest run tests/importer/importer.test.ts tests/importer/integrity.test.ts tests/importer/pii.test.ts` — exited 0:
  - `[importer/corpus] corpus size 33.42 KB (within 40 KB green budget)`
  - `import:notion wrote 24 page(s), 34 asset(s)`
  - `integrity: ok`
  - `tests/importer/pii.test.ts` (6/6 passed), `tests/importer/importer.test.ts` (16/16 passed), `tests/importer/integrity.test.ts` (9/9 passed) — **31/31 passed**
- Pre-commit hook on `23f067e` — passed (`eslint .`, `pnpm -r typecheck`, `pnpm --filter infrastructure test:unit` 18/18 passed)
- Task 2 smoke check (`pnpm exec tsx -e ... && pnpm typecheck`) — exited 0:
  - All 8 sanitized logos verified present in `public/notion/`
  - `import-report.md` contains `34 asset(s)` and `integrity: ok`
  - All 7 synthetic bad URLs (`http://w.soundcloud.com/player/?url=x`, `javascript:alert(1)`, `data:text/html,hi`, `vbscript:msgbox(1)`, `[x](//w.soundcloud.com/player/)`, `//w.soundcloud.com/player/`, `https://indify.co/widgets/x`) rejected deterministically (non-`TypeError`, matching allowlist/embed/URL error message)
  - Output: `pipeline smoke ok`, `tsc --noEmit` exited 0
- Untouched boundary check — `package.json`, `importer/split.ts`, `server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, `tests/server/flags.test.ts` have zero diff since `18b3acb10c8d19c7f08d7a8945eba3a30bea5fd0`

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None — all 8 Key Client logos and both My Sound audio embeds are extracted deterministically from `notion-export/` into EN/DE profile frontmatter and `public/notion/`.

## Threat Flags

None — no new security-relevant surface introduced outside the plan's threat model (T-11-01, T-11-02, T-11-03, T-11-SC all mitigated as specified).

## Self-Check: PASSED

- All 15 created/modified planned artifacts verified present on disk (`FOUND`)
- Commit `23f067e` verified ancestor of `HEAD`
- `content/en/profile/profile.md` and `content/de/profile/profile.md` both contain all 8 proper-noun `clients` entries (including `/notion/landeshauptstadt-stuttgart-logo.jpeg`) and both `audioEmbeds` entries (`soundcloud-playlist`, `mixcloud-diox-dj`) with zero `indify.co` URLs
- `import-report.md` reports `34 asset(s)` and `integrity: ok`
- Zero new npm packages; untouched Phase 10 / feature flag / `importer/split.ts` files verified clean
