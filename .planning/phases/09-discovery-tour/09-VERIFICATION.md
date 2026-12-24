---
phase: 09-discovery-tour
verified: 2026-12-24T03:51:52Z
status: human_needed
score: 21/23 must-haves verified
covered_files:
  - .planning/phases/09-discovery-tour/09-01-PLAN.md
  - .planning/phases/09-discovery-tour/09-01-SUMMARY.md
  - .planning/phases/09-discovery-tour/09-02-PLAN.md
  - .planning/phases/09-discovery-tour/09-02-SUMMARY.md
  - .planning/phases/09-discovery-tour/09-03-PLAN.md
  - .planning/phases/09-discovery-tour/09-03-SUMMARY.md
  - .planning/phases/09-discovery-tour/09-04-PLAN.md
  - .planning/phases/09-discovery-tour/09-04-SUMMARY.md
  - app/app.config.ts
  - app/app.vue
  - app/components/layout/CommandPalette.vue
  - app/components/layout/Navbar.vue
  - app/components/tour/Overlay.vue
  - app/components/tour/Trigger.vue
  - app/composables/useContentSearchIndex.ts
  - app/composables/useDiscoveryTour.ts
  - app/composables/useFeatureFlags.ts
  - app/error.vue
  - app/layouts/default.vue
  - app/utils/discoveryTour.ts
  - i18n/locales/de/tour.json
  - i18n/locales/en/tour.json
  - i18n/locales/messages.ts
  - playwright.config.ts
  - server/api/flags.get.ts
  - tests/e2e/discovery-tour.spec.ts
  - tests/e2e/error-handling.spec.ts
  - tests/e2e/flag-helpers.ts
  - tests/server/flags.test.ts
  - tests/unit/discoveryTour.test.ts
covered_digest: "v4:sha256:9d62993c640598ae188784ba20502b6a25323eff14af2cdd3eb2f20f77bbf970"
behavior_unverified: 1
behavior_unverified_items:
  - truth: "Triggering the tour on a route with zero visible targets displays a non-blocking empty-state notice from both entry points; 1-step tours hide Previous and show Finish tour at 1/1 (09-03-PLAN must_have #5 / truth 16)"
    test: "Enable the discovery-tour flag, mount a route where resolveDomSteps() yields 0 targets (or exactly 1), and invoke startTour() from both the TourTrigger button and the first-visit invite toast's Start tour action"
    expected: "0 targets: no dialog or focus trap opens and a non-blocking 'discovery-tour-empty' toast appears; 1 target: dialog opens at 1/1 with Previous hidden and the primary button labeled Finish tour"
    why_human: "The emptyNoticeCount watcher, 'discovery-tour-empty' toast, and hasPrev/isLastStep 0/1/N logic are implemented and wired in Overlay.vue/useDiscoveryTour.ts, and the pure resolver's 0/1-step filtering is unit-tested (tests/unit/discoveryTour.test.ts 'handles 1-step and 0-step pages'), but no automated test (unit or Playwright) exercises the 0-step empty-state toast or the 1-step 1/1 Finish UI. On default-layout routes the always-mounted nav/theme/language/Calendly chrome guarantees >= 4 targets, so these edge states are practically unreachable in production — a human should confirm whether to add coverage or declare them unreachable-by-design."
---

# Phase 9: Discovery Tour Verification Report (Re-run)

**Phase Goal:** Guide first-time and returning visitors through the portfolio's key controls and sections with an accessible, bilingual (EN/DE) discovery tour built on Nuxt UI v4 primitives, triggered via a non-blocking first-visit toast invite plus an always-available subtle replay button.
**Verified:** 2026-12-24T03:51:52Z
**Status:** human_needed
**Re-verification:** Yes — re-run after prior report became stale (build blocker F6 and navbar blocker F7 since fixed)

## What Changed Since the Previous Verification

The previous report (2026-12-24T01:38:31Z) was stale because two blockers were open:

1. **F6 (build blocker):** `pnpm generate` failed at HEAD due to `await useAsyncData(` inside non-async `useContentSearchIndex()` at `app/composables/useContentSearchIndex.ts:87` (introduced in commit `2a4b769`). **FIXED** by commit `9912b50 fix(search): remove await useAsyncData from non-async composable`. Verified: `pnpm generate` now succeeds — 128 routes prerendered, zero errors.

2. **F7 (navbar blocker):** Top-left chrome group overlapped the centered navbar at 768px on `/de` (measured 22.2px in capture build). **FIXED** by commit `68a26a5 fix(layout): resolve chrome/navbar overlap at 768px and palette trigger regressions`. Verified: the desktop breakpoint non-overlap E2E test (`tour-trigger never overlaps the centered navbar or theme picker at 768/1024/1280px on /en and /de`) passes.

The full gate was re-run from scratch in the current working tree (not assumed from prior results).

## Goal Achievement

### Observable Truths

All 23 must-have truths from 09-01-PLAN.md through 09-04-PLAN.md were checked against the actual code and by executing the test suites (not by trusting SUMMARY.md claims).

| # | Truth (plan) | Status | Evidence |
|---|--------------|--------|----------|
| 1 | Discovery-tour flag defaults to off across server flags API and client flag defaults (09-01, D-06) | ✓ VERIFIED | `server/api/flags.get.ts` evaluateFlags includes `'discovery-tour': false`; `app/composables/useFeatureFlags.ts` FeatureFlags type + `defaults` include it as `false`; `tests/server/flags.test.ts` asserts the default response includes `'discovery-tour': false` (passes); E2E flag-off isolation confirms dormancy |
| 2 | Corrupted, malformed, non-version-1, array, prototype-key, or unknown-status localStorage values are safely rejected without throwing or polluting prototypes (09-01, D-01) | ✓ VERIFIED | `parseTourState()` in `app/utils/discoveryTour.ts` uses try/catch JSON parse, plain-object + `hasOwnProperty` checks, exact `version === 1`, allowlisted `status`, and constructs a fresh literal (never spreads untrusted JSON); `tests/unit/discoveryTour.test.ts` covers null/empty/bad-json/array/primitive/wrong-version/unknown-status/`__proto__`/`constructor`/`toString`/`valueOf` payloads and asserts `Object.prototype` is not polluted (all pass) |
| 3 | Once a visitor dismisses or completes the tour, the persisted state records that choice so subsequent visits do not re-invite (09-01, D-01) | ✓ VERIFIED | `serializeTourState()`/`persistStatus()` write `{version, status, updatedAt}` to `TOUR_STORAGE_KEY`; E2E: Dismiss persists `{version:1, status:'dismissed'}` and the invite toast never re-appears after reload; Finish persists `status:'completed'`; Skip on replay does not overwrite `completed` |
| 4 | Dynamic step resolution keeps only mounted, visibly sized targets from the 6-step registry: 5 steps on home by default, 6 with the AI assistant flag, 4 on non-home routes, 0 when no targets exist (09-01, D-04) | ✓ VERIFIED | `DISCOVERY_TOUR_STEPS` holds the 6 targets (navigation/theme/language/projects/calendly/assistant); `resolveMountedSteps()` filters by non-null positive-area rects without mutating the registry; unit tests cover 6/5/4/1/0-step and zero-size rects; E2E asserts `Step 1 of 5` (home), `Step 1 of 6` (with `assistant-beta`), `Step 1 of 4` (`/en/works`) |
| 5 | Tour popover placement flips to the opposite side on overflow and clamps within 16px margins on desktop 1280x800 and mobile 375x812, including tall sections (09-01, D-03/D-05) | ✓ VERIFIED | `computeTourCardPosition()` implements preferred-side fit checks, bottom↔top and right↔left flipping, and strict 16px clamping; unit tests cover top-edge flip, bottom-right clamp, right→left flip, 375x812 mobile clamping, and tall targets exceeding viewport height on both viewports |
| 6 | Complete English and polite-Sie German tour copy with 100% key parity, zero new third-party tour libraries (09-01, D-03/D-05) | ✓ VERIFIED | `i18n/locales/en/tour.json` and `de/tour.json` have identical nested key trees with non-empty leaves; `controls.step_counter` carries `{current}`/`{total}` in both; German uses polite Sie form throughout; parity + step-key-resolution + namespace-registration unit tests pass; `git log 47edcac..HEAD -- package.json pnpm-lock.yaml` is empty (no phase-09 commit touched dependencies); no tour-library package names in package.json |
| 7 | When the flag is off (default), no tour overlay mounts, no invite toast appears, and browser storage is never mutated (09-02, D-06) | ✓ VERIFIED | `app/layouts/default.vue` gates `<TourOverlay>` and `<TourTrigger>` with `v-if="flags['discovery-tour']"` inside `<ClientOnly>`; E2E flag-off isolation on `/en` and `/de`: `tour-trigger` count 0, `tour-dialog` count 0, `tour-backdrop` count 0, no EN/DE invite-toast text, `localStorage['portfolio-discovery-tour']` remains `null` |
| 8 | When enabled on first visit, a non-blocking dismissible bottom-left invite toast appears with Start tour and Dismiss; dismissing, closing, or starting persists the preference so reloading never re-prompts (09-02, D-01/D-06) | ✓ VERIFIED | `Overlay.vue` `onMounted` adds the invite toast only when `shouldShowInvite()` and not print media, with `duration: 0`, `progress: false`, `type: 'background'`, and Start/Dismiss actions that persist `'dismissed'`; E2E: toast sits in the bottom-left quadrant clear of Calendly FAB / language toggle / mobile navbar; Dismiss persists and suppresses the toast across reload |
| 9 | Starting the tour opens a client-only spotlight cutout and opaque bordered step card built solely with Nuxt UI v4 primitives, zero new npm dependencies (09-02, D-03) | ✓ VERIFIED | `Overlay.vue` renders a `<Teleport to="body">` backdrop + spotlight (`boxShadow: 0 0 0 9999px rgba(0,0,0,0.62)`, `ring-2 ring-primary`, 8px padding) and a `role="dialog"` container with `<UCard variant="outline">` plus `UButton`/`UProgress`/`UKbd`; E2E core journey passes; `package.json`/`pnpm-lock.yaml` untouched by phase-09 commits |
| 10 | Tour UI renders strictly on the client on regular layout routes (excluded from SSR/no-JS HTML and 404 error pages); restricted or private-mode storage failures degrade gracefully (09-02, D-05) | ✓ VERIFIED | Both tour mounts are inside `<ClientOnly>` in `default.vue`; `app/error.vue` does not mount the tour and removes `TOUR_INVITE_TOAST_ID` on mount (line 17, 09-04 Rule-1 fix present); all `localStorage` access in `useDiscoveryTour.ts` is `import.meta.client`-guarded with try/catch and an in-memory `memoryStatus` fallback; no-JS E2E tests assert zero tour markup on `/en` and `/de`; 404 isolation E2E passes |
| 11 | The spotlight clips cleanly inside the viewport without horizontal overflow; the dialog clamps on 375px mobile and desktop; bottom-left toasts clear the mobile bottom navbar, right-hand FABs, and print output (09-02, D-01/D-05) | ✓ VERIFIED | `app.vue` configures `<UApp :toaster>` bottom-left with `viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden'`; `app.config.ts` sets `ui.toaster.defaultVariants.position = 'bottom-left'`; backdrop/dialog carry `print:hidden`; E2E `assertNoHorizontalOverflow` passes on desktop and 375px mobile with the tour open; print-media E2E hides trigger/backdrop/dialog |
| 12 | When the flag is enabled, a subtle tooltip-labeled icon button beside the theme picker starts/replays the tour at any time and dismisses any open invite toast; when the flag is off the replay button does not render (09-03, D-01/D-02/D-06) | ✓ VERIFIED | `app/components/tour/Trigger.vue`: `data-testid="tour-trigger"`, `UTooltip` (side bottom, sideOffset 8), compact square `UButton` (`neutral`/`subtle`/`sm`, `lucide:compass`), `aria-label` + `aria-expanded`, motion-reduce-safe classes, `@click="startTour()"`; `default.vue` groups it beside `SettingsThemePicker` in a `print:hidden` wrapper; E2E replays via `tour-trigger` and flag-off asserts count 0; opening the tour removes the invite toast (`toast.remove(TOUR_INVITE_TOAST_ID)` in the `isOpen` watcher) |
| 13 | While the dialog is open, Escape closes and restores focus (falling back to the replay button), ArrowRight/ArrowLeft advance/step back, Tab/Shift+Tab keep focus trapped, and desktop footer badges show the shortcuts (09-03, D-03/D-05) | ✓ VERIFIED | `Overlay.vue` registers a window `keydown` listener only while `isOpen` (modal-scoped — the 09-04 Rule-1 fix is present: `cleanupTracking()` at line 211-225 does NOT remove it, with an explanatory comment), handling Escape/ArrowRight/ArrowLeft/Tab with a focus trap over `getFocusableElements()`; focus restoration checks `isConnected`, excludes toast elements, and falls back to `[data-testid="tour-trigger"]`; `<UKbd>` hints render on `hidden sm:flex`; E2E keyboard test: ArrowRight→Step 2, ArrowLeft→Step 1, 6× Tab containment inside the dialog, Escape closes and focus lands on `tour-trigger` (not `document.body`) |
| 14 | The spotlight and step card stay aligned with targets that resize, scroll, or animate into view (including the auto-collapsing language toggle and scroll-revealed projects section), with clean observer/timer teardown (09-03, D-04/D-05) | ✓ VERIFIED | `Overlay.vue` attaches a `ResizeObserver` on the active target plus passive `scroll` (capture) / `resize` / `transitionend` listeners and 350ms/700ms settle re-measures (skipped under reduced motion); `cleanupTracking()` disconnects the observer, cancels rAF, clears timers, and removes listeners on step change, close, and unmount; E2E reduced-motion test steps to `[data-aos-id="projects"]` and polls until the spotlight wraps the target |
| 15 | Switching between English and German while the invite toast is open updates the toast in place without duplicating toasts (09-03, D-05) | ✓ VERIFIED | `Overlay.vue` watches `locale` and calls `toast.update(TOUR_INVITE_TOAST_ID, buildInviteToastPayload())` only while the invite toast is still open; E2E: an open English invite toast switches to the German title in place and the toaster item count stays 1 |
| 16 | Zero visible targets → non-blocking empty-state notice instead of a broken dialog (from both entry points); 1-step tours hide Previous and show Finish at 1/1; multi-step tours hide Previous on step 1 and swap Next to Finish on the final step (09-03, D-02/D-04) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Implemented and wired: `startTour()` increments `emptyNoticeCount` and keeps `isOpen = false` on 0 targets; `Overlay.vue` watches `emptyNoticeCount` (line 381) to show the `discovery-tour-empty` toast; `hasPrev`/`isLastStep` drive Previous visibility and the Finish label. Multi-step behavior IS E2E-exercised (Previous absent on step 1; Finish on final step). BUT the 0-step empty-state toast and the 1-step 1/1 Finish UI are exercised by no automated test — see `behavior_unverified_items` and Human Verification #1 |
| 17 | Under prefers-reduced-motion, tour scrolling is instant and spotlight/card/trigger transitions are disabled with no settle timers; under print media the replay trigger and tour overlay are hidden (09-03, D-05) | ✓ VERIFIED | `isReducedMotion = computed(() => prefersReducedMotion.value === 'reduce')` (strict string comparison); settle timers are skipped under reduced motion; `motion-reduce:transition-none motion-reduce:duration-0` classes on spotlight and trigger; E2E reduced-motion project asserts `transition-duration: 0s` on spotlight and trigger; print-media E2E asserts trigger/backdrop/dialog not visible |
| 18 | German tour copy wraps cleanly inside the clamped dialog and toast without overflowing 375/768/1024/1280px viewports, and the theme picker paired with the replay button never overlaps the centered German navigation bar (09-03 backstop) | ✓ VERIFIED | E2E German journey on `/de` asserts localized copy (`Schritt X von 5`, `Nächster Schritt`, `Vorheriger Schritt`, `Tour überspringen`, `Tour beenden`) with `assertNoHorizontalOverflow` on mobile (375px) and desktop; the desktop breakpoint test asserts `tour-trigger` does not overlap the navbar or theme picker on `/de` at 768/1024/1280px — **PASSES** (F7 fix verified) |
| 19 | Automated browser tests can toggle discovery-tour and assistant-beta flags across both the API and static prerendered payloads while existing assistant-flag tests keep working (09-04, D-06) | ✓ VERIFIED | `tests/e2e/flag-helpers.ts` exports `FeatureFlagOverrides`, `enableFeatureFlags()` (patches `**/api/flags` and the devalue `_payload.json` entries by appending fresh literal indexes), `enableDiscoveryTourFlag()`, and the preserved `enableAssistantFlag()` delegate; the discovery-tour suite uses both flags and passes; `enableAssistantFlag` backward compatibility preserved |
| 20 | With the flag off by default, browser verification confirms zero replay button, zero invite toast, zero tour dialog, and zero storage mutations on English and German pages (09-04, D-06) | ✓ VERIFIED | Flag-off isolation E2E on `/en` and `/de` (desktop + mobile projects): `tour-trigger`/`tour-dialog`/`tour-backdrop` count 0, no EN/DE invite-toast text, storage `null`, clean diagnostics |
| 21 | With the flag enabled, browser verification confirms bottom-left invite toast clearance, one-time persistence across reloads, replay trigger launch, dynamic 4/5/6-step resolution, zero breakpoint overlap at 768/1024/1280px in EN and DE, and zero horizontal overflow on desktop and 375px mobile (09-04, D-01/D-02/D-04/D-05/D-06) | ✓ VERIFIED | All corresponding tests in `tests/e2e/discovery-tour.spec.ts` pass: 35 passed / 25 project-gated skips across desktop, mobile, reduced-motion, and no-js projects (re-run by this verifier against a fresh `nuxt generate` build) |
| 22 | Browser verification confirms bilingual EN/DE copy with in-place toast translation, full keyboard navigation with focus trap and toast-safe focus restoration, reduced-motion zero-transition behavior, clean no-JS rendering with zero tour markup, print-media hiding, and 404 route isolation (09-04, D-05) | ✓ VERIFIED | All corresponding describes in the discovery-tour E2E suite pass, including the 404 isolation test (zero invite toast and zero `tour-trigger` on `/en/non-existent-tour-check` with the flag enabled) |
| 23 | The complete repository verification gate (lint, typecheck, unit tests, static generation, and full browser E2E suite) passes with zero regressions across all existing portfolio routes (09-04, D-05/D-06) | ✗ FAILED (BLOCKER) | lint ✓ (exit 0), typecheck ✓ (exit 0), unit tests ✓ (256/256 across 35 files), static generation ✓ (`nuxt generate` success, 128 routes). Full E2E in the current working tree: **327 passed / 117 skipped / 10 failed**. The 10 failures are ALL non-tour: 4 pre-existing (`journeys-and-interactions.spec.ts:114` and `portfolio.spec.ts:94` on desktop+mobile — same `/api/flags`-on-404 mechanism confirmed at base commit in prior verification) + 6 new in `command-palette.spec.ts` (desktop/mobile/reduced-motion × 2 tests — i18n key mismatch `command_palette.help_title` missing the `global.` namespace prefix in committed `CommandPalette.vue`, exposed by the untracked `tests/e2e/command-palette.spec.ts` and the uncommitted `playwright.config.ts` testMatch change). **Zero failures in `discovery-tour.spec.ts`; phase 09 introduces zero regressions** — but the full gate as literally stated does not pass. See Human Verification #2 |

**Score:** 21/23 truths verified (1 present but behavior-unverified, 1 failed — full gate not green)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `server/api/flags.get.ts` | Default-off `discovery-tour` flag | ✓ EXISTS + SUBSTANTIVE | `'discovery-tour': false` in `evaluateFlags` map |
| `app/composables/useFeatureFlags.ts` | Client flag type + default | ✓ EXISTS + SUBSTANTIVE | `'discovery-tour': boolean` in `FeatureFlags`, `false` in `defaults` |
| `app/utils/discoveryTour.ts` | Pure framework-free tour engine | ✓ EXISTS + SUBSTANTIVE | 243 lines; all constants, 6-step registry, `parseTourState`/`serializeTourState`/`shouldShowTourInvite`/`resolveMountedSteps`/`computeTourCardPosition`; zero Vue/Nuxt imports |
| `i18n/locales/en/tour.json` | English tour copy | ✓ EXISTS + SUBSTANTIVE | trigger/toast/controls/empty/6 steps; matches UI-SPEC copy |
| `i18n/locales/de/tour.json` | German (polite-Sie) tour copy | ✓ EXISTS + SUBSTANTIVE | Identical key tree; Sie form verified |
| `i18n/locales/messages.ts` | tour namespace registration | ✓ EXISTS + SUBSTANTIVE | `en_tour`/`de_tour` imported and registered under `tour` for en and de |
| `tests/server/flags.test.ts` | Default flag assertion | ✓ EXISTS + SUBSTANTIVE | Asserts full default response incl. `'discovery-tour': false`; passes |
| `tests/unit/discoveryTour.test.ts` | Unit coverage | ✓ EXISTS + SUBSTANTIVE | 18 tests: constants/registry, persistence + prototype-pollution security, step filtering, positioning, EN/DE parity; all pass |
| `app/composables/useDiscoveryTour.ts` | Shared tour state controller | ✓ EXISTS + SUBSTANTIVE | useState keys, client-guarded storage with in-memory fallback, full action set + readonly exports |
| `app/components/tour/Overlay.vue` | Invite toast + spotlight/dialog | ✓ EXISTS + SUBSTANTIVE | 565 lines; invite toast, Teleport spotlight, opaque `UCard variant="outline"`, keyboard/focus trap, live tracking, locale sync, empty-state watcher; zero `<h1>`, zero `role="status"` attributes (only CSS selector string at line 304), zero `v-html` |
| `app/components/tour/Trigger.vue` | Replay trigger button | ✓ EXISTS + SUBSTANTIVE | `data-testid="tour-trigger"`, UTooltip + compact square UButton, aria attrs, motion-reduce safe |
| `app/layouts/default.vue` | Flag-gated mounts | ✓ EXISTS + SUBSTANTIVE | Grouped top-left chrome (ThemePicker + ContentSearch + CommandPalette + ClientOnly TourTrigger) and ClientOnly TourOverlay, both tour mounts `v-if="flags['discovery-tour']"` |
| `app/app.vue` | Bottom-left toaster shell | ✓ EXISTS + SUBSTANTIVE | `<UApp :toaster>` bottom-left with mobile/print-safe viewport; single `role="status"` live region preserved |
| `app/app.config.ts` | Toaster default variant | ✓ EXISTS + SUBSTANTIVE | `ui.toaster.defaultVariants.position = 'bottom-left'` |
| `app/error.vue` | Error-screen isolation | ✓ EXISTS + SUBSTANTIVE | `toast.remove(TOUR_INVITE_TOAST_ID)` on mount (line 17, 09-04 Rule-1 fix) |
| `tests/e2e/flag-helpers.ts` | Flag toggle helpers | ✓ EXISTS + SUBSTANTIVE | `enableFeatureFlags`/`enableDiscoveryTourFlag`/`enableAssistantFlag` with API + payload patching |
| `tests/e2e/error-handling.spec.ts` | Complete flags mock | ✓ EXISTS + SUBSTANTIVE | Line 58 mock includes `'discovery-tour': false` |
| `playwright.config.ts` | Multi-profile testMatch | ✓ EXISTS + SUBSTANTIVE | reduced-motion and no-js `testMatch: /(?:motion\|discovery-tour\|command-palette)\.spec\.ts/` (command-palette added in uncommitted working-tree change) |
| `tests/e2e/discovery-tour.spec.ts` | 4-project E2E suite | ✓ EXISTS + SUBSTANTIVE | 15 tests covering flag-off isolation, invite toast + persistence, core journey, dynamic 4/5/6 steps, breakpoint non-overlap, EN/DE + locale sync, keyboard/focus, reduced-motion, no-JS, print, 404 isolation; **35 passed** |

**Artifacts:** 19/19 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `server/api/flags.get.ts` | `app/composables/useFeatureFlags.ts` | shared `'discovery-tour'` key defaulting to `false` | ✓ WIRED | Both define the key with `false` default |
| `tests/server/flags.test.ts` | `server/api/flags.get.ts` | default-response assertion | ✓ WIRED | Test asserts `'discovery-tour': false`; passes |
| `tests/unit/discoveryTour.test.ts` | `app/utils/discoveryTour.ts` | unit assertions over engine exports | ✓ WIRED | 18 tests import and exercise all engine exports; pass |
| `tests/unit/discoveryTour.test.ts` | `i18n/locales/{en,de}/tour.json` | recursive key-parity + step key resolution | ✓ WIRED | Parity and resolution tests pass |
| `i18n/locales/messages.ts` | `i18n/locales/{en,de}/tour.json` | `en_tour`/`de_tour` under `tour` key | ✓ WIRED | Registered for en and de; parity test asserts presence |
| `app/composables/useFeatureFlags.ts` | `app/layouts/default.vue` | `flags['discovery-tour']` gates TourOverlay/TourTrigger | ✓ WIRED | `default.vue` awaits `useFeatureFlags()` and gates both mounts |
| `app/utils/discoveryTour.ts` | `app/composables/useDiscoveryTour.ts` | `DISCOVERY_TOUR_STEPS`, `parseTourState`, `serializeTourState`, `shouldShowTourInvite`, `resolveMountedSteps` | ✓ WIRED | All imported and used in the composable |
| `app/composables/useDiscoveryTour.ts` | `app/components/tour/Overlay.vue` | reactive state + actions | ✓ WIRED | Overlay destructures state/actions and wires watchers |
| `i18n/locales/messages.ts` | `app/components/tour/Overlay.vue` | `t('tour.*')` lookups | ✓ WIRED | All toast/dialog copy rendered via `t()` interpolation |
| `app/app.vue` | `app/components/tour/Overlay.vue` | `UApp :toaster` bottom-left positioning | ✓ WIRED | Toaster config present; E2E asserts bottom-left placement |
| `app/components/tour/Trigger.vue` | `app/composables/useDiscoveryTour.ts` | `@click="startTour()"` | ✓ WIRED | Click handler calls `startTour()` |
| `app/components/tour/Overlay.vue` | `app/components/tour/Trigger.vue` | focus-restoration fallback `[data-testid="tour-trigger"]` | ✓ WIRED | `restoreFocus()` falls back to the trigger; E2E asserts focus lands there |
| `app/components/tour/Overlay.vue` | `app/utils/discoveryTour.ts` | `TOUR_INVITE_TOAST_ID`, `computeTourCardPosition()` | ✓ WIRED | Both used in toast removal and dialog positioning |
| `tests/e2e/flag-helpers.ts` | `tests/e2e/discovery-tour.spec.ts` | `enableDiscoveryTourFlag()` / `enableFeatureFlags()` | ✓ WIRED | Imported and used throughout the suite |
| `playwright.config.ts` | `tests/e2e/discovery-tour.spec.ts` | `testMatch` regex on reduced-motion/no-js | ✓ WIRED | Suite runs on all 4 projects (35 passed) |
| `tests/e2e/discovery-tour.spec.ts` | `app/components/tour/{Overlay,Trigger}.vue` | `data-testid` contract assertions | ✓ WIRED | All nine contract testids present and asserted |

**Wiring:** 17/17 connections verified

## Requirements Coverage

| Requirement | Status | Blocking Issue |
|-------------|--------|----------------|
| TOUR-01: Hybrid trigger — non-blocking first-visit toast invite (persisted in localStorage, prompts once) plus subtle always-available replay button | ✓ SATISFIED | — (toast invite + persistence + replay all E2E-verified; flag-off default verified) |
| TOUR-02: Interactive multi-step tour on Nuxt UI v4 primitives, zero third-party tour libraries, spotlighting mounted targets, dynamic skipping of flagged/absent targets | ✓ SATISFIED | — (built on UCard/UButton/UProgress/UKbd/UTooltip/useToast with a custom Teleport spotlight per the 09-02 plan design; UPopover itself is not used — the requirement's core intent is met; dynamic 4/5/6-step skipping E2E-verified) |
| TOUR-03: Full bilingual EN/DE, keyboard navigation (Escape/ArrowLeft/ArrowRight), focus management, prefers-reduced-motion, print hiding, safe no-JS/SSR degradation | ✓ SATISFIED | — (all verified in code and E2E; one plan-level edge case — 0-step empty-state and 1-step 1/1 Finish UI — lacks test exercise; see Human Verification #1) |
| TOUR-04: Automated unit + Playwright E2E coverage verifying first-visit toast persistence, button replay, step progression, keyboard dismissal, and zero regressions on existing routes | ? NEEDS HUMAN | Test coverage for persistence/replay/step progression/keyboard dismissal is verified (256 unit + 35 E2E project-runs pass), but "zero regressions on existing routes" cannot be confirmed as a green gate: the full E2E run has 10 failures (all non-tour; 4 pre-existing + 6 from uncommitted command-palette test additions); see Human Verification #2 |

**Coverage:** 3/4 requirements fully satisfied, 1 needs human decision. All four TOUR IDs are accounted for in REQUIREMENTS.md (checkboxes `[x]`); note the traceability table still lists Phase 9 as "Planned" — docs inconsistency.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No TODO/FIXME/placeholder/stub patterns in any tour file | — | None found |
| `app/components/tour/Overlay.vue` | — | Zero `<h1>`, zero `role="status"` attributes (only CSS selector string at line 304), zero `v-html` (prohibitions hold) | — | Confirmed by inspection and E2E invariants (single `h1`, single `role="status"`) |
| `app/components/tour/Overlay.vue` | 211-225 | `cleanupTracking()` correctly does NOT remove the modal-scoped keydown listener (09-04 Rule-1 fix present with explanatory comment) | — | Keyboard navigation survives step changes; E2E keyboard test passes |
| `app/error.vue` | 17 | `toast.remove(TOUR_INVITE_TOAST_ID)` on mount (09-04 Rule-1 fix present) | — | 404 error screens never show the invite toast; E2E 404 isolation passes |
| `09-REVIEW.md` WR-001/WR-002/WR-003 | — | Open review warnings in non-tour files (CommandPalette locale key mismatch, ContentSearch `item.to` vs `id`, hardcoded EN/DE strings) | ⚠️ Warning | WR-001 is the root cause of the 6 command-palette E2E failures (`command_palette.help_title` missing `global.` prefix); non-tour scope |
| `09-UI-REVIEW.md` F1–F5 | — | Minor visual/typography findings from the prior UI audit (mobile toast↔dialog overlap on Start, spotlight grow-from-corner artifact, typography deviations, `gap-3` off-scale) | ⚠️ Warning | F6 (build blocker) and F7 (navbar overlap) are now FIXED; F1–F5 remain as documented minor issues |

**Anti-patterns:** 0 blockers in tour code, 2 warning groups (non-tour review findings + prior UI audit minor issues)

## Human Verification Required

### 1. Zero-step empty-state notice and 1-step 1/1 Finish UI edge behaviors (UNCHANGED from prior report)
**Test:** With the discovery-tour flag enabled, invoke `startTour()` (from both the `tour-trigger` button and the invite toast's Start tour action) on a route/context where `resolveDomSteps()` yields 0 targets, and on a context yielding exactly 1 target.
**Expected:** 0 targets → no dialog or focus trap opens and a non-blocking `discovery-tour-empty` toast appears; 1 target → dialog opens at 1/1 with Previous hidden and the primary button labeled Finish tour.
**Why human:** The logic is implemented and wired (`emptyNoticeCount` watcher at Overlay.vue:381, `hasPrev`/`isLastStep`), and the pure resolver's 0/1-step filtering is unit-tested, but no automated test exercises these two UI behaviors. On default-layout routes the always-mounted nav/theme/language/Calendly chrome guarantees ≥ 4 targets, so the edge states are practically unreachable in production — confirm whether to add coverage or declare them unreachable-by-design.
**Status:** UNCHANGED — still no automated coverage added since the prior report.

### 2. Full repository E2E gate attribution ("zero regressions on existing routes") — UPDATED
**Test:** The full gate was re-run in the current working tree: `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e`.
**Results:** lint ✓, typecheck ✓, unit tests ✓ (256/256), generate ✓ (128 routes), full E2E: **327 passed / 117 skipped / 10 failed**.
**The 10 failures (all non-tour):**
- **4 pre-existing** (unchanged from prior report): `journeys-and-interactions.spec.ts:114` and `portfolio.spec.ts:94` on desktop+mobile — the `/api/flags`-on-404 mechanism confirmed at base commit in the prior verification.
- **6 new** in `command-palette.spec.ts` (desktop, mobile, reduced-motion × 2 tests: `/help` and `/?` help-toast tests): the test expects `getByText('Command palette')` to be visible after clicking the help command, but the toast title resolves to the raw key because `CommandPalette.vue` calls `t('command_palette.help_title')` while the key lives at `global.command_palette.help_title` (missing `global.` namespace prefix — this is review finding WR-001's sibling issue). The test file `tests/e2e/command-palette.spec.ts` is untracked and the `playwright.config.ts` testMatch change adding `command-palette` is uncommitted — these failures only surface because of the in-progress working-tree changes to the command-palette feature, not from phase 09.

**Expected:** Phase 09 introduces zero regressions — confirmed: zero failures in `discovery-tour.spec.ts`, all tour unit tests pass, build and navbar blockers fixed. However, the full gate is not green in the current tree.

**Why human:** A human must decide how to handle the non-green gate:
1. Fix the 6 command-palette failures (add the `global.` prefix to the i18n keys in `CommandPalette.vue`) — a one-line fix in a non-tour file
2. Fix or accept the 4 pre-existing `/api/flags`-on-404 failures (e.g., serve a flags fallback in `scripts/serve-static.mjs`)
3. Re-run the full gate on a clean HEAD checkout to confirm the 6 command-palette failures are working-tree-only artifacts
4. Amend the 09-04 must_have #5 wording to scope "zero regressions" to phase-09-introduced regressions rather than requiring a fully green repository gate

**Status:** UPDATED — build blocker (F6) and navbar blocker (F7) are fixed; gate re-run with 10 failures (was 4), all attributed to non-tour causes.

## Gaps Summary

### Critical Gaps (Block Progress)

None in tour code. The phase goal — an accessible, bilingual discovery tour with hybrid toast-invite + replay-button triggers — is fully implemented and verified. The build blocker (F6) and navbar blocker (F7) from the prior UI audit are fixed.

### Non-Critical Gaps (Can Defer)

1. **Edge behaviors lack test exercise** (09-03 must_have #5 / truth 16)
   - Issue: The 0-step empty-state toast and 1-step 1/1 Finish UI are implemented but not exercised by any automated test.
   - Impact: Limited — practically unreachable on default-layout routes (≥ 4 always-mounted targets); core multi-step behavior is fully E2E-verified.
   - Recommendation: Add component/E2E coverage or declare unreachable-by-design (human decision, see Human Verification #1).

2. **Full repository E2E gate is not green in the current tree** (09-04 must_have #5 / truth 23)
   - Issue: 10 failures (all non-tour): 4 pre-existing `/api/flags`-on-404 + 6 command-palette i18n key mismatch from uncommitted working-tree changes.
   - Impact: Does not block the tour goal (all tour tests pass; zero phase-09 regressions), but the "zero regressions on existing routes" claim cannot be confirmed as a green gate.
   - Recommendation: Human decision on gate attribution (see Human Verification #2).

3. **REQUIREMENTS.md traceability inconsistency**
   - Issue: All four TOUR checkboxes are `[x]`, but the traceability table still reads `| TOUR-01..04 | Phase 9: Discovery Tour | Planned |`.
   - Impact: Documentation only.
   - Recommendation: Update the table row to "Complete".

4. **Open code-review dispositions**
   - Issue: `09-REVIEW-DISPOSITION.md` lists W-01..W-06, I-01..I-05, WR-001..WR-003, IN-001..IN-008 as "open". Tour-relevant: WR-001 (CommandPalette locale key mismatch — root cause of the 6 command-palette E2E failures) and W-05 (stale spotlight if target removed mid-tour).
   - Impact: Non-blocking warnings; WR-001 is outside tour scope but causes test failures.
   - Recommendation: Triage in a follow-up; fix WR-001 by adding the `global.` prefix to the affected `t()` calls in `CommandPalette.vue`.

## Verification Metadata

**Verification approach:** Goal-backward, with every plan must_have cross-checked against actual code and by executing the test suites
**Must-haves source:** 09-01-PLAN.md through 09-04-PLAN.md frontmatter `must_haves.truths` (23 truths total)
**Automated checks executed by this verifier:**
- `pnpm lint` — exit 0, no findings
- `pnpm typecheck` — exit 0
- `pnpm test` (full unit suite) — 256/256 passed (35 files)
- `pnpm generate` — success, 128 routes prerendered (F6 build blocker FIXED)
- `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` (4 projects) — 35 passed, 25 project-gated skips
- `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts --project=desktop -g "breakpoint"` — 1 passed (F7 navbar blocker FIXED)
- `pnpm test:e2e` (full suite) — 327 passed, 117 skipped, 10 failed (all non-tour; see Human Verification #2)
**Human checks required:** 2
**Total verification time:** ~10 min

---
*Verified: 2026-12-24T03:51:52Z*
*Verifier: GSD phase verifier (sequential, main working tree, re-run after stale report)*
