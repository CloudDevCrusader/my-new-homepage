---
phase: 05-i18n
plan: 02
subsystem: ui
tags: [nuxt, i18n, fallback, seo, noindex]
requires:
  - phase: 05-i18n
    provides: "Generated DE overrides and EN fallback report"
provides:
  - "Merge-by-id DE/EN runtime queries for imported collections"
  - "sourceLocale detail resolution and fallback noindex metadata"
  - "Fallback noindex metadata on imported DE lists and experience"
affects: [hreflang, phase-5-verification, e2e]
actuals:
  tokens: 1100
  tasks: 2
  commits: 1
tech-stack:
  added: []
  patterns:
    - "Localized imported lists preserve EN ordering and replace matching rows by stable id/path basename"
    - "Fallback SEO metadata is emitted only for imported content resolved from EN"
key-files:
  created: []
  modified:
    - markuswagner.cloud/app/composables/useImported.ts
    - markuswagner.cloud/app/components/FolioMeta.vue
    - markuswagner.cloud/app/pages/works/[slug].vue
    - markuswagner.cloud/app/pages/writing/[slug].vue
    - markuswagner.cloud/app/pages/works/index.vue
    - markuswagner.cloud/app/pages/writing/index.vue
    - markuswagner.cloud/app/pages/experience.vue
key-decisions:
  - "DE list queries always start from the complete EN list, replacing only matching DE records."
  - "Fallback list pages use noindex, follow when any row resolves from EN; static DE pages remain untouched."
patterns-established:
  - "Detail queries expose `{ page, sourceLocale }` while the existing page-only helper remains backward-compatible."
requirements-completed: [I18N-01, I18N-02]
coverage:
  - id: D1
    description: "DE imported lists merge overrides over the complete EN list"
    requirement: I18N-01
    verification:
      - kind: other
        ref: "pnpm generate"
        status: pass
    human_judgment: false
  - id: D2
    description: "EN-fallback imported DE detail pages carry noindex, follow"
    requirement: I18N-02
    verification:
      - kind: automated_ui
        ref: "generated /de/works/brother-truck-showcase.html robots meta"
        status: pass
    human_judgment: false
  - id: D3
    description: "Runtime implementation passes type and lint checks"
    verification:
      - kind: other
        ref: "pnpm typecheck && pnpm lint"
        status: pass
    human_judgment: false
duration: 8min
completed: 2026-12-13
status: complete
---

# Phase 5: i18n — Plan 02 Summary

**Imported DE routes now merge complete EN lists with localized overrides and mark EN-fallback pages noindex.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-13T06:02:00Z
- **Completed:** 2026-12-13T06:10:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- Reworked imported list queries to merge DE rows into the complete EN-ordered list by id/path basename.
- Added source-locale detail resolution and noindex metadata for fallback detail, list, and experience routes.
- Verified typecheck, lint, and static generation; generated fallback detail HTML contains `robots="noindex, follow"` while EN output retains `robots="index, follow"`.

## Task Commits

1. **Task 1 + Task 2: Runtime fallback and noindex wiring** - `eac8243`

**Plan metadata:** pending STATE/ROADMAP closeout

## Decisions Made

- A missing localized detail record falls back to EN, while a localized list always preserves all EN rows.
- Noindex is limited to imported content fallback pages; static DE content remains indexable.

## Deviations from Plan

### Auto-fixed Issues

**1. FolioMeta template roots violated the repository Vue lint rule**
- **Found during:** lint verification
- **Issue:** Adding FolioMeta beside ProjectDetail created multiple template roots.
- **Fix:** Wrapped both detail-page children in a single root element.
- **Verification:** `pnpm lint` passed.
- **Committed in:** `eac8243`

**Total deviations:** 1 auto-fixed

## Issues Encountered

- Static generation initially failed because `better-sqlite3` was compiled for a different Node ABI. Rebuilding the targeted native dependency fixed generation; no manifest changes were needed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 05-03 can add locale-head hreflang links and verify the language switcher across these runtime routes.
- Playwright E2E setup is not yet present; browser coverage remains to be added separately.

---
*Phase: 05-i18n*
*Completed: 2026-12-13*
