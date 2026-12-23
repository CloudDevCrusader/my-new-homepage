---
phase: 09-discovery-tour
plan: 01
subsystem: ui
tags: [nuxt-ui, feature-flags, discovery-tour, i18n, vitest, typescript]

# Dependency graph
requires:
  - phase: 08-motion-and-accessibility
    provides: "Focus ring contract, reduced-motion tokens, and E2E DOM invariants respected by tour step selectors"
provides:
  - "Default-off 'discovery-tour' Vercel feature flag in server/api/flags.get.ts and app/composables/useFeatureFlags.ts"
  - "Framework-free discovery tour engine in app/utils/discoveryTour.ts (constants, 6-step registry, prototype-safe storage parsing, dynamic target filtering, viewport-clamped popover geometry)"
  - "Bilingual EN and polite-Sie DE tour i18n bundles registered under tour namespace in i18n/locales/messages.ts"
  - "Node Vitest coverage for flags, storage security, dynamic step filtering, viewport positioning, and 100% EN/DE i18n parity"
affects: [09-02-PLAN, 09-03-PLAN, 09-04-PLAN]

# Actuals (#2632)
actuals:
  tokens: 6799
  tasks: 2
  commits: 0
plan_head_before: f5200544bea77a37d0e764caa0dc98e26dcefb41
plan_head_after: f5200544bea77a37d0e764caa0dc98e26dcefb41

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Framework-free pure utility module under app/utils/ for Node Vitest execution without Nuxt/Vue runtime"
    - "Strict allowlisted JSON parsing constructing fresh literals to eliminate prototype-pollution vectors on localStorage state"
    - "Domain-split bilingual EN/DE i18n namespace verified via recursive leaf-key parity tests"

key-files:
  created:
    - app/utils/discoveryTour.ts
    - i18n/locales/en/tour.json
    - i18n/locales/de/tour.json
    - tests/unit/discoveryTour.test.ts
  modified:
    - server/api/flags.get.ts
    - app/composables/useFeatureFlags.ts
    - i18n/locales/messages.ts
    - tests/server/flags.test.ts

key-decisions:
  - "Kept app/utils/discoveryTour.ts 100% framework-free (zero Vue/Nuxt imports) so all storage, filtering, and geometry logic executes directly in Vitest's node environment"
  - "Used Object.prototype.hasOwnProperty checks and fresh object-literal construction in parseTourState() so untrusted localStorage JSON cannot pollute Object.prototype or leak arbitrary keys"
  - "Kept package.json and pnpm-lock.yaml completely untouched (zero external tour libraries added per D-03)"

patterns-established:
  - "Discovery tour feature flag gating: 'discovery-tour' defaults to false across server/api/flags.get.ts and app/composables/useFeatureFlags.ts (D-06)"
  - "Dynamic step resolution: resolveMountedSteps() filters readonly DISCOVERY_TOUR_STEPS by non-null positive-area rects without mutating the registry (D-04)"
  - "Viewport-clamped popover geometry: computeTourCardPosition() auto-flips preferred edges and clamps within 16px margins across desktop and 375px mobile viewports"

requirements-completed: [TOUR-01, TOUR-02, TOUR-03]

coverage:
  - id: D1
    description: "Default-off 'discovery-tour' feature flag across server/api/flags.get.ts and app/composables/useFeatureFlags.ts"
    requirement: "TOUR-01"
    verification:
      - kind: unit
        ref: "tests/server/flags.test.ts#server/api/flags.get > loads and returns default flag values when Vercel Flags is unreachable"
        status: pass
    human_judgment: false
  - id: D2
    description: "Strict versioned localStorage persistence (parseTourState, serializeTourState, shouldShowTourInvite) rejecting malformed and prototype-pollution payloads"
    requirement: "TOUR-01"
    verification:
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts#discovery tour persistence and security"
        status: pass
    human_judgment: false
  - id: D3
    description: "Dynamic target-aware step resolution (resolveMountedSteps) over the 6-step portfolio registry without mutating DISCOVERY_TOUR_STEPS"
    requirement: "TOUR-02"
    verification:
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts#resolveMountedSteps"
        status: pass
    human_judgment: false
  - id: D4
    description: "Auto-flipping, 16px viewport-clamped card positioning (computeTourCardPosition) across desktop 1280x800 and mobile 375x812 including tall sections"
    requirement: "TOUR-02"
    verification:
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts#computeTourCardPosition"
        status: pass
    human_judgment: false
  - id: D5
    description: "Complete bilingual EN and polite-Sie DE tour i18n bundles registered in i18n/locales/messages.ts with 100% key parity and ICU placeholders"
    requirement: "TOUR-03"
    verification:
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts#discovery tour i18n EN/DE parity"
        status: pass
    human_judgment: false

# Metrics
duration: 3min
completed: 2026-12-23
status: complete
---

# Phase 09 Plan 01: Discovery Tour Flag, Pure Engine & Bilingual i18n Summary

**Default-off `discovery-tour` Vercel feature flag, framework-free tour engine (prototype-safe storage validation, dynamic target filtering, viewport-clamped popover geometry), and 100% key-parity EN/DE `tour` i18n bundles locked behind 27 passing Vitest assertions**

## Performance

- **Duration:** 3 min (208s)
- **Started:** 2026-12-23T22:05:00Z
- **Completed:** 2026-12-23T22:08:28Z
- **Tasks:** 2
- **Files modified:** 8 (4 created, 4 modified)

## Accomplishments
- Added `'discovery-tour': false` default flag to `server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts` (preserving all pre-existing `ComputedRef` work untouched), and `tests/server/flags.test.ts`.
- Built framework-free `app/utils/discoveryTour.ts` exporting constants (`TOUR_STORAGE_KEY`, `TOUR_INVITE_TOAST_ID`, `TOUR_VERSION`, `TOUR_SPOTLIGHT_PADDING`, `TOUR_CARD_GAP`, `TOUR_VIEWPORT_MARGIN`), the 6-step `DISCOVERY_TOUR_STEPS` registry, strict allowlisted `parseTourState` / `serializeTourState` / `shouldShowTourInvite`, non-mutating `resolveMountedSteps`, and edge-flipping viewport-clamped `computeTourCardPosition`.
- Created `i18n/locales/en/tour.json` and `i18n/locales/de/tour.json` matching the `09-UI-SPEC.md` Copywriting Contract verbatim (English + polite-Sie German) and registered `en_tour` / `de_tour` under the `tour` namespace in `i18n/locales/messages.ts`.
- Authored 18 Vitest unit tests in `tests/unit/discoveryTour.test.ts` (plus 9 in `tests/server/flags.test.ts`) verifying all flag defaults, storage security/prototype-pollution resistance, dynamic target counts (6/5/4/1/0 + zero-size rects), desktop/mobile/tall-target clamping, and 100% EN/DE key parity with `{current}`/`{total}` ICU placeholders.

## Task Commits

Commits are **pending orchestrator commit** because sandbox permissions prevented creating `.git/index.lock` (`fatal: Unable to create '.../.git/index.lock': Operation not permitted`). All plan files are verified on disk and ready for orchestrator staging:

1. **Task 1: Add default-off discovery-tour flag, pure tour engine, and Vitest unit tests** - pending orchestrator commit
   - `server/api/flags.get.ts`
   - `app/composables/useFeatureFlags.ts`
   - `app/utils/discoveryTour.ts`
   - `tests/server/flags.test.ts`
   - `tests/unit/discoveryTour.test.ts`
2. **Task 2: Add bilingual EN/DE tour i18n namespace and parity unit tests** - pending orchestrator commit
   - `i18n/locales/en/tour.json`
   - `i18n/locales/de/tour.json`
   - `i18n/locales/messages.ts`
   - `tests/unit/discoveryTour.test.ts`

## Verification Results

- **TDD RED (Task 1):** `./node_modules/.bin/vitest run tests/unit/discoveryTour.test.ts tests/server/flags.test.ts` failed as expected before implementation (missing `app/utils/discoveryTour`, missing `'discovery-tour': false` in `server/api/flags.get.ts`).
- **TDD GREEN (Task 1):** 24/24 tests passed, ESLint exited 0, TypeScript exited 0.
- **TDD RED (Task 2):** `./node_modules/.bin/vitest run tests/unit/discoveryTour.test.ts` failed on all 3 new i18n parity tests before adding `tour.json` files and `messages.ts` registration.
- **Final Verification (Tasks 1 + 2):**
  - `./node_modules/.bin/vitest run tests/unit/discoveryTour.test.ts tests/server/flags.test.ts` — **2 passed (2), 27 passed (27)**
  - `./node_modules/.bin/eslint .` — **exit 0 (0 errors, 0 warnings)**
  - `./node_modules/.bin/tsc --noEmit` — **exit 0 (0 errors)**
  - Acceptance greps: `server/api/flags.get.ts` (`discovery-tour` = 1), `app/composables/useFeatureFlags.ts` (`discovery-tour` = 2), `tests/server/flags.test.ts` (`discovery-tour` = 1), `i18n/locales/messages.ts` (`en_tour` = 2, `de_tour` = 2).
  - Dependency gate: `git diff --stat package.json pnpm-lock.yaml` empty (zero packages added).

## Files Created/Modified
- `server/api/flags.get.ts` - Added `'discovery-tour': false` default flag alongside `'assistant-beta': false`
- `app/composables/useFeatureFlags.ts` - Added `'discovery-tour': boolean` to `FeatureFlags` and `'discovery-tour': false` to `defaults` while preserving existing `ComputedRef` implementation
- `app/utils/discoveryTour.ts` - Created pure framework-free discovery tour constants, types, 6-step registry, storage validator/serializer, mounted-step resolver, and viewport-clamped positioning helper
- `i18n/locales/en/tour.json` - Created English discovery tour copy (trigger, toast, controls, empty state, and 6 steps)
- `i18n/locales/de/tour.json` - Created polite-Sie German discovery tour copy with 100% key parity
- `i18n/locales/messages.ts` - Imported `en_tour` / `de_tour` and registered `tour` namespace under `en` and `de`
- `tests/server/flags.test.ts` - Updated `server/api/flags.get` default flag assertion to include `'discovery-tour': false`
- `tests/unit/discoveryTour.test.ts` - Created 18 Vitest unit tests covering constants/registry, persistence/prototype-pollution security, dynamic step filtering, viewport clamping, and EN/DE i18n parity

## Decisions Made
None - followed plan and UI spec exactly as specified.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- **Sandbox `pnpm` wrapper & `.git/index.lock` permissions:** `pnpm` nested child-process spawning hit `spawn EPERM` inside the sandbox, so verification commands were executed directly via the identical underlying project binaries (`./node_modules/.bin/vitest run`, `./node_modules/.bin/eslint .`, `./node_modules/.bin/tsc --noEmit`), all exiting 0. Similarly, `git add` / `git commit` failed with `Operation not permitted` on `.git/index.lock`; per `<sequential_execution>` guidance, commits are documented as pending orchestrator commit with the exact file list above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Wave 1 foundation (default-off `'discovery-tour'` flag, pure `app/utils/discoveryTour.ts` engine, EN/DE `tour` i18n bundles, and unit tests) is complete and verified.
- Ready for Wave 2 (`09-02-PLAN.md`) to build `app/composables/useDiscoveryTour.ts`, `app/components/tour/Trigger.vue`, `app/components/tour/Overlay.vue`, and wire the bottom-left toaster shell and layout integration.

## Self-Check: PASSED

- Verified all 8 created/modified plan files exist on disk (`server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`, `app/utils/discoveryTour.ts`, `i18n/locales/en/tour.json`, `i18n/locales/de/tour.json`, `i18n/locales/messages.ts`, `tests/server/flags.test.ts`, `tests/unit/discoveryTour.test.ts`).
- Verified zero stubs (`TODO`, `FIXME`, `placeholder`, `coming soon`, `not available`) across all new files.
- Verified `package.json` and `pnpm-lock.yaml` are unmodified.
- Verified Vitest (27/27 passed), ESLint (0 errors), and TypeScript `tsc --noEmit` (0 errors) all pass.

---
*Phase: 09-discovery-tour*
*Completed: 2026-12-23*
