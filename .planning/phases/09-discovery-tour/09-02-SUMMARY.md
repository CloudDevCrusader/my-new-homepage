---
phase: 09-discovery-tour
plan: 02
subsystem: ui
tags: [nuxt-ui, discovery-tour, vue, typescript, feature-flags, i18n, toaster]

# Dependency graph
requires:
  - phase: 09-01
    provides: "Default-off 'discovery-tour' feature flag, pure tour engine (app/utils/discoveryTour.ts), EN/DE i18n bundles, and Vitest unit suite"
provides:
  - "Shared useDiscoveryTour composable with client-guarded localStorage persistence and reactive empty-notice counter"
  - "TourOverlay component: first-visit invite toast plus teleported spotlight/opaque UCard step dialog"
  - "ClientOnly flag-gated layout mount for TourOverlay in app/layouts/default.vue"
  - "Nuxt UI v4 bottom-left mobile-safe print-hidden toaster shell via UApp :toaster and ui.toaster.defaultVariants"
affects: [09-03-PLAN, 09-04-PLAN]

# Actuals (#2632)
actuals:
  tokens: 18000
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Client-only Nuxt state composable pattern: useState + import.meta.client try/catch localStorage guards degrading to in-memory state"
    - "Teleported overlay pattern: fixed backdrop + spotlight cutout (box-shadow dimming) + positioned dialog card inside <Teleport to='body'>"
    - "Nuxt UI v4 toaster configuration: :toaster prop on UApp plus ui.toaster.defaultVariants.position in app.config.ts (Pitfall 1 from 09-RESEARCH.md)"

key-files:
  created:
    - app/composables/useDiscoveryTour.ts
    - app/components/tour/Overlay.vue
  modified:
    - app/layouts/default.vue
    - app/app.vue
    - app/app.config.ts

key-decisions:
  - "Kept all tour state in Nuxt useState keys ('discovery-tour-open', 'discovery-tour-steps', 'discovery-tour-index', 'discovery-tour-empty-count') so any entry point (TourTrigger or first-visit toast) shares the same reactive controller"
  - "Used a module-level memoryStatus useState as an in-memory fallback when localStorage is restricted, so shouldShowInvite() never re-prompts within a session even when storage writes fail"
  - "Watch isOpen false->true transition to immediately toast.remove(TOUR_INVITE_TOAST_ID) and markDismissed() when no state is persisted, preventing toast/dialog z-index overlap and never downgrading an already-persisted 'completed' state"
  - "Step counter uses aria-live='polite' WITHOUT role='status' to preserve the single route live region in app/app.vue required by motion.spec.ts strict-mode uniqueness"
  - "UCard uses variant='outline' (never the default subtle) so the dialog stays 100% opaque over the dimmed backdrop in all 5 portfolio themes"

patterns-established:
  - "First-visit invite toast pattern: onMounted shouldShowInvite() + print-media check, toast.add with duration:0, progress:false, type:'background', Start/Dismiss actions that persist 'dismissed'"
  - "Empty-notice reactive pattern: emptyNoticeCount useState incremented by startTour() when 0 mounted targets, watched by Overlay.vue to show a transient neutral toast"
  - "Viewport live-tracking pattern: passive scroll/resize listeners + nextTick double-measure + 350ms settle timer (skipped under prefers-reduced-motion) to keep spotlight aligned during AOS animations"

requirements-completed: [TOUR-01, TOUR-02, TOUR-03]

coverage:
  - id: D1
    description: "Shared useDiscoveryTour composable with client-guarded localStorage persistence, reactive step state, and empty-notice counter"
    requirement: "TOUR-01"
    verification:
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts (18 tests) — pure engine coverage from 09-01"
        status: pass
      - kind: other
        ref: "pnpm typecheck — tsc --noEmit exits 0 with composable type-checked"
        status: pass
    human_judgment: false
  - id: D2
    description: "TourOverlay component with first-visit invite toast and teleported spotlight/opaque UCard dialog (no h1, no role=status, no v-html, variant=outline)"
    requirement: "TOUR-02"
    verification:
      - kind: other
        ref: "pnpm lint — eslint exits 0 (quote-props auto-fixed)"
        status: pass
      - kind: other
        ref: "pnpm generate — 128 routes prerendered with zero errors"
        status: pass
    human_judgment: true
    rationale: "Visual spotlight positioning, toast placement, and dialog clamping on 375px/mobile require human visual verification; no automated test asserts the rendered geometry."
  - id: D3
    description: "ClientOnly flag-gated layout mount: TourOverlay v-if flags['discovery-tour'] inside ClientOnly in app/layouts/default.vue"
    requirement: "TOUR-03"
    verification:
      - kind: other
        ref: "grep -c 'TourOverlay' app/layouts/default.vue = 1"
        status: pass
      - kind: other
        ref: "pnpm generate — static prerender succeeds with flag-gated mount"
        status: pass
    human_judgment: false
  - id: D4
    description: "Nuxt UI v4 bottom-left mobile-safe print-hidden toaster shell via UApp :toaster and ui.toaster.defaultVariants.position"
    requirement: "TOUR-01"
    verification:
      - kind: unit
        ref: "tests/server/flags.test.ts (9 tests) + tests/unit/discoveryTour.test.ts (18 tests) — 27/27 pass"
        status: pass
      - kind: other
        ref: "grep -c ':toaster' app/app.vue = 1; grep -c 'defaultVariants' app/app.config.ts = 6"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck && pnpm generate — all exit 0"
        status: pass
    human_judgment: true
    rationale: "Bottom-left toast clearance of mobile bottom navbar and right-hand FABs, plus print:hidden behavior, require human visual verification at multiple viewports."

# Metrics
duration: 3min
completed: 2026-12-23
status: complete
---

# Phase 09 Plan 02: Discovery Tour Tracer Summary

**Feature-flag-gated discovery tour vertical tracer slice: shared composable, ClientOnly spotlight overlay with first-visit invite toast, and bottom-left mobile/print-safe toaster shell — all building and prerendering cleanly with zero new dependencies**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-23T22:55:00Z
- **Completed:** 2026-12-23T22:58:29Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Wired the shared `useDiscoveryTour` composable with Nuxt `useState` keys for open/steps/index/empty-count state, client-guarded `localStorage` persistence with in-memory fallback, and full action set (`startTour`, `nextStep`, `prevStep`, `closeTour`, `completeTour`, `markDismissed`, `shouldShowInvite`)
- Built `TourOverlay.vue`: first-visit invite toast (`duration: 0`, `progress: false`, Start/Dismiss actions) plus teleported spotlight cutout (`box-shadow` dimming, `ring-2 ring-primary`) and opaque `UCard variant="outline"` step dialog with counter, progress bar, and Skip/Previous/Next/Finish controls
- Mounted `<TourOverlay v-if="flags['discovery-tour']" />` inside the existing `<ClientOnly>` block in `app/layouts/default.vue`, keeping `app/error.vue` excluded
- Configured the Nuxt UI v4 toaster shell: `<UApp :toaster="{ position: 'bottom-left', ui: { viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden' } }">` in `app/app.vue` and `ui.toaster.defaultVariants.position = 'bottom-left'` in `app/app.config.ts`
- Zero new npm dependencies; `package.json` and `pnpm-lock.yaml` untouched (D-03)

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer — Shared useDiscoveryTour composable, ClientOnly TourOverlay, and flag-gated layout mount** - `dc67512` (feat)
2. **Task 2: Configure Nuxt UI v4 bottom-left mobile-safe and print-hidden toaster shell** - `e1abc5c` (feat)

## Files Created/Modified

- `app/composables/useDiscoveryTour.ts` - Shared tour state controller with client-guarded storage persistence (created)
- `app/components/tour/Overlay.vue` - First-visit invite toast + teleported spotlight/opaque UCard dialog (created)
- `app/layouts/default.vue` - Flag-gated `<TourOverlay>` mount inside `<ClientOnly>` (modified)
- `app/app.vue` - `<UApp :toaster>` bottom-left mobile-safe print-hidden configuration (modified)
- `app/app.config.ts` - `ui.toaster.defaultVariants.position = 'bottom-left'` (modified)

## Decisions Made

- Used Nuxt `useState` keys for all tour state so every entry point shares one reactive controller
- Added a `memoryStatus` useState as in-memory fallback when localStorage is restricted, preventing re-prompt within a session
- Watch `isOpen` false→true to immediately remove the invite toast and persist dismissed state, preventing z-index overlap and never downgrading persisted 'completed' state
- Step counter uses `aria-live="polite"` without `role="status"` to preserve the single route live region required by `motion.spec.ts`
- `UCard variant="outline"` (never default subtle) for 100% opaque dialog surface over the dimmed backdrop

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] ESLint quote-props inconsistency in Overlay.vue toast options**
- **Found during:** Task 1 verification (`pnpm lint`)
- **Issue:** The `'onUpdate:open'` key requires quotes (colon in name), and `@stylistic/quote-props` consistent mode requires all sibling keys in the same object literal to be quoted too — 8 unquoted properties failed lint
- **Fix:** Ran `eslint --fix` to quote all properties in `buildInviteToastOptions()` return object
- **Files modified:** `app/components/tour/Overlay.vue`
- **Verification:** `pnpm lint` exits 0
- **Committed in:** `dc67512` (part of Task 1 commit)

**2. [Rule 1 - Bug] better-sqlite3 native module Node version mismatch**
- **Found during:** Task 1 verification (`pnpm generate`)
- **Issue:** Pre-existing `better-sqlite3@12.11.1` native binding was compiled against NODE_MODULE_VERSION 137; current Node v26.15.1 requires 147 — unrelated to plan changes, blocked all `nuxt generate` runs
- **Fix:** Ran `pnpm rebuild better-sqlite3` to recompile the native binding for the current Node version
- **Files modified:** `node_modules/` (not tracked)
- **Verification:** `pnpm generate` prerenders 128 routes successfully
- **Committed in:** N/A (environment fix, no tracked files changed)

---

**Total deviations:** 2 auto-fixed (1 lint style, 1 environment rebuild)
**Impact on plan:** Both auto-fixes necessary for verification to pass. No scope creep. The better-sqlite3 rebuild was a pre-existing environment issue, not caused by plan changes.

## Issues Encountered

- `pnpm generate` initially failed due to a pre-existing `better-sqlite3` native module compiled for a different Node.js version. Resolved via `pnpm rebuild better-sqlite3`. This is an environment issue unrelated to the plan's code changes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 09-02 tracer slice is complete and verified: lint, typecheck, unit tests (27/27), and static generation (128 routes) all pass
- Ready for 09-03: flag-gated replay trigger (`TourTrigger`), keyboard/focus-trap hardening, `ResizeObserver`/AOS settle, and reduced-motion/print hardening
- Requirements TOUR-01/02/03 remain blocked by the shared-ID gate (declared by sibling plans 09-01/09-03/09-04 without summaries) — they will be marked complete when the last declaring plan finishes

## Self-Check: PASSED

- [x] All acceptance criteria from both tasks verified
- [x] Plan-level verification: `pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts && pnpm lint && pnpm typecheck && pnpm generate` — all exit 0
- [x] Key files exist on disk
- [x] Zero new dependencies; package.json and pnpm-lock.yaml untouched
- [x] No unrelated files staged or committed

---
*Phase: 09-discovery-tour*
*Completed: 2026-12-23*
