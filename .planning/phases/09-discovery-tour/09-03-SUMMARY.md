---
phase: 09-discovery-tour
plan: 03
subsystem: ui
tags: [nuxt-ui, discovery-tour, vue, typescript, feature-flags, i18n, accessibility, keyboard-navigation, focus-trap]

# Dependency graph
requires:
  - phase: 09-02
    provides: "Shared useDiscoveryTour composable, TourOverlay component with first-visit invite toast, ClientOnly flag-gated layout mount, and bottom-left mobile-safe print-hidden toaster shell"
provides:
  - "Subtle flag-gated TourTrigger replay button (data-testid='tour-trigger') grouped beside SettingsThemePicker in top-left chrome"
  - "Hardened TourOverlay with full keyboard navigation (Escape/ArrowLeft/ArrowRight/Tab focus trap), toast-safe focus restoration, UKbd shortcut hints, ResizeObserver + AOS settle live target tracking, live EN/DE toast locale sync, reduced-motion compliance, and 0/1/N step edge handling"
affects: [09-04-PLAN]

# Actuals (#2632)
actuals:
  tokens: 24000
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Window keydown listener attached only while modal is open (isOpen watcher), with Escape/ArrowRight/ArrowLeft/Tab focus trap handling"
    - "Toast-safe focus restoration: check previousActiveElement.isConnected and exclude toast elements ([role='alert'], [role='status'], [data-state='closed'], [aria-roledescription='toast']) before focusing, falling back to [data-testid='tour-trigger']"
    - "Live target tracking: ResizeObserver on active target + passive scroll (capture: true) + resize + transitionend listeners, with 350ms/700ms settle timers for AOS fade-up (skipped under prefers-reduced-motion)"
    - "UKbd shortcut hints in dialog footer (hidden sm:flex) pairing arrowleft/arrowright with navigate label and escape with close label"

key-files:
  created:
    - app/components/tour/Trigger.vue
  modified:
    - app/layouts/default.vue
    - app/components/tour/Overlay.vue

key-decisions:
  - "Grouped SettingsThemePicker + ClientOnly flag-gated TourTrigger inside a shared fixed wrapper div (left-3 top-2.5 z-[60] flex items-center gap-2 print:hidden) to preserve top-left chrome alignment"
  - "Attached window keydown listener only while isOpen is true, never intercepting global shortcuts when tour dialog is closed"
  - "Used toast.remove(TOUR_INVITE_TOAST_ID) on tour open and guarded markDismissed() with shouldShowInvite() check to never overwrite persisted 'completed' state"
  - "Focus restoration checks previousActiveElement.isConnected and excludes toast elements to prevent focusing detached or closing toast buttons during @nuxt/ui 200ms remove() teardown"
  - "ResizeObserver + passive scroll/resize + transitionend + dual settle timers (350ms/700ms) for AOS fade-up 600ms transform absorption; all skipped under prefers-reduced-motion"
  - "Live locale sync via toast.update(TOUR_INVITE_TOAST_ID, buildInviteToastPayload()) when locale changes and invite toast is still open"

patterns-established:
  - "Modal keyboard trap pattern: window keydown listener registered only during active modal state, with Tab/Shift+Tab focus wrapping within dialogRef querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex=\"-1\"])')"
  - "Reactive empty-state notification pattern: emptyNoticeCount useState incremented by startTour() on 0 targets, watched by Overlay.vue to show non-blocking 'discovery-tour-empty' toast from any entry point"
  - "Route-change auto-close pattern: watch(() => route.fullPath) closes active tour to prevent stale spotlight on unmounted DOM"

requirements-completed: [TOUR-01, TOUR-02, TOUR-03]

coverage:
  - id: D1
    description: "Subtle flag-gated TourTrigger replay button (data-testid='tour-trigger') with UTooltip + compact square UButton (lucide:compass), grouped beside SettingsThemePicker in top-left chrome"
    requirement: "TOUR-01"
    verification:
      - kind: other
        ref: "grep checks on Trigger.vue for data-testid, UTooltip, UButton, color/variant/size/square/icon attributes, aria-label, aria-expanded, motion-reduce classes"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck && pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts — all exit 0"
        status: pass
    human_judgment: true
    rationale: "Visual placement beside ThemePicker, non-overlap with centered navbar at 768px/1024px/1280px, and tooltip appearance require human visual verification at multiple viewports."
  - id: D2
    description: "Hardened TourOverlay with full keyboard navigation (Escape closes, ArrowRight/ArrowLeft navigate, Tab/Shift+Tab focus trap), toast-safe focus restoration with isConnected check and tour-trigger fallback"
    requirement: "TOUR-02"
    verification:
      - kind: other
        ref: "grep checks on Overlay.vue for watch(emptyNoticeCount, toast.remove(TOUR_INVITE_TOAST_ID), UKbd, ResizeObserver, toast.update, ArrowRight/ArrowLeft/Escape/Tab handling, .isConnected, [data-testid='tour-trigger']"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck && pnpm test && pnpm generate — all exit 0 (244 tests, 128 routes)"
        status: pass
    human_judgment: true
    rationale: "Keyboard interaction feel, focus trap behavior, and focus restoration visual feedback require human interactive verification."
  - id: D3
    description: "Live target tracking with ResizeObserver on active target, passive scroll/resize listeners, transitionend, and dual settle timers (350ms/700ms) for AOS fade-up absorption; all skipped under prefers-reduced-motion"
    requirement: "TOUR-03"
    verification:
      - kind: other
        ref: "grep checks on Overlay.vue for ResizeObserver, prefersReducedMotion.value === 'reduce', settle timer logic"
        status: pass
      - kind: other
        ref: "pnpm generate — 128 routes prerendered with zero errors"
        status: pass
    human_judgment: true
    rationale: "Spotlight alignment during scroll, AOS animations, and LanguageToggle 3s auto-collapse require human visual verification."
  - id: D4
    description: "Live EN/DE toast locale sync via toast.update() on locale change, UKbd shortcut hints in dialog footer, 0/1/N step edge handling (0=empty toast, 1=Finish at 1/1, N=Finish on last step)"
    requirement: "TOUR-03"
    verification:
      - kind: other
        ref: "grep checks on Overlay.vue for toast.update(TOUR_INVITE_TOAST_ID, UKbd components, hasPrev/isLastStep computed usage"
        status: pass
      - kind: unit
        ref: "tests/unit/discoveryTour.test.ts (18 tests) — pure engine coverage"
        status: pass
    human_judgment: true
    rationale: "Live toast re-translation on locale switch and UKbd hint visual appearance require human visual verification."

# Metrics
duration: 6min
completed: 2026-12-23
status: complete
---

# Phase 09 Plan 03: Discovery Tour Replay Trigger & Overlay Hardening Summary

**Subtle flag-gated replay trigger button beside SettingsThemePicker with hardened TourOverlay featuring full keyboard accessibility, focus trapping, toast-safe focus restoration, UKbd hints, live ResizeObserver/AOS settle target tracking, live EN/DE toast locale sync, reduced-motion compliance, and 0/1/N step edge handling**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-23T22:55:00Z
- **Completed:** 2026-12-23T23:01:13Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Created `app/components/tour/Trigger.vue`: compact icon-only `UButton` (`data-testid="tour-trigger"`, `color="neutral"`, `variant="subtle"`, `size="sm"`, `square`, `icon="lucide:compass"`) wrapped in `UTooltip` with bottom-side tooltip, `aria-label`/`aria-expanded` bindings, and motion-reduce-safe hover rotate animation
- Updated `app/layouts/default.vue`: replaced standalone `SettingsThemePicker` with a grouped wrapper `<div class="fixed left-3 top-2.5 z-[60] flex items-center gap-2 print:hidden">` containing `SettingsThemePicker` + `<ClientOnly><TourTrigger v-if="flags['discovery-tour']" /></ClientOnly>`
- Hardened `app/components/tour/Overlay.vue` with:
  - **Keyboard navigation**: `window` keydown listener attached only while `isOpen` is true — Escape closes (preventDefault + stopPropagation), ArrowRight advances, ArrowLeft steps back, Tab/Shift+Tab traps focus within dialog via `getFocusableElements()` query
  - **Focus management**: captures `previousActiveElement` on open, focuses primary CTA or dialog container on `nextTick()`, restores focus on close with `.isConnected` check excluding toast elements (`[role="alert"]`, `[role="status"]`, `[data-state="closed"]`, `[aria-roledescription="toast"]`), falling back to `[data-testid="tour-trigger"]`
  - **Invite toast dismissal**: `toast.remove(TOUR_INVITE_TOAST_ID)` immediately on open, `markDismissed()` guarded by `shouldShowInvite()` to never overwrite persisted 'completed' state
  - **UKbd hints**: desktop footer (`hidden sm:flex`) with `<UKbd value="arrowleft">` + `<UKbd value="arrowright">` paired with `t('tour.controls.kbd_navigate')` and `<UKbd value="escape">` paired with `t('tour.controls.kbd_close')`
  - **Live target tracking**: `ResizeObserver` on active target, passive `scroll` (`{ passive: true, capture: true }`) + `resize` listeners, `transitionend` on target, dual settle timers (350ms + 700ms) for AOS `fade-up` 600ms transform absorption — all skipped under `prefers-reduced-motion`
  - **Centralized teardown**: `cleanupTracking()` disconnects ResizeObserver, cancels pending rAF, clears settle timers, removes all listeners on step change, close, and unmount
  - **Live EN/DE toast locale sync**: `watch(locale)` calls `toast.update(TOUR_INVITE_TOAST_ID, buildInviteToastPayload())` when invite toast is still open
  - **Route-change auto-close**: `watch(() => route.fullPath)` closes active tour to prevent stale spotlight
  - **Reactive zero-step empty-state**: `watch(emptyNoticeCount)` shows non-blocking `discovery-tour-empty` toast from any entry point (TourTrigger or first-visit toast)
  - **0/1/N step edge handling**: `hasPrev` hides Previous on step 1, `isLastStep` swaps Next to Finish on final step, 1-step tours show Finish at 1/1
- Zero new npm dependencies; `package.json` and `pnpm-lock.yaml` untouched (D-03)

## Task Commits

Each task was committed atomically:

1. **Task 1: Add subtle flag-gated TourTrigger replay button beside SettingsThemePicker** - `0032f29` (feat)
2. **Task 2: Harden TourOverlay and useDiscoveryTour with keyboard nav, focus trap, live tracking, and edge states** - `2dc1da9` (feat)

## Files Created/Modified

- `app/components/tour/Trigger.vue` - Subtle flag-gated replay trigger button (created)
- `app/layouts/default.vue` - Grouped top-left chrome wrapper with SettingsThemePicker + ClientOnly flag-gated TourTrigger (modified)
- `app/components/tour/Overlay.vue` - Hardened with keyboard nav, focus trap/restore, UKbd hints, ResizeObserver/AOS settle tracking, locale sync, reduced-motion, and 0/1/N step states (modified)

## Decisions Made

- Grouped `SettingsThemePicker` + `TourTrigger` inside a shared fixed wrapper div (`left-3 top-2.5 z-[60] flex items-center gap-2 print:hidden`) to preserve top-left chrome alignment and `gap-2` (8px) spacing per UI-SPEC
- Attached `window` keydown listener only while `isOpen` is true — never intercepting global shortcuts (Escape, ArrowLeft, ArrowRight, Tab) when tour dialog is closed (prohibition D-05)
- Used `toast.remove(TOUR_INVITE_TOAST_ID)` on tour open and guarded `markDismissed()` with `shouldShowInvite()` check to never overwrite persisted 'completed' state
- Focus restoration checks `previousActiveElement.isConnected` and excludes toast elements to prevent focusing detached or closing toast buttons during `@nuxt/ui`'s 200ms `remove()` teardown window (Pitfall 4 from 09-RESEARCH.md)
- `ResizeObserver` + passive scroll/resize + `transitionend` + dual settle timers (350ms/700ms) for AOS fade-up 600ms transform absorption; all skipped under `prefers-reduced-motion` (strict string comparison `=== 'reduce'`)
- Live locale sync via `toast.update(TOUR_INVITE_TOAST_ID, buildInviteToastPayload())` when locale changes and invite toast is still open (checks `toast.toasts.value.some(item => item.id === TOUR_INVITE_TOAST_ID && item.open !== false)`)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Initial lint failure: `@stylistic/arrow-parens` error on `(timer) => clearTimeout(timer)` and `vue/max-attributes-per-line` warnings on `<UKbd>` components. Fixed by removing parentheses around single arrow function argument and putting each UKbd attribute on its own line. Both issues resolved before commit.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 09-03 is complete and verified: lint, typecheck, all 244 unit tests, and static generation (128 routes) all pass
- Ready for 09-04: Playwright E2E verification battery across 4 profiles (desktop, mobile, reduced-motion, no-js)
- Requirements TOUR-01/02/03 remain blocked by the shared-ID gate (declared by sibling plans 09-01/09-03/09-04) — they will be marked complete when the last declaring plan finishes

## Self-Check: PASSED

- [x] All acceptance criteria from both tasks verified
- [x] Plan-level verification: `pnpm lint && pnpm typecheck && pnpm test && pnpm generate` — all exit 0
- [x] Key files exist on disk (Trigger.vue created, Overlay.vue and default.vue modified)
- [x] Zero new dependencies; package.json and pnpm-lock.yaml untouched
- [x] No unrelated files staged or committed (only app/components/tour/Trigger.vue, app/layouts/default.vue, app/components/tour/Overlay.vue)
- [x] Prohibitions respected: zero `<h1>`, zero `role="status"` attributes (only CSS selector strings), zero `v-html`, keyboard listeners only while isOpen

---
*Phase: 09-discovery-tour*
*Completed: 2026-12-23*
