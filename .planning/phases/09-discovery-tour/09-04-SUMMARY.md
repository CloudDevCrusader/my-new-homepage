---
phase: 09-discovery-tour
plan: 04
subsystem: testing
tags: [playwright, e2e, feature-flags, discovery-tour, reduced-motion, no-js, i18n, accessibility, print]

# Dependency graph
requires:
  - phase: 09-03
    provides: "TourTrigger replay button, hardened TourOverlay with keyboard nav/focus trap/live tracking, and the discovery-tour feature flag default-off"
provides:
  - "Playwright flag helpers: FeatureFlagOverrides, enableFeatureFlags(page, overrides), enableDiscoveryTourFlag(page, extraOverrides?), preserved enableAssistantFlag delegate"
  - "Multi-profile Playwright config: reduced-motion and no-js projects now also run discovery-tour.spec.ts"
  - "Complete 15-test Discovery Tour E2E suite (35 passing runs across desktop, mobile, reduced-motion, no-js) covering flag-off isolation, flag-on journeys, EN/DE, keyboard/focus, reduced-motion, no-JS, print, and 404 isolation"
  - "Two Rule-1 app bug fixes found by the new E2E suite: modal keydown listener survival across step changes (Overlay.vue) and invite-toast isolation on 404 error screens (error.vue)"
affects: [09-verify-work, phase-09-completion]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 7300
  tasks: 2
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Playwright flag overrides patch both the /api/flags route body and every overridden key inside static _payload.json devalue arrays by appending a fresh literal index per key, leaving deduplicated values elsewhere untouched"
    - "Project-gated E2E profiles: JS-dependent tests skip the no-js project; profile-specific tests (reduced-motion, no-js, desktop-only) skip all other projects via testInfo.project.name"
    - "rAF-aware E2E assertions: spotlight geometry is asserted with auto-retrying toBeVisible/expect.poll because the overlay measures target rects in requestAnimationFrame after each step change"

key-files:
  created:
    - tests/e2e/discovery-tour.spec.ts
  modified:
    - tests/e2e/flag-helpers.ts
    - tests/e2e/error-handling.spec.ts
    - playwright.config.ts
    - app/components/tour/Overlay.vue
    - app/error.vue

key-decisions:
  - "enableAssistantFlag refactored to delegate to enableFeatureFlags(page, { 'assistant-beta': true }) — 100% backward compatible; phase7/motion specs keep passing unchanged"
  - "Toast E2E selectors target the Nuxt UI toaster structure: [data-slot='viewport'] li[data-slot='base'] filtered by title text, with actions clicked via getByRole within the toast"
  - "Overlay.vue keydown listener made modal-scoped (attached in the isOpen watcher, removed on close and onUnmounted) instead of being removed by the per-step cleanupTracking() — aligns implementation with the 09-03 documented design"
  - "error.vue removes TOUR_INVITE_TOAST_ID on mount so a briefly-mounted default layout on 404 routes cannot leak the invite toast into the error screen's UApp toaster (09-02 design decision enforcement)"

patterns-established:
  - "Bounding-box overlap assertions (boxesOverlap helper) for toast/chrome/spotlight non-overlap and spotlight-wraps-target checks, polled with expect.poll to absorb rAF re-measurement timing"
  - "Focus restoration assertion via expect.poll on document.activeElement data-testid, proving toast-safe fallback to [data-testid='tour-trigger'] rather than document.body"

requirements-completed: [TOUR-04]

coverage:
  - id: D1
    description: "Extended Playwright flag helpers: FeatureFlagOverrides type, enableFeatureFlags(page, overrides) merging defaults for /api/flags and patching overridden keys in _payload.json devalue arrays, enableDiscoveryTourFlag(page, extraOverrides?), and preserved enableAssistantFlag delegate"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "tests/e2e/discovery-tour.spec.ts (all flag-on tests use enableDiscoveryTourFlag; 35 passed across 4 projects)"
        status: pass
      - kind: e2e
        ref: "tests/e2e/phase7.spec.ts AI-badge/default-hidden tests (enableAssistantFlag backward compatibility) — pass"
        status: pass
    human_judgment: false
  - id: D2
    description: "Playwright config: reduced-motion and no-js projects testMatch extended to /(?:motion|discovery-tour)\\.spec\\.ts/ so the tour suite runs across all 4 projects"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "pnpm exec playwright test tests/e2e/discovery-tour.spec.ts — 35 passed, 25 project-gated skips across desktop/mobile/reduced-motion/no-js"
        status: pass
    human_judgment: false
  - id: D3
    description: "error-handling.spec.ts /api/flags mock completed with 'discovery-tour': false to match the full FeatureFlags contract"
    requirement: "TOUR-04"
    verification:
      - kind: other
        ref: "grep of tests/e2e/error-handling.spec.ts mock body; error-handling.spec.ts tests pass except pre-existing :70 SPA-navigation failure (also failing at base commit 46a5682)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Core flag-off/flag-on E2E journeys: flag-off default isolation on /en and /de (zero trigger/toast/dialog/storage), first-visit invite toast bottom-left clearance + Dismiss persistence, 5-step home flow with finish/completed persistence/replay via tour-trigger, dynamic 4/6-step resolution, desktop 768/1024/1280px breakpoint non-overlap"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "tests/e2e/discovery-tour.spec.ts — flag-off, dismiss-persistence, core-journey, dynamic-target, breakpoint describes (13 passed on desktop+mobile in Task 1 verification)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Bilingual EN/DE tour copy, live toast locale sync on switch, keyboard navigation with focus trap and toast-safe focus restoration, reduced-motion zero-transition profile, no-JS zero-markup rendering, print-media hiding, and 404 route isolation"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "tests/e2e/discovery-tour.spec.ts bilingual/keyboard/reduced-motion/no-js/print-404 describes — 35 passed, 25 skipped across all 4 projects (Task 2 verification, run twice for stability)"
        status: pass
    human_judgment: false
  - id: D6
    description: "Rule-1 fix: Overlay.vue modal keydown listener no longer removed by per-step cleanupTracking(), so ArrowLeft/ArrowRight/Escape/Tab focus trap keep working after every step change"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "tests/e2e/discovery-tour.spec.ts keyboard describe — ArrowRight to Step 2, ArrowLeft back to Step 1, 6x Tab focus containment, Escape focus restoration to tour-trigger (pass on desktop/mobile/reduced-motion)"
        status: pass
    human_judgment: false
  - id: D7
    description: "Rule-1 fix: error.vue removes the discovery-tour invite toast on mount so 404 error screens never show it even when the flag is enabled and the default layout briefly mounts"
    requirement: "TOUR-04"
    verification:
      - kind: e2e
        ref: "tests/e2e/discovery-tour.spec.ts 404 isolation test — zero invite toast and zero tour-trigger on /en/non-existent-tour-check with flag enabled (pass on desktop/mobile/reduced-motion)"
        status: pass
    human_judgment: false

# Metrics
duration: 22min
completed: 2026-12-23
status: complete
---

# Phase 09 Plan 04: Discovery Tour Multi-Profile E2E Verification Summary

**Playwright flag helpers and multi-profile config extended, with a 15-test Discovery Tour E2E suite verifying flag-off isolation and flag-on behavior across desktop, 375px mobile, reduced-motion, no-JS, print media, EN/DE localization, and 404 routes — plus two Rule-1 app bug fixes the suite exposed**

## Performance

- **Duration:** 22 min
- **Started:** 2026-12-23T23:02:00Z
- **Completed:** 2026-12-23T23:24:00Z
- **Tasks:** 2
- **Files modified:** 6 (5 test/config + 2 app bug fixes; 1 new spec file)

## Accomplishments

- `tests/e2e/flag-helpers.ts`: added `FeatureFlagOverrides`, `enableFeatureFlags(page, overrides)` (merges defaults into the `/api/flags` body and patches every overridden key inside static `_payload.json` devalue arrays by appending a fresh literal index per key), `enableDiscoveryTourFlag(page, extraOverrides?)`, and refactored `enableAssistantFlag` to delegate — 100% backward compatible with `phase7.spec.ts` and `motion.spec.ts`
- `playwright.config.ts`: `reduced-motion` and `no-js` projects now match `/(?:motion|discovery-tour)\.spec\.ts/`, so the tour suite runs across all 4 projects
- `tests/e2e/error-handling.spec.ts`: `/api/flags` mock completed with `'discovery-tour': false`
- `tests/e2e/discovery-tour.spec.ts` (new, 15 tests / 35 passing project-runs): flag-off default isolation on `/en`+`/de` (zero trigger, toast, dialog, storage mutations, clean diagnostics); first-visit invite toast bottom-left clearance from Calendly FAB / language toggle / mobile navbar with Dismiss persistence across reload; full 5-step home journey (step counter, prev absence on step 1, Previous-step round trip, Finish tour persisting `status: 'completed'`, replay via `tour-trigger`, Skip not overwriting completed state, zero horizontal overflow on desktop and 375px mobile); dynamic 6-step resolution with `assistant-beta` (spotlight wraps `assistant-trigger`) and 4-step resolution on `/en/works`; desktop 768/1024/1280px non-overlap of `tour-trigger` vs navbar and theme picker on `/en`+`/de`
- Task 2 expansion: German EN/DE copy throughout the tour (`Schritt X von 5`, `Nächster Schritt`, `Vorheriger Schritt`, `Tour überspringen`, `Tour beenden`) with overflow checks; live in-place toast translation on locale switch without duplication; keyboard ArrowRight/ArrowLeft stepping, 6× Tab focus-trap containment, Escape close with focus restored to `tour-trigger` (not `document.body`), single `h1` and single `[role="status"][aria-live="polite"]` invariants; reduced-motion profile asserting `transition-duration: 0s` on spotlight and trigger with spotlight tracking the projects target; no-JS zero tour markup on `/en`+`/de`; print-media hiding of trigger/backdrop/dialog; 404 route isolation
- **Rule-1 fix (Overlay.vue):** the modal `keydown` listener was removed by the per-step `cleanupTracking()` on every step change and never re-attached — keyboard navigation died after the first step. The listener is now modal-scoped (isOpen watcher + onUnmounted), matching the 09-03 documented design
- **Rule-1 fix (error.vue):** with the flag enabled, the default layout briefly mounts on 404 routes (empty error shell has no payload, so `/api/flags` is fetched), queuing the invite toast into shared toast state that leaked onto the error screen's own `UApp` toaster. `error.vue` now removes `TOUR_INVITE_TOAST_ID` on mount, enforcing the 09-02 design decision that error screens never show the invite toast
- Zero new npm dependencies; `package.json` and `pnpm-lock.yaml` untouched (D-03)

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend flag helpers, Playwright config, and author core flag-off & flag-on Discovery Tour E2E journeys** - `447f86f` (test)
2. **Task 2: Add bilingual, keyboard/focus, reduced-motion, no-JS & print E2E specs (incl. two Rule-1 app fixes)** - `5ab7de8` (test)

**Plan metadata:** SUMMARY + STATE/ROADMAP/REQUIREMENTS commit (see git log `docs(09-04)`)

_Note: the Playwright Chromium browser binary was installed via `npx playwright install chromium` (environment prerequisite for the repo's pinned `@playwright/test@1.66.0`; no new npm packages)._

## Files Created/Modified

- `tests/e2e/discovery-tour.spec.ts` - new 15-test multi-profile Discovery Tour E2E suite (created)
- `tests/e2e/flag-helpers.ts` - `FeatureFlagOverrides`, `enableFeatureFlags`, `enableDiscoveryTourFlag`, preserved `enableAssistantFlag` delegate (modified)
- `tests/e2e/error-handling.spec.ts` - complete `FeatureFlags` mock payload including `'discovery-tour': false` (modified)
- `playwright.config.ts` - `reduced-motion`/`no-js` testMatch covers `motion.spec.ts` and `discovery-tour.spec.ts` (modified)
- `app/components/tour/Overlay.vue` - modal-scoped keydown listener fix (modified, deviation)
- `app/error.vue` - invite-toast removal on error screens (modified, deviation)

## Decisions Made

- `enableAssistantFlag` delegates to `enableFeatureFlags(page, { 'assistant-beta': true })` rather than duplicating route logic — single source of truth for flag patching, backward compatible
- Payload patching appends a fresh literal index per overridden key instead of mutating shared/deduplicated devalue entries, so unrelated payload values are untouched
- Toast selectors use the Nuxt UI toaster DOM contract (`[data-slot="viewport"] li[data-slot="base"]`) with role-scoped action buttons, avoiding fragile text-walking
- Spotlight geometry assertions use auto-retrying `toBeVisible`/`expect.poll` because the overlay measures target rects in `requestAnimationFrame` after each step change — immediate `boundingBox()` reads race the measurement under parallel load
- Keydown listener scoped to modal state (isOpen watcher), never to step state — matches the documented 09-03 design

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Modal keydown listener killed after the first step change**
- **Found during:** Task 2 (keyboard navigation E2E test)
- **Issue:** `cleanupTracking()` in `Overlay.vue` removed the window `keydown` listener on every step change (the `currentStep` watcher calls it), and nothing re-attached it. ArrowLeft/ArrowRight/Escape/Tab stopped working after the first step — the 09-03 keyboard hardening was non-functional in production, not just in tests
- **Fix:** Removed the `keydown` removal from `cleanupTracking()`; the listener is now attached in the `isOpen` watcher (open) and removed on close and in `onUnmounted` — modal-scoped, matching the documented design
- **Files modified:** `app/components/tour/Overlay.vue`
- **Verification:** keyboard E2E test passes on desktop, mobile, and reduced-motion (ArrowRight → Step 2, ArrowLeft → Step 1, Tab trap, Escape focus restoration)
- **Committed in:** `5ab7de8` (part of Task 2 commit)

**2. [Rule 1 - Bug] Discovery-tour invite toast leaks onto 404 error screens when the flag is enabled**
- **Found during:** Task 2 (404 route isolation E2E test)
- **Issue:** the prerendered 404 shell is an empty Nuxt bootstrap with no payload, so on 404 routes the client fetches `/api/flags`; the default layout briefly mounts, `TourOverlay` queues the invite toast into shared toast state, then the page throws 404 and `error.vue` renders with its own `UApp` toaster — which displays the persisted invite toast. This violated the 09-02 design decision that error screens never trigger the invite toast
- **Fix:** `error.vue` removes `TOUR_INVITE_TOAST_ID` on mount, so the invite toast is cleared from shared state when the error screen renders
- **Files modified:** `app/error.vue`
- **Verification:** 404 isolation E2E test passes on desktop, mobile, and reduced-motion with the flag enabled (zero invite toast, zero `tour-trigger`)
- **Committed in:** `5ab7de8` (part of Task 2 commit)

---

**Total deviations:** 2 auto-fixed (1 bug in tour keyboard lifecycle, 1 bug in error-screen toast isolation) + 1 pre-existing out-of-scope issue documented below.
**Impact on plan:** Both auto-fixes were required for the plan's own acceptance criteria (keyboard navigation and 404 isolation must hold E2E) and align the implementation with previously documented design decisions. No scope creep.

## Issues Encountered

- **Pre-existing E2E breakage blocks the full `pnpm test:e2e` gate (out of scope, not auto-fixed):** the full repository E2E run executed 398 tests with **253 passed / 101 skipped / 44 failed**. Every failure is in pre-existing specs (`portfolio`, `motion`, `phase7`, `journeys-and-interactions`, `navigation-and-i18n`, `image-lightbox`, `improvements`, `error-handling`) and none are in `discovery-tour.spec.ts`. A clean worktree at base commit `46a5682` (before this plan) reproduced a **superset** of these failures (43+ across the same specs), proving they are pre-existing committed-state breakage — **this plan introduced zero regressions**. Per the deviation scope boundary, these unrelated pre-existing issues were not auto-fixed. **Recommended follow-up:** investigate the committed-state E2E failures (e.g. profile-picture img expectations vs. initials fallback, calendly-fab/assistant-trigger pointer interception on phase7 drawer tests, SPA-navigation 30s timeouts) before relying on `pnpm test:e2e` as a green gate.
- All plan-level checks that CAN pass do pass: `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` (244 unit tests, 34 files) ✓, `pnpm generate` ✓, and the plan's targeted Playwright verification `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` — **35 passed across all 4 projects** (run twice for stability), plus Task 1's `pnpm generate && pnpm exec playwright test tests/e2e/discovery-tour.spec.ts --project=desktop --project=mobile` (13 passed).

## User Setup Required

None - no external service configuration required. (Playwright Chromium browser binaries were installed locally via `npx playwright install chromium`.)

## Next Phase Readiness

- Phase 09 plans 09-01 through 09-04 are all complete; phase 09 is ready for `/gsd:verify-work 09`
- TOUR-04 marked complete in REQUIREMENTS.md; TOUR-01..TOUR-03 were already complete
- **Blocker for a fully green repository gate:** the pre-existing E2E failures listed under Issues Encountered must be addressed separately (out of scope for this plan)

## Self-Check: PASSED (with documented pre-existing gate issue)

- [x] All acceptance criteria from both tasks verified (greps + targeted Playwright runs)
- [x] Task-level verifications: Task 1 desktop+mobile 13 passed; Task 2 all-4-projects 35 passed (×2 runs)
- [x] Plan-level checks: lint ✓, typecheck ✓, unit tests 244 ✓, generate ✓; full `pnpm test:e2e` run executed and documented (44 pre-existing failures, zero regressions proven via clean base-commit worktree at 46a5682)
- [x] Key files exist on disk (discovery-tour.spec.ts created; flag-helpers.ts, error-handling.spec.ts, playwright.config.ts, Overlay.vue, error.vue modified)
- [x] Zero new dependencies; package.json and pnpm-lock.yaml untouched
- [x] No unrelated files staged or committed (only plan-09-04 files + required planning docs)
- [x] Prohibitions respected: no existing assertions weakened/skipped to mask regressions; discovery-tour remains flag-off by default in production builds (tests toggle via flag-helpers only)

---
*Phase: 09-discovery-tour*
*Completed: 2026-12-23*
