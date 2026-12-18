---
phase: quick-261218-tk0
plan: 01
subsystem: ui
tags: [nuxt-ui, iconify, loading-spinner, a11y, reduced-motion, playwright]

# Dependency graph
requires:
  - phase: 08-motion-design-polish
    provides: Route-loading mask, AssistantDrawer streaming mask, and motion.spec.ts E2E invariants
provides:
  - Reusable theme-aware LoadingSpinner.vue component built on Nuxt UI v4 <UIcon mode="css">
  - Route-loading and AI streaming overlays wired to LoadingSpinner without altering live-region separation
  - Playwright E2E assertions for route-mask spinner normal-motion and reduced-motion animationName
affects: [ui, motion, a11y, assistant-drawer]

# Actuals
commits: 2
plan_head_before: c7840646f49983a3a44f81189be94b7ba2de9fa8
plan_head_after: 39e442052cda88021b14db686c0545a55b8995dd

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "LoadingSpinner root <div> with <UIcon mode=\"css\"> so mask.querySelector('span') and mask.locator('span').first() resolve directly to the animated spinner"
    - "Semantic token lookup maps (SIZE_CLASSES, COLOR_CLASSES) for cross-theme Nuxt UI v4 parity across dracula, emerald, nord, sunset, and daylight"

key-files:
  created:
    - markuswagner.cloud/app/components/LoadingSpinner.vue
  modified:
    - markuswagner.cloud/app/app.vue
    - markuswagner.cloud/app/components/AssistantDrawer.vue
    - markuswagner.cloud/tests/e2e/motion.spec.ts

key-decisions:
  - "Rendered LoadingSpinner with a root <div> and <UIcon mode=\"css\"> so existing [data-route-mask] span selectors hit the animated icon directly."
  - "Preserved pointer-events-none and aria-hidden=\"true\" on masks while keeping [role=\"status\"][aria-live=\"polite\"] outside masks."

patterns-established:
  - "Use <LoadingSpinner decorative /> inside aria-hidden overlay masks and keep polite live regions as siblings outside the mask."

requirements-completed:
  - QUICK-261218-tk0

coverage:
  - id: D1
    description: "Created reusable theme-aware LoadingSpinner.vue with Nuxt UI v4 <UIcon mode=\"css\">, size/color lookup maps, optional escaped label, decorative mode, and motion-reduce/print animation guards."
    requirement: "QUICK-261218-tk0"
    verification:
      - kind: other
        ref: "pnpm --dir markuswagner.cloud lint && pnpm --dir markuswagner.cloud typecheck"
        status: pass
    human_judgment: false
  - id: D2
    description: "Integrated LoadingSpinner into [data-route-mask] in app.vue and [data-streaming-mask] in AssistantDrawer.vue while preserving live-region separation and E2E motion invariants."
    requirement: "QUICK-261218-tk0"
    verification:
      - kind: e2e
        ref: "pnpm --dir markuswagner.cloud exec playwright test tests/e2e/motion.spec.ts"
        status: pass
      - kind: other
        ref: "pnpm --dir markuswagner.cloud generate"
        status: pass
    human_judgment: false

# Metrics
duration: 3min
completed: 2026-12-18
status: complete
---

# Quick Task 261218-tk0 Plan 01: Add Loading Spinner Summary

**Reusable theme-aware Nuxt UI v4 `LoadingSpinner` component integrated into the route-loading and AI streaming overlays with full reduced-motion, print, and live-region E2E verification**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-18T20:21:00Z
- **Completed:** 2026-12-18T20:23:50Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- Created `markuswagner.cloud/app/components/LoadingSpinner.vue` using `<UIcon mode="css">` resolved from `useAppConfig().ui?.icons?.loading || 'lucide:loader'`, typed `size`/`color` semantic token lookup maps, optional escaped `label`, `decorative` ARIA mode, and `animate-spin motion-reduce:animate-none print:animate-none`.
- Replaced the hardcoded border-spinner in `markuswagner.cloud/app/app.vue` `[data-route-mask]` and the ping dot in `markuswagner.cloud/app/components/AssistantDrawer.vue` `[data-streaming-mask]` with `<LoadingSpinner ... decorative />`, keeping `[role="status"][aria-live="polite"]` outside both masks.
- Extended `markuswagner.cloud/tests/e2e/motion.spec.ts` to verify `[data-route-mask]` spinner `animationName` is non-`'none'` under normal motion and `'none'` under `reduced-motion`.
- Passed `lint`, `typecheck`, `generate` (102 prerendered routes), and `playwright test tests/e2e/motion.spec.ts` (54 passed, 34 project-scoped skips, 0 failed).

## Task Commits

Each task was committed atomically using explicit file pathspecs (leaving unrelated pre-existing staged files untouched):

1. **Task 1: Create reusable theme-aware LoadingSpinner.vue component** - `ec25ce5` (feat)
2. **Task 2: Integrate LoadingSpinner into app.vue and AssistantDrawer.vue and verify motion E2E invariants** - `39e4420` (feat)

## Files Created/Modified
- `markuswagner.cloud/app/components/LoadingSpinner.vue` - Reusable Nuxt UI v4 spinner component supporting `size`, `color`, `label`, `decorative`, reduced-motion, and print guards.
- `markuswagner.cloud/app/app.vue` - Wired `[data-route-mask]` pill to `<LoadingSpinner size="sm" color="primary" decorative :label="routeLoading ? t('routeLoading') : undefined" />`.
- `markuswagner.cloud/app/components/AssistantDrawer.vue` - Wired `[data-streaming-mask]` to `<LoadingSpinner size="md" color="primary" decorative />`.
- `markuswagner.cloud/tests/e2e/motion.spec.ts` - Added normal-motion and reduced-motion `animationName` assertions on `mask.locator('span').first()`.

## Decisions Made
- Used a root `<div>` in `LoadingSpinner.vue` with `<UIcon mode="css">` so `mask.querySelector('span')` and `mask.locator('span').first()` hit the animated icon `<span>` directly without changing existing test selectors.
- Preserved separate `[role="status"][aria-live="polite"]` regions outside `[data-route-mask]` and `[data-streaming-mask]` and passed `decorative` inside both masks to avoid duplicating or hiding announcements.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Pre-existing staged changes from prior work were present in `.git/index`; task commits used explicit `git add <file>` and `git commit -- <file>` pathspecs so only the 4 task files were committed and unrelated staged work remained untouched.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for quick-task metadata commit and final wrap-up by the orchestrator.

---
*Quick Task: 261218-tk0*
*Completed: 2026-12-18*

## Self-Check: PASSED
- Files verified: `markuswagner.cloud/app/components/LoadingSpinner.vue`, `markuswagner.cloud/app/app.vue`, `markuswagner.cloud/app/components/AssistantDrawer.vue`, `markuswagner.cloud/tests/e2e/motion.spec.ts`, `.planning/quick/261218-tk0-add-loading-spinner/261218-tk0-SUMMARY.md`
- Commits verified on `main`: `ec25ce5`, `39e4420`
