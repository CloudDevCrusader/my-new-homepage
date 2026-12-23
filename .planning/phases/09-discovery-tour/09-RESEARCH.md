# Phase 09: Discovery Tour - Research

**Researched:** 2026-12-23
**Domain:** Interactive accessible bilingual discovery tour on Nuxt 4 + Nuxt UI v4 (`@nuxt/ui@4.13.3`) + `@nuxtjs/i18n` + `@vueuse/core`
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01 (Hybrid trigger):** On first visit, display a non-blocking, dismissible Nuxt UI toast (`useToast()`) inviting the visitor to take a quick discovery tour with **Start tour** and **Dismiss** actions. Persist seen/dismissed/completed state in `localStorage` so the toast is shown at most once.
- **D-02 (Replay button):** Provide a subtle, accessible trigger button (using Nuxt UI `UButton` + `UTooltip`) so any visitor can start or replay the tour at any time, even after dismissing or completing it.
- **D-03 (Nuxt UI v4 only — zero extra tour dependencies):** `@nuxt/ui@4.13.3` has no built-in `<UTour>` component; build the tour directly on Nuxt UI v4 primitives (`UCard`, `UButton`, `UTooltip`, `UKbd`, `UProgress`, `useToast()`) + a lightweight highlight/spotlight overlay anchored to target DOM elements. Do not add Driver.js, Shepherd.js, Intro.js, or other external tour libraries.
- **D-04 (Dynamic target awareness):** Tour steps must target real, mounted controls/sections on the portfolio (e.g., Navigation, Theme Picker, Language Switcher, Featured Works / CV, Calendly booking button, and AI Assistant Drawer) and gracefully skip any step whose target element is not mounted (such as when the `assistant-beta` feature flag is off or on non-home routes).
- **D-05 (Accessibility, i18n, motion, print, static/no-JS safety):**
  - Full EN and DE i18n strings in `i18n/locales/en.json` and `i18n/locales/de.json`. *(Note: see codebase discovery below — this repository splits locales across `i18n/locales/{en,de}/*.json` registered in `i18n/locales/messages.ts`.)*
  - Keyboard accessible (`Escape` closes, `ArrowRight`/`ArrowLeft` navigate steps, visible focus ring per Phase 8 contract, focus restored on close).
  - Respects `prefers-reduced-motion` (no animated scroll/spotlight transitions under reduce).
  - Hidden in `@media print` (`print:hidden`) and client-only so SSR/static prerender and no-JS environments render cleanly with zero hydration mismatch.
  - Existing Playwright E2E suites must not be broken by the first-visit toast or tour trigger (toast is non-blocking and dismissible, does not cover nav/CTAs, and causes no layout shift).

### the agent's Discretion
- Exact placement of the subtle tour replay button (e.g., adjacent to `ThemePicker` / `LanguageToggle` in `default.vue` or inside the navbar/footer) so it harmonizes with existing fixed controls on both desktop and 375px mobile without overlapping.
- Exact step list, copy wording, and spotlight/popover positioning math (including viewport-edge clamping and resize/scroll recalculation).
- Exact `localStorage` key naming and schema (e.g., versioned key so future tour updates can optionally re-invite or stay dismissed).

### Deferred Ideas (OUT OF SCOPE)
- Multi-route guided tours that auto-navigate across `/works`, `/experience`, `/cv` mid-tour (keep v1 single-route aware, navigating back to home or filtering to mounted targets cleanly).
- Analytics event tracking per tour step.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TOUR-01 | Hybrid trigger: non-blocking first-visit Nuxt UI toast invite (persisted in `localStorage` so it prompts once) plus a subtle always-available trigger/replay button | Verified `useToast()` API (`duration: 0`, `progress: false`, `type: 'background'`, `actions`, `'onUpdate:open'`), `<UApp :toaster="{ position: 'bottom-left', ui: { viewport: '...' } }">` positioning fix so the toast never blocks `LanguageToggle`/`CalendlyButton`, versioned `localStorage` parser in `app/utils/discoveryTour.ts`, and `<TourTrigger />` (`UButton` + `UTooltip`) beside `<SettingsThemePicker />` inside `<ClientOnly>`. |
| TOUR-02 | Interactive multi-step discovery tour built on Nuxt UI v4 primitives (`UPopover`/`UCard`/`UButton`/`UKbd`/`UProgress`/`useToast`) with zero third-party tour libraries, spotlighting mounted portfolio controls/sections and dynamically skipping feature-flagged or absent targets | Verified 6 real mounted target selectors (`nav[aria-label="Primary"]`, `[data-testid="theme-picker-trigger"]`, `[data-testid="language-toggle"]`, `[data-aos-id="projects"]`, `[data-testid="calendly-fab"]`, `[data-testid="assistant-trigger"]`), dynamic DOM resolution filtering unmounted/hidden targets, pure positioning & viewport clamping algorithm, `<UCard variant="outline">` + `<UProgress>` + `<UKbd>` + `<UButton>` dialog, and `box-shadow` spotlight cutout inside `fixed inset-0 overflow-hidden` layer at `z-[80]`/`z-[85]`. |
| TOUR-03 | Full bilingual EN/DE localization, keyboard navigation (Escape/ArrowLeft/ArrowRight), focus management, `prefers-reduced-motion` support, print hiding, and safe no-JS/SSR degradation | Verified `i18n/locales/{en,de}/tour.json` + `i18n/locales/messages.ts` registration, live locale sync for open toast, WAI-ARIA `role="dialog"` + focus trap + safe focus restoration (with fallback to `tour-trigger` when started from toast), `usePreferredReducedMotion() === 'reduce'`, `motion-reduce:transition-none`, `print:hidden` on trigger/overlay/toaster, and `<ClientOnly>` wrapping for zero SSR/no-JS regressions. |
| TOUR-04 | Automated unit and Playwright E2E test coverage verifying first-visit toast persistence, button replay, step progression, keyboard dismissal, and zero regressions on existing routes | Verified Vitest `node` unit test pattern (`tests/unit/discoveryTour.test.ts` testing storage schema, dynamic step filtering, card positioning math, EN/DE i18n parity) and Playwright 4-project suite (`desktop`, `mobile`, `reduced-motion`, `no-js`) with `playwright.config.ts` `testMatch` extension. |
</phase_requirements>

## Project Constraints (from `.github/copilot-instructions.md`)

> `./GEMINI.md` does not exist in the repository root; `.planning/config.json` (`claude_md_path: "./.github/copilot-instructions.md"`) points to `./.github/copilot-instructions.md` [VERIFIED: .planning/config.json:69].

Actionable directives extracted from `.github/copilot-instructions.md` [VERIFIED: .github/copilot-instructions.md:1-78]:
- Package manager: **pnpm** (`pnpm@11.29.0` per `package.json`). Do not use npm/yarn lockfiles.
- Keep `notion-export/` and `my-canvas/` completely untouched.
- Use **two-space indentation** and **LF line endings**.
- Prefer `<script setup lang="ts">` and **Nuxt/Vue auto-imports** instead of unnecessary manual imports.
- Use **Nuxt UI** and the existing Tailwind/theme configuration rather than introducing a parallel component or styling system.
- CI gate commands run from repo root: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm generate`, `pnpm test:e2e`.

## Summary

Phase 9 builds a zero-dependency, bilingual (EN/DE), accessible interactive discovery tour directly on the project's existing Nuxt UI v4 (`@nuxt/ui@4.13.3`) primitives, VueUse (`@vueuse/core@14.4.0`), and `@nuxtjs/i18n@10.8.0`. Codebase inspection revealed five high-impact technical realities that directly shape the implementation plan:

1. **Nuxt UI v4 Toaster Configuration Gotcha:** `app/app.config.ts` currently sets `ui.toaster: { position: 'bottom-left' }` at the top level [VERIFIED: app/app.config.ts:29-31], but `@nuxt/ui@4.13.3`'s `useComponentProps("toaster", _props)` only reads `appConfig.ui.toaster.defaultVariants.position` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/composables/useComponentProps.js:61-63]. Without passing `:toaster` on `<UApp>` in `app/app.vue` (and using `defaultVariants` in `app.config.ts`), toasts silently default to `bottom-right` [VERIFIED: .nuxt/ui/toaster.ts:88-90] — directly colliding with `CalendlyButton` (`bottom-20 right-6` / `sm:bottom-6 right-6`) and `AssistantDrawer` (`bottom-20 right-6` / `sm:bottom-6 right-6`). Configuring `<UApp :toaster="{ position: 'bottom-left', ui: { viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden' } }">` puts all toasts cleanly in the open bottom-left quadrant, clears the mobile bottom navbar and right-hand FABs, avoids the top-right `LanguageToggle` hit-test in `navigation-and-i18n.spec.ts`, and hides toasts in `@media print`.
2. **Domain-Split i18n Architecture:** The codebase does not use `i18n/locales/en.json` or `i18n/locales/de.json`; instead, `i18n/locales/messages.ts` imports namespace JSON files under `i18n/locales/en/*.json` and `i18n/locales/de/*.json` [VERIFIED: i18n/locales/messages.ts:1-38]. Tour copy belongs in `i18n/locales/en/tour.json` and `i18n/locales/de/tour.json`, registered under `tour` in `messages.ts`.
3. **Strict-Mode Playwright Invariants:** Existing E2E tests enforce strict DOM invariants: `motion.spec.ts` asserts `page.locator('[role="status"][aria-live="polite"]')` in strict mode (a second mounted `role="status"` element would break it), `catalog-seo-a11y.spec.ts` asserts `h1` count is `1` and every rendered button/link has an accessible name, and `themes.spec.ts` checks `theme-picker-trigger` vs `nav[aria-label="Primary"]` overlap across 768/1024/1280px viewports. Designing the tour around these invariants avoids regressions on the first pass.

**Primary recommendation:** Split the implementation into pure, Node-testable helpers (`app/utils/discoveryTour.ts`), a shared `useState`-backed composable (`app/composables/useDiscoveryTour.ts`), and two `<ClientOnly>` UI components (`app/components/tour/Trigger.vue` paired beside `SettingsThemePicker` in `default.vue`, and `app/components/tour/Overlay.vue` managing the first-visit toast + spotlight/card dialog).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Tour persistence (`localStorage` read/write/schema validation) | Browser / Client | — | Visitor onboarding dismissal/completion is per-browser preference with no server session or PII. |
| First-visit toast invitation & replay trigger rendering | Browser / Client (`<ClientOnly>`) | Frontend Server (SSR omits via `<ClientOnly>`) | Requires `localStorage`, viewport measurement, and interactive handlers; omitting during SSR guarantees zero hydration mismatch and clean no-JS degradation. |
| Dynamic target discovery, scroll-into-view, spotlight & card positioning | Browser / Client | — | Depends on live mounted DOM (`document.querySelector`, `getBoundingClientRect`, `ResizeObserver`, feature-flag-rendered controls). |
| Keyboard navigation, focus trap & focus restoration | Browser / Client | — | Requires DOM focus control and `window` keydown listeners during active modal dialog state. |
| Bilingual EN/DE copy & locale reactivity | Frontend Server (SSR bundle) + Browser / Client | — | Bundled statically via `i18n/locales/{en,de}/tour.json` and `i18n/locales/messages.ts`, switching reactively via `useI18n()`. |
| Feature-flag evaluation (`assistant-beta`) | Frontend Server / API (`/api/flags` + static payload) | Browser / Client (consumes mounted DOM) | Existing `useFeatureFlags()` controls whether `<AssistantDrawer>` mounts; tour inspects mounted DOM rather than duplicating flag logic. |

## Standard Stack

### Core (All Already Installed — Zero New Packages per D-03)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@nuxt/ui` | `^4.13.3` [VERIFIED: package.json:34] | `UCard`, `UButton`, `UTooltip`, `UKbd`, `UProgress`, `UIcon`, `useToast()` | Project's canonical UI library (D-03); Reka UI accessible primitives with Tailwind v4 theme integration. |
| `nuxt` | `4.7.0` [VERIFIED: package.json:43] | `<ClientOnly>`, `useState`, `<Teleport>`, auto-imports | Project framework. |
| `@vueuse/core` / `@vueuse/nuxt` | `14.4.0` [VERIFIED: package.json:39-40] | `usePreferredReducedMotion()` | Already used in `ScrollToTop.vue` [VERIFIED: app/components/layout/ScrollToTop.vue:3]; returns `'reduce' | 'no-preference'` string union. |
| `@nuxtjs/i18n` | `^10.8.0` [VERIFIED: package.json:35] | `useI18n()` bilingual EN/DE copy | Project's i18n layer (`en`, `de`). |

### Supporting (Test Infrastructure — Already Installed)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `vitest` | `^5.1.2` [VERIFIED: package.json:58] | Fast unit tests in `node` environment | Test pure persistence parsing, step filtering, viewport positioning math, and EN/DE i18n key parity. |
| `@playwright/test` | `^1.66.0` [VERIFIED: package.json:54] | E2E verification across `desktop`, `mobile`, `reduced-motion`, `no-js` | Verify toast lifecycle, `localStorage` persistence, replay button, spotlight stepping, keyboard/focus, print hiding, and no-JS safety. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom lightweight spotlight + Nuxt UI `UCard` | Driver.js / Shepherd.js / Intro.js | **Rejected (Locked D-03):** Adds third-party bundle weight, foreign CSS styling that clashes with the 5 Dracula/Catppuccin themes, and duplicates Nuxt UI primitives. |
| `<UPopover>` anchored to virtual Reka UI reference | Fixed `<UCard>` positioned by pure viewport-clamping math inside `<Teleport to="body">` | **Recommended:** Reka UI `UPopover` virtual reference requires reaching into internal Reka `reference` objects and fights tall scrolled AOS sections; a `fixed` `<UCard variant="outline">` positioned by a pure, unit-tested `computeTourCardPosition()` function gives deterministic viewport clamping on 375px mobile through 3440px ultrawide and keeps spotlight + dialog synchronized under a single `rAF` rect measurement loop. |

**Installation:** None required (D-03 prohibits adding external tour packages).

### Package Legitimacy Audit

> **Not applicable — zero external packages are installed in Phase 9** (locked by D-03). All dependencies (`@nuxt/ui@4.13.3`, `@vueuse/core@14.4.0`, `@nuxtjs/i18n@10.8.0`, `nuxt@4.7.0`, `vitest@5.1.2`, `@playwright/test@1.66.0`) are pre-existing in `package.json` [VERIFIED: package.json:28-59].

## Architecture Patterns

### System Architecture Diagram

```
                           ┌─────────────────────────────────────────┐
                           │     app/layouts/default.vue (SSR)       │
                           │  ┌──────────────┐  ┌─────────────────┐  │
                           │  │ ThemePicker  │  │ <ClientOnly>    │  │
                           │  │ (left-3      │  │  <TourTrigger/> │  │
                           │  │  top-2.5)    │  │ </ClientOnly>   │  │
                           │  └──────────────┘  └────────┬────────┘  │
                           │  <ClientOnly>               │ click     │
                           │   <TourOverlay />           ▼           │
                           │  </ClientOnly>      useDiscoveryTour()  │
                           └────────┬────────────(shared useState)───┘
                                    │ onMounted (client-only, !print)
                                    ▼
                        ┌───────────────────────┐
                        │ read localStorage     │
                        │ 'portfolio-discovery- │
                        │  tour' (v1 schema)    │
                        └───────┬───────┬───────┘
                   null (first) │       │ 'dismissed' | 'completed'
                                ▼       ▼
                  ┌──────────────────┐  (no toast; TourTrigger stays available)
                  │ useToast().add() │
                  │ bottom-left,     │
                  │ duration: 0,     │
                  │ type: background │
                  └──┬────────────┬──┘
             Start   │            │ Dismiss / Close (×)
                     │            ▼
                     │      persist 'dismissed'
                     ▼
        ┌────────────────────────────────────────────┐
        │ resolveMountedSteps(TOUR_STEPS, document)  │
        │ Filters steps whose selector exists & has  │
        │ visible bounding rect (>0 x >0):           │
        │  1. nav[aria-label="Primary"]              │
        │  2. [data-testid="theme-picker-trigger"]   │
        │  3. [data-testid="language-toggle"]        │
        │  4. [data-aos-id="projects"]  (home only)  │
        │  5. [data-testid="calendly-fab"]           │
        │  6. [data-testid="assistant-trigger"] (ff) │
        └──────────────────────┬─────────────────────┘
                               │ activeSteps[]
                               ▼
        ┌────────────────────────────────────────────┐
        │ Measure active target (scrollIntoView if   │
        │ off-screen, rAF + ResizeObserver + scroll) │
        │ -> computeTourCardPosition(rect, card, vp) │
        └──────────────────────┬─────────────────────┘
                               │ { spotlight, cardStyle }
                               ▼
        ┌────────────────────────────────────────────┐
        │ <Teleport to="body"> (print:hidden)        │
        │  - Backdrop + Spotlight cutout (z-[80])    │
        │  - role="dialog" UCard (z-[85]):           │
        │    Title (h2), Step x/N, UProgress,        │
        │    Description, UKbd hints,                │
        │    Skip / Back / Next / Done UButtons      │
        │  - Keydown: Esc, ArrowLeft, ArrowRight,    │
        │    Tab focus trap -> restore focus on exit │
        └────────────────────────────────────────────┘
```

### Recommended Project Structure

```
app/
├── utils/
│   └── discoveryTour.ts           # Pure step registry, storage schema, target filter, positioning math (Vitest-tested)
├── composables/
│   └── useDiscoveryTour.ts        # Shared useState tour controller (start, next, prev, close, complete, toast helpers)
├── components/
│   └── tour/
│       ├── Trigger.vue            # Subtle UTooltip + UButton replay trigger beside ThemePicker
│       └── Overlay.vue            # First-visit toast launcher + teleported spotlight/UCard dialog
├── app.vue                        # Configure <UApp :toaster="..."> for bottom-left + mobile/print safety
├── app.config.ts                  # Fix ui.toaster.defaultVariants.position = 'bottom-left'
└── layouts/
    └── default.vue                # Group ThemePicker + <ClientOnly><TourTrigger/></ClientOnly>, mount <ClientOnly><TourOverlay/></ClientOnly>

i18n/locales/
├── messages.ts                    # Register en_tour / de_tour under `tour` namespace
├── en/
│   └── tour.json                  # English tour toast, trigger, controls, and step copy
└── de/
    └── tour.json                  # German tour toast, trigger, controls, and step copy

tests/
├── unit/
│   └── discoveryTour.test.ts      # Pure unit tests + EN/DE i18n key parity
└── e2e/
    └── discovery-tour.spec.ts     # Desktop, mobile, reduced-motion, no-js, print, and assistant-flag E2E tests
```

### Verified In-Repo Target Selectors (Step Registry)

Every step targets a verified, real mounted DOM selector read directly from source files in this session:

| # | Step ID | Target Selector | Source-of-Truth Quote & Citation | Availability |
|---|---------|-----------------|----------------------------------|--------------|
| 1 | `navigation` | `nav[aria-label="Primary"]` | `<nav\n  aria-label="Primary"` [VERIFIED: app/components/layout/Navbar.vue:67-68] | All routes (top-center desktop, bottom-center mobile) |
| 2 | `theme` | `[data-testid="theme-picker-trigger"]` | `<UButton\n  data-testid="theme-picker-trigger"` [VERIFIED: app/components/settings/ThemePicker.vue:23-24] | All routes (top-left) |
| 3 | `language` | `[data-testid="language-toggle"]` | `<div\n  ref="wrapperRef"\n  data-testid="language-toggle"` [VERIFIED: app/components/settings/LanguageToggle.vue:99-101] | All routes (top-right; stays non-zero whether expanded or collapsed after 3s) |
| 4 | `projects` | `[data-aos-id="projects"]` | `<section\n  data-aos="fade-up"\n  data-aos-id="projects"` [VERIFIED: app/components/home/Projects.vue:24-26] | Home route (`/en`, `/de`) only — skipped on subpages |
| 5 | `calendly` | `[data-testid="calendly-fab"]` | `<UButton\n  data-testid="calendly-fab"` [VERIFIED: app/components/layout/CalendlyButton.vue:24-25] | All routes (bottom-right) |
| 6 | `assistant` | `[data-testid="assistant-trigger"]` | `<UButton\n  data-testid="assistant-trigger"` [VERIFIED: app/components/AssistantDrawer.vue:27-28] | Only when `flags['assistant-beta']` is `true` [VERIFIED: app/layouts/default.vue:17-19] — skipped by default |

**Step count check:** 5 steps on Home by default (`assistant-beta: false`), 6 steps on Home when `assistant-beta: true`, 4 steps on non-home routes (`/works`, `/experience`, `/cv`, `/about`, `/contact`). Matches the 4–6 step concise target in `09-CONTEXT.md`.

### Pattern 1: Pure `localStorage` Persistence & Dynamic Step Resolution (`app/utils/discoveryTour.ts`)

**What:** Keep all state serialization, version validation, step metadata, and rect/placement math in a framework-free module so Vitest (`environment: 'node'`) tests it directly without mounting Nuxt.
**When to use:** Always — mirrors `app/utils/themes.ts` (`THEME_STORAGE_KEY = 'portfolio-theme'`, `resolveStoredThemeId`) [VERIFIED: app/utils/themes.ts:24,104-117] and `app/utils/errorHandling.ts` [VERIFIED: tests/unit/errorHandling.test.ts:1-10].

### Pattern 2: Fixed Toaster Positioning & Print Suppression (`app/app.vue` + `app/app.config.ts`)

**What:** Pass `:toaster` explicitly to `<UApp>` in `app/app.vue`:
```vue
<UApp
  :toaster="{
    position: 'bottom-left',
    ui: {
      viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden',
    },
  }"
>
```
And align `app/app.config.ts` to Nuxt UI v4's `defaultVariants` shape:
```ts
toaster: {
  defaultVariants: {
    position: 'bottom-left',
  },
},
```
**Why:** Verified directly from `@nuxt/ui@4.13.3` runtime:
- `App.vue` forwards `props.toaster` to `<UToaster v-bind="toasterProps">` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/components/App.vue:17,27,40].
- `Toaster.vue` merges `props.ui?.viewport` via `ui.viewport({ class: [props.ui?.viewport, props.class] })` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/components/Toaster.vue:134], allowing Tailwind Merge to cleanly override `compoundVariants`'s `bottom-4` on mobile (`bottom-20 sm:bottom-4`) while adding `print:hidden`.
- On desktop (`>= 640px`), `bottom-4 left-4 sm:w-96` occupies `x=16..400` at bottom-left, leaving `ThemePicker`/`TourTrigger` (top-left), `Navbar` (top-center), `LanguageToggle` (top-right), and `CalendlyButton`/`AssistantDrawer`/`ScrollToTop` (bottom-right) 100% unobstructed.
- On mobile (`375x812`), `bottom-20 left-4 max-w-[calc(100%-6rem)]` occupies `x=16..279` above the bottom `Navbar` (`bottom-0`) and clear of `CalendlyButton`/`AssistantDrawer` (`right-6`, `x=315..351`).

### Pattern 3: Non-Blocking First-Visit Toast with Locale Sync (`app/components/tour/Overlay.vue`)

**What:** Call `useToast().add(...)` inside `onMounted` only when `shouldShowTourInvite(readRawTourState())` is `true` and `!window.matchMedia?.('print').matches`.
- Use a fixed `id: TOUR_INVITE_TOAST_ID` (`'discovery-tour-invite'`) so `useToast()` deduplicates automatically [VERIFIED: node_modules/@nuxt/ui/dist/runtime/composables/useToast.js:59-63].
- Set `duration: 0` and `progress: false` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/components/Toast.d.vue.ts:86-93] so the invite stays readable until the user acts and never flakes E2E assertions or runs a countdown animation under `prefers-reduced-motion`.
- Set `type: 'background'` [VERIFIED: node_modules/reka-ui/dist/Toast/ToastRootImpl.js:116,177] so Reka UI announces it politely (`aria-live="polite"`) rather than interrupting screen readers with `assertive`.
- Attach `'onUpdate:open': (open: boolean) => { if (!open && !isOpen.value) markDismissed() }` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/components/Toaster.vue:118] so dismissing via the `×` close button, swipe gesture, or Dismiss action all persist `'dismissed'`.
- Watch `locale`: if the invite toast is currently in `toast.toasts.value`, call `toast.update(TOUR_INVITE_TOAST_ID, ...)` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/composables/useToast.js:68-89] to re-translate title, description, and action buttons immediately when the visitor switches EN <-> DE.

### Pattern 4: Z-Index Layering & `box-shadow` Spotlight Cutout

Verified z-index stack across the repository:
- `-10`: `LayoutAnimatedBackground` [VERIFIED: app/components/layout/AnimatedBackground.vue:74]
- `50`: `LayoutNavbar` [VERIFIED: app/layouts/default.vue:16], `LayoutScrollToTop` [VERIFIED: app/components/layout/ScrollToTop.vue:32]
- `60`: `SettingsThemePicker` & `SettingsLanguageToggle` [VERIFIED: app/layouts/default.vue:14-15], `LayoutCalendlyButton` [VERIFIED: app/components/layout/CalendlyButton.vue:21], `AssistantDrawer` [VERIFIED: app/components/AssistantDrawer.vue:17]
- `65`: `route-mask` [VERIFIED: app/app.vue:34]
- **`80`**: Discovery Tour backdrop + spotlight (`fixed inset-0 z-[80] overflow-hidden print:hidden`)
- **`85`**: Discovery Tour `UCard` dialog (`fixed z-[85] print:hidden`)
- `90` / `95`: `ImageLightbox` (`overlay: 'z-[90]'`, `content: 'z-[95]'`) [VERIFIED: app/components/ImageLightbox.vue:38-39]
- `100`: `UToaster` viewport (`z-[100]`) [VERIFIED: .nuxt/ui/toaster.ts:19]

Using a spotlight `div` inside `fixed inset-0 z-[80] overflow-hidden` with `box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.62)` and `ring-2 ring-primary rounded-xl`:
- Never causes horizontal or vertical page overflow (`overflow-hidden` clips the `9999px` shadow cleanly to the viewport).
- Works across all 5 themes (Dracula, Catppuccin Mocha/Macchiato/Frappé dark themes, and Catppuccin Latte light theme).
- Smoothly transitions `top, left, width, height` (`transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none`) with zero JS tweening loops.

### Anti-Patterns to Avoid
- **Never render a permanently-mounted `[role="status"][aria-live="polite"]` element:** `tests/e2e/motion.spec.ts:513-514` runs `const live = page.locator('[role="status"][aria-live="polite"]'); await expect(live).toBeAttached()` in Playwright strict mode [VERIFIED: tests/e2e/motion.spec.ts:513-514]. A second matching element in the DOM while the tour is closed will fail `motion.spec.ts`. Render tour announcements only inside `v-if="isOpen"` and use `aria-live="polite"` on the step counter `<p>` without `role="status"`.
- **Never use `<h1>` inside the tour card:** `tests/e2e/catalog-seo-a11y.spec.ts:127` asserts `await expect(page.locator('h1')).toHaveCount(1)` on top-level routes [VERIFIED: tests/e2e/catalog-seo-a11y.spec.ts:127]. Use `<h2>` for the tour step heading.
- **Never mount the tour overlay or invite plugin in `app/app.vue`:** `app/error.vue` does not use `app/layouts/default.vue` [VERIFIED: app/error.vue:52-96]; placing `<TourOverlay />` inside `app/layouts/default.vue` ensures 404/fatal error pages never show a discovery tour invite toast.
- **Never treat `usePreferredReducedMotion()` as a boolean:** VueUse 14.4.0 returns `'reduce' | 'no-preference'`; always compare `prefersReducedMotion.value === 'reduce'` [VERIFIED: app/components/layout/ScrollToTop.vue:24-26].
- **Never use `variant="subtle"` (app default) on the tour `UCard`:** `variant: 'subtle'` resolves to `bg-elevated/50` (semi-transparent) [VERIFIED: .nuxt/ui/card.ts:29-31]. Explicitly pass `variant="outline"` (opaque `bg-default ring ring-default`) + `shadow-2xl` so card text maintains WCAG AA contrast over dimmed content in all 5 themes.
- **Never add per-step analytics events:** Explicitly out of scope in `09-CONTEXT.md` Deferred Ideas.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Toast notifications, queuing, stacking, swipe-to-dismiss, ARIA announcements | Custom toast portal/banner | `useToast()` + `<UToaster>` (`@nuxt/ui@4.13.3`) | Built-in Reka UI `ToastProvider`/`ToastRoot` handles keyboard, swipe, screen reader announcements, deduplication by `id`, and live `update()`. |
| Trigger hover tooltip | Custom CSS tooltip `div` | `<UTooltip :text="...">` wrapping `<UButton>` | Handles hover/focus timing, collision padding, portal layering, and `aria-describedby` via Reka UI `TooltipProvider` already in `<UApp>` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/components/App.vue:39]. |
| Step progress bar | Custom width-percentage `div` | `<UProgress :model-value="stepIndex + 1" :max="totalSteps" size="xs" color="primary" />` | Accessible `role="progressbar"` with built-in `motion-reduce:transition-none` [VERIFIED: .nuxt/ui/progress.ts:39]. |
| Keyboard shortcut badges | Custom styled `<kbd>` CSS | `<UKbd value="arrowleft" size="sm" />`, `<UKbd value="arrowright" size="sm" />`, `<UKbd value="escape" size="sm" />` | Built-in `kbdKeysMap` maps `'escape' -> 'Esc'`, `'arrowleft' -> '←'`, `'arrowright' -> '→'` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/composables/useKbd.js:16-21] and adapts to all 5 themes. |
| Reduced motion detection | Manual `matchMedia('(prefers-reduced-motion: reduce)')` listener | `usePreferredReducedMotion()` (`@vueuse/nuxt`) | Already auto-imported and reactive across live OS/Playwright `emulateMedia` changes. |

**Key insight:** `@nuxt/ui@4.13.3` already bundles Reka UI primitives for every chrome piece (`UCard`, `UButton`, `UTooltip`, `UProgress`, `UKbd`, `useToast`). The only custom code needed is ~120 lines of pure step-filtering + viewport-clamping geometry in `app/utils/discoveryTour.ts` and a clean focus-managed overlay wrapper.

## Common Pitfalls

### Pitfall 1: `app.config.ts` `ui.toaster.position` Silently Ignored in Nuxt UI v4
**What goes wrong:** Setting `ui: { toaster: { position: 'bottom-left' } }` without `defaultVariants` leaves `<UToaster>` in its default `bottom-right` position, covering `CalendlyButton` (`bottom-20 right-6` / `sm:bottom-6 right-6`) and causing `tests/e2e/calendly-button.spec.ts` to fail on mobile/desktop click interception. Similarly, `top-right` covers `LanguageToggle` and fails `document.elementFromPoint` in `tests/e2e/navigation-and-i18n.spec.ts:88-93` [VERIFIED: tests/e2e/navigation-and-i18n.spec.ts:88-93].
**Why it happens:** `useComponentProps("toaster", _props)` reads `appConfigEntry?.defaultVariants?.[prop]` [VERIFIED: node_modules/@nuxt/ui/dist/runtime/composables/useComponentProps.js:61-63], not top-level keys on `appConfig.ui.toaster`.
**How to avoid:** Pass `:toaster="{ position: 'bottom-left', ui: { viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden' } }"` directly on `<UApp>` in `app/app.vue`, AND set `toaster: { defaultVariants: { position: 'bottom-left' } }` in `app/app.config.ts`.
**Warning signs:** Toast appearing in bottom-right over Calendly FAB or top-right over LanguageToggle.

### Pitfall 2: Wrong i18n File Paths (`en.json` vs `i18n/locales/en/tour.json`)
**What goes wrong:** Creating `i18n/locales/en.json` and `i18n/locales/de.json` has zero effect at runtime because `i18n/i18n.config.ts` loads `messages` exclusively from `i18n/locales/messages.ts` [VERIFIED: i18n/i18n.config.ts:1-7; i18n/locales/messages.ts:1-38].
**Why it happens:** `09-CONTEXT.md` informally referred to `en.json`/`de.json`, while the actual codebase splits messages by domain (`navigation`, `contact`, `global`, `writing`, `cv`, `legal`).
**How to avoid:** Create `i18n/locales/en/tour.json` and `i18n/locales/de/tour.json` and import/register both under `tour` in `i18n/locales/messages.ts`.
**Warning signs:** Literal `tour.toast.title` keys rendering in the UI.

### Pitfall 3: AOS `data-aos="fade-up"` Transform Drift on `[data-aos-id="projects"]`
**What goes wrong:** When stepping onto Featured Works & Writing (`[data-aos-id="projects"]`), the section initially sits below the fold with `data-aos="fade-up"` (`translateY` offset + `600ms` duration per `nuxt.config.ts:242`) [VERIFIED: nuxt.config.ts:240-245; app/components/home/Projects.vue:24-26]. Measuring `getBoundingClientRect()` once right after `scrollIntoView()` captures the pre-scroll or mid-transform coordinates, leaving the spotlight ring misaligned by ~20–100px.
**How to avoid:** Scroll target into view (`behavior: prefersReducedMotion.value === 'reduce' ? 'auto' : 'smooth'`, `block: 'center'`), then re-measure continuously via `scroll` (passive), `resize`, `ResizeObserver` on the target element, and a short rAF/settle pass (`transitionend` on the target + delayed re-measure after `350ms` and `700ms` when motion is enabled, immediate single measurement under `prefers-reduced-motion`).
**Warning signs:** Spotlight box floats slightly below or above `[data-aos-id="projects"]` right after stepping to it.

### Pitfall 4: Detached `previousActiveElement` When Tour Launches from the Invite Toast
**What goes wrong:** When the visitor clicks **Start tour** inside the first-visit toast, `document.activeElement` is the toast's action `<button>`. Closing the toast immediately unmounts that `<button>` from the DOM. Calling `previousActiveElement.focus()` when the tour closes silently drops focus to `document.body`.
**How to avoid:** On `closeTour()`, check `if (previousActiveElement && previousActiveElement.isConnected)` before focusing it; otherwise fall back to `document.querySelector<HTMLElement>('[data-testid="tour-trigger"]')?.focus()`.
**Warning signs:** After closing a toast-launched tour with `Escape`, `document.activeElement === document.body`.

### Pitfall 5: `LanguageToggle` Auto-Collapses After 3 Seconds
**What goes wrong:** `SettingsLanguageToggle` starts as a 2-flag pill and collapses after `HIDE_DELAY = 3000` ms into `#language-trigger` (`<UButton>`) [VERIFIED: app/components/settings/LanguageToggle.vue:20-36]. If the tour targeted an inner flag `<a>` or `#language-trigger`, one of them would be unmounted depending on whether 3 seconds elapsed.
**How to avoid:** Target the stable outer wrapper `[data-testid="language-toggle"]` [VERIFIED: app/components/settings/LanguageToggle.vue:100], which is always mounted and non-zero in both expanded and collapsed states, and attach `ResizeObserver` so if the 3s collapse happens while the user is viewing Step 3, the spotlight shrinks smoothly to match the collapsed trigger!

### Pitfall 6: `TourTrigger` Overlapping Centered Desktop Navbar on `/de` at 1280px
**What goes wrong:** At `xl` (`1280px`), `SettingsThemePicker` reveals its text label (`hidden xl:inline`), making `Catppuccin Macchiato` ~185px wide [VERIFIED: app/components/settings/ThemePicker.vue:33; tests/e2e/themes.spec.ts:88-115]. Adding a wide text-labeled tour button beside it could collide with the centered `/de` navbar.
**How to avoid:** Keep `TourTrigger` an icon-only `square` `size="sm"` `UButton` (`icon="lucide:compass"`) with `<UTooltip>` (~28px wide at all breakpoints), and add a Playwright bounding-box non-overlap assertion at 768px, 1024px, and 1280px on `/en` and `/de` (mirroring `themes.spec.ts:88-115`).

### Pitfall 7: Playwright `reduced-motion` and `no-js` Projects Only Run `motion.spec.ts`
**What goes wrong:** `playwright.config.ts` scopes `reduced-motion` and `no-js` projects with `testMatch: /motion\.spec\.ts/` [VERIFIED: playwright.config.ts:34-52]. Adding a new `tests/e2e/discovery-tour.spec.ts` without updating `testMatch` means `pnpm test:e2e` would never run `discovery-tour.spec.ts` under `reduced-motion` or `no-js`!
**How to avoid:** Update `testMatch` in `playwright.config.ts` for both `reduced-motion` and `no-js` to `/(?:motion|discovery-tour)\.spec\.ts/`, and guard JS-only tests inside `discovery-tour.spec.ts` with `test.skip(testInfo.project.name === 'no-js', ...)`.

## Code Examples

Verified patterns grounded in files read this session:

### Pure Utility Types, Storage & Positioning (`app/utils/discoveryTour.ts`)
```ts
// Follows app/utils/themes.ts & app/utils/errorHandling.ts pure-module convention
export const TOUR_STORAGE_KEY = 'portfolio-discovery-tour'
export const TOUR_INVITE_TOAST_ID = 'discovery-tour-invite'
export const TOUR_VERSION = 1

export type TourPersistedStatus = 'dismissed' | 'completed'
export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TourPersistedState {
  version: number
  status: TourPersistedStatus
  updatedAt: string
}

export interface TourStepDefinition {
  id: 'navigation' | 'theme' | 'language' | 'projects' | 'calendly' | 'assistant'
  selector: string
  placement: TourPlacement
  titleKey: string
  descriptionKey: string
}

export const DISCOVERY_TOUR_STEPS: readonly TourStepDefinition[] = [
  {
    id: 'navigation',
    selector: 'nav[aria-label="Primary"]',
    placement: 'bottom',
    titleKey: 'tour.steps.navigation.title',
    descriptionKey: 'tour.steps.navigation.description',
  },
  {
    id: 'theme',
    selector: '[data-testid="theme-picker-trigger"]',
    placement: 'bottom',
    titleKey: 'tour.steps.theme.title',
    descriptionKey: 'tour.steps.theme.description',
  },
  {
    id: 'language',
    selector: '[data-testid="language-toggle"]',
    placement: 'bottom',
    titleKey: 'tour.steps.language.title',
    descriptionKey: 'tour.steps.language.description',
  },
  {
    id: 'projects',
    selector: '[data-aos-id="projects"]',
    placement: 'top',
    titleKey: 'tour.steps.projects.title',
    descriptionKey: 'tour.steps.projects.description',
  },
  {
    id: 'calendly',
    selector: '[data-testid="calendly-fab"]',
    placement: 'top',
    titleKey: 'tour.steps.calendly.title',
    descriptionKey: 'tour.steps.calendly.description',
  },
  {
    id: 'assistant',
    selector: '[data-testid="assistant-trigger"]',
    placement: 'top',
    titleKey: 'tour.steps.assistant.title',
    descriptionKey: 'tour.steps.assistant.description',
  },
] as const

export function parseTourState(raw: string | null): TourPersistedState | null {
  if (!raw)
    return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
      return null
    const record = parsed as Record<string, unknown>
    if (record.version !== TOUR_VERSION)
      return null
    if (record.status !== 'dismissed' && record.status !== 'completed')
      return null
    if (typeof record.updatedAt !== 'string')
      return null
    return {
      version: record.version,
      status: record.status,
      updatedAt: record.updatedAt,
    }
  }
  catch {
    return null
  }
}

export function shouldShowTourInvite(raw: string | null): boolean {
  return parseTourState(raw) === null
}
```

### First-Visit Toast Invocation Using Verified Nuxt UI v4 `useToast()` API
```ts
// Source: node_modules/@nuxt/ui/dist/runtime/components/Toast.d.vue.ts & Toaster.vue
function buildInviteToastPayload() {
  return {
    id: TOUR_INVITE_TOAST_ID,
    title: t('tour.toast.title'),
    description: t('tour.toast.description'),
    icon: 'lucide:compass',
    color: 'primary' as const,
    type: 'background' as const,
    duration: 0,
    progress: false,
    actions: [
      {
        label: t('tour.toast.start'),
        color: 'primary' as const,
        variant: 'solid' as const,
        icon: 'lucide:play',
        onClick: () => {
          persistTourStatus('dismissed')
          toast.remove(TOUR_INVITE_TOAST_ID)
          startTour()
        },
      },
      {
        label: t('tour.toast.dismiss'),
        color: 'neutral' as const,
        variant: 'ghost' as const,
        onClick: () => {
          persistTourStatus('dismissed')
          toast.remove(TOUR_INVITE_TOAST_ID)
        },
      },
    ],
    'onUpdate:open': (open: boolean) => {
      if (!open && !isOpen.value)
        persistTourStatus('dismissed')
    },
  }
}
```

### Subtle Replay Trigger (`app/components/tour/Trigger.vue`)
```vue
<!-- Harmonized with SettingsThemePicker (app/components/settings/ThemePicker.vue:23-31) -->
<script setup lang="ts">
const { t } = useI18n()
const { startTour, isOpen } = useDiscoveryTour()
</script>

<template>
  <UTooltip
    :text="t('tour.trigger_tooltip')"
    :content="{ side: 'bottom', sideOffset: 8 }"
  >
    <UButton
      data-testid="tour-trigger"
      type="button"
      color="neutral"
      variant="subtle"
      size="sm"
      square
      icon="lucide:compass"
      :aria-label="t('tour.trigger_label')"
      :aria-expanded="isOpen"
      class="group backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
      :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:rotate-12 motion-reduce:transition-none' }"
      @click="startTour()"
    />
  </UTooltip>
</template>
```

### Layout Integration (`app/layouts/default.vue`)
```vue
<template>
  <div class="flex min-h-screen flex-col print:min-h-0">
    <div class="fixed left-3 top-2.5 z-[60] flex items-center gap-1.5 print:hidden">
      <SettingsThemePicker />
      <ClientOnly>
        <TourTrigger />
      </ClientOnly>
    </div>
    <SettingsLanguageToggle class="fixed right-3 top-2.5 z-[60] print:hidden" />
    <LayoutNavbar class="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 sm:bottom-auto sm:top-0 print:hidden" />
    <ClientOnly>
      <AssistantDrawer v-if="flags['assistant-beta']" />
      <TourOverlay />
    </ClientOnly>
    <LayoutCalendlyButton :offset-for-assistant="Boolean(flags['assistant-beta'])" />
    <main class="portfolio-main flex-1 sm:mt-12 print:mt-0">
      <slot />
    </main>
    <LayoutFooter class="print:hidden" />
  </div>
</template>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Third-party tour overlays (Intro.js / Shepherd.js / Driver.js) with global CSS overrides | Native design-system primitives (`@nuxt/ui@4.13.3` + Reka UI) + lightweight spotlight cutout | Nuxt UI v4 (Tailwind v4 + Reka UI) | Zero extra bundle weight, automatic theming across all 5 Dracula/Catppuccin flavors, built-in accessible toast/tooltip/progress/kbd primitives. |
| Top-level `appConfig.ui.toaster.position` (Nuxt UI v2/v3 mental model) | `<UApp :toaster="{ position, ui }">` or `appConfig.ui.toaster.defaultVariants.position` | `@nuxt/ui@4.x` (`useComponentProps`) | Ensures toaster position and viewport responsive/print classes actually take effect at runtime. |
| Hardcoded tour step indices assuming every feature is mounted | Runtime DOM target resolution filtering unmounted/feature-flagged selectors | Feature-flagged apps (`@vercel/flags-core`) | Tour never stalls or highlights `(0, 0)` when `assistant-beta` is off or visitor replays from `/works`, `/cv`, or `/about`. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | At `1280px` width on `/de` with `catppuccin-macchiato` active, `SettingsThemePicker` (~185px) + `gap-1.5` (6px) + square `TourTrigger` (~28px) does not overlap the centered `/de` navbar. | Common Pitfalls (#6), Architecture Patterns | Low — mitigated immediately by adding an explicit Playwright bounding-box overlap assertion at 768px, 1024px, and 1280px on `/en` and `/de` in `tests/e2e/discovery-tour.spec.ts`. If it were ever tight on `/de`, `ThemePicker`'s label breakpoint can simply stay `xl:` or `TourTrigger` remains compact `size="sm" square`. |

## Open Questions (RESOLVED)

1. **Toast behavior on initial visit to legal/CV pages (`/en/cv`, `/en/impressum`, `/en/datenschutz`)** — **RESOLVED:** When `flags['discovery-tour']` is `true` (per D-06; default `false`), `<TourOverlay />` mounts inside `<ClientOnly>` in `app/layouts/default.vue` and triggers the first-visit invite toast on any non-error `default.vue` route (excluding `app/error.vue` 404s and suppressed under `@media print`). Dynamic target filtering (`resolveMountedSteps()`) resolves the 4–6 mounted steps on whichever route the visitor lands on, and the `bottom-left` toaster viewport (`bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden`) stays clear of `/en/cv` Print CV, `/en/contact` controls, mobile navigation, and right-hand FABs.
   - What we know: Placing `<TourOverlay />` in `app/layouts/default.vue` shows the first-visit toast on any regular page (excluding `error.vue` 404s) and hides it in `@media print`.
   - Decision locked for planning: Show on any non-error `default.vue` route on first visit when `flags['discovery-tour']` is enabled; persist `'dismissed'` on Dismiss/Close/Start so reload never re-prompts.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Nuxt build, Vitest, Playwright | ✓ | `v26.15.1` | — |
| pnpm | Workspace commands (`pnpm lint`, `test`, `generate`, `test:e2e`) | ✓ | `11.29.0` | — |
| Vitest | Unit tests (`pnpm test`) | ✓ | `5.1.2` | — |
| Playwright | E2E tests (`pnpm test:e2e`) | ✓ | `1.66.0` | — |

**Missing dependencies with no fallback:** None.
**Missing dependencies with fallback:** None.

## Validation Architecture

> `workflow.nyquist_validation` is `true` in `.planning/config.json` [VERIFIED: .planning/config.json:27].

### Test Framework
| Property | Value |
|----------|-------|
| Unit Framework | Vitest `5.1.2` (`environment: 'node'`) [VERIFIED: vitest.config.ts:1-8] |
| Unit Config file | `vitest.config.ts` |
| E2E Framework | Playwright `1.66.0` (`desktop`, `mobile`, `reduced-motion`, `no-js`) [VERIFIED: playwright.config.ts:1-60] |
| E2E Config file | `playwright.config.ts` (note: extend `reduced-motion` and `no-js` `testMatch` from `/motion\.spec\.ts/` to `/(?:motion\|discovery-tour)\.spec\.ts/`) |
| Quick run command | `pnpm test tests/unit/discoveryTour.test.ts` |
| Full unit command | `pnpm test` |
| Targeted E2E command | `pnpm generate && pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` |
| Full CI gate | `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TOUR-01 | `localStorage` schema parse/serialize, corrupt/prototype-key rejection, `shouldShowTourInvite()` | unit | `pnpm test tests/unit/discoveryTour.test.ts` | ❌ Wave 0 |
| TOUR-01 | First-visit toast appears with Start & Dismiss actions, persists dismissal/completion across reload, never re-prompts; subtle `tour-trigger` button replays tour anytime on desktop & mobile without overlapping navbar/FABs | e2e | `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` | ❌ Wave 0 |
| TOUR-02 | Pure step filtering (skips absent/zero-size selectors) and viewport-clamped popover positioning across desktop & 375px mobile | unit | `pnpm test tests/unit/discoveryTour.test.ts` | ❌ Wave 0 |
| TOUR-02 | Stepping Next/Back/Skip/Done highlights mounted controls/sections, shows 5 steps on `/en` by default, 6 steps when `assistant-beta` is enabled (`enableAssistantFlag`), and 4 steps on `/en/works` (skipping home-only Featured Works) | e2e | `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` | ❌ Wave 0 |
| TOUR-03 | EN/DE i18n key parity for all `tour.*` strings in `i18n/locales/{en,de}/tour.json` | unit | `pnpm test tests/unit/discoveryTour.test.ts` | ❌ Wave 0 |
| TOUR-03 | Bilingual `/en` and `/de` copy + live toast locale switch, keyboard (`ArrowRight`, `ArrowLeft`, `Escape`, `Tab` focus trap, focus restoration), `prefers-reduced-motion` (zero transition duration, instant scroll), `@media print` hiding (`tour-trigger`, overlay, toaster), no-JS clean render (zero overlay/trigger/errors) | e2e | `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` (all 4 projects: `desktop`, `mobile`, `reduced-motion`, `no-js`) | ❌ Wave 0 |
| TOUR-04 | Zero regressions on all existing routes & E2E suites (including `navigation-and-i18n`, `calendly-button`, `themes`, `motion`, `phase6`, `phase7`, `catalog-seo-a11y`, `error-handling`) | e2e + lint + typecheck | `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e` | ✅ Existing suites |

### Sampling Rate
- **Per task commit:** `pnpm test tests/unit/discoveryTour.test.ts && pnpm lint && pnpm typecheck`
- **Per wave merge:** `pnpm generate && pnpm exec playwright test tests/e2e/discovery-tour.spec.ts`
- **Phase gate:** Full `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e` green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/unit/discoveryTour.test.ts` — covers TOUR-01, TOUR-02, TOUR-03 pure logic & i18n parity
- [ ] `tests/e2e/discovery-tour.spec.ts` — covers TOUR-01, TOUR-02, TOUR-03, TOUR-04 across `desktop`, `mobile`, `reduced-motion`, `no-js`
- [ ] Update `playwright.config.ts` `testMatch` for `reduced-motion` and `no-js` projects to `/(?:motion|discovery-tour)\.spec\.ts/`

## Security Domain

> `security_enforcement` is `true` in `.planning/config.json` (ASVS Level 1) [VERIFIED: .planning/config.json:51-53].

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Static portfolio client-side UI feature; no credentials or auth flows. |
| V3 Session Management | no | No session tokens; `localStorage` stores only non-sensitive `{ version, status, updatedAt }` UI preference. |
| V4 Access Control | no | Public portfolio UI; feature-flag gating for `assistant-beta` remains server/payload-controlled via existing `useFeatureFlags()`. |
| V5 Input Validation | yes | Strict schema validation on `localStorage.getItem(TOUR_STORAGE_KEY)` in `parseTourState()` (validates plain object, exact `version`, allowlisted `status` enum `'dismissed' | 'completed'`, `string` timestamp); `try/catch` around all storage calls; zero `v-html` (all i18n copy rendered via Vue text interpolation `{{ }}`). |
| V6 Cryptography | no | No sensitive data, secrets, or cryptographic operations. |

### Known Threat Patterns for Vue/Nuxt Client-Side Tours

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| DOM XSS via dynamic tour copy or unsanitized HTML | Tampering | Never use `v-html` in `TourOverlay.vue` or `TourTrigger.vue`; use static `i18n/locales/{en,de}/tour.json` strings rendered via Vue text interpolation. |
| Prototype pollution / crash via tampered `localStorage` | Tampering / Denial of Service | Validate parsed JSON in `parseTourState()` against explicit allowlisted primitive checks (`status === 'dismissed' || status === 'completed'`, `version === 1`), reject arrays/null/non-objects, and never merge parsed objects with `Object.assign` or spread. |
| Storage access crash in restricted/incognito browsers | Denial of Service | Wrap every `localStorage.getItem`/`setItem` call in `try { ... } catch { ... }` (matching `app/composables/usePortfolioTheme.ts:18-24`). |

## Sources

### Primary (HIGH confidence — directly read from repository & installed `@nuxt/ui@4.13.3` runtime)
- `package.json` — verified exact dependency versions (`@nuxt/ui@^4.13.3`, `nuxt@4.7.0`, `@vueuse/core@14.4.0`, `@nuxtjs/i18n@^10.8.0`, `vitest@^5.1.2`, `@playwright/test@^1.66.0`)
- `node_modules/@nuxt/ui/dist/runtime/composables/useToast.{d.ts,js}` — verified `add`, `update`, `remove`, deduplication by `id`
- `node_modules/@nuxt/ui/dist/runtime/composables/useComponentProps.js` — verified `appConfig.ui[name].defaultVariants` lookup behavior
- `node_modules/@nuxt/ui/dist/runtime/composables/useKbd.js` — verified built-in `kbdKeysMap` keys (`escape`, `arrowleft`, `arrowright`)
- `node_modules/@nuxt/ui/dist/runtime/components/{App,Toaster,Toast}.vue` & `.nuxt/ui/{toaster,toast,card,progress,kbd}.ts` — verified slots, variants, `z-[100]`, `onUpdate:open`, `duration: 0`, `progress: false`
- `node_modules/reka-ui/dist/Toast/ToastRootImpl.js` — verified `type: 'foreground' | 'background'` and `role="alert"` + `aria-live="polite"` (non-colliding with `role="status"`)
- `app/app.vue`, `app/app.config.ts`, `app/layouts/default.vue`, `app/error.vue`, `app/assets/style/main.css` — verified layout chrome, z-index ladder, print CSS, focus ring tokens
- `app/components/{layout/Navbar,layout/CalendlyButton,layout/ScrollToTop,settings/ThemePicker,settings/LanguageToggle,AssistantDrawer,home/Projects}.vue` — verified exact mounted target selectors and responsive coordinates
- `i18n/i18n.config.ts`, `i18n/locales/messages.ts`, `i18n/locales/{en,de}/global.json` — verified domain-split i18n registration
- `playwright.config.ts`, `vitest.config.ts`, and `tests/e2e/{helpers,flag-helpers,motion,themes,calendly-button,navigation-and-i18n,journeys-and-interactions,phase6,phase7,error-handling,image-lightbox,portfolio,catalog-seo-a11y}.spec.ts` — verified all existing E2E invariants

### Secondary (MEDIUM confidence)
- None required (all framework APIs verified directly from installed `@nuxt/ui@4.13.3` and `reka-ui` runtime source).

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified directly against `package.json` and `node_modules/@nuxt/ui` runtime files.
- Architecture: HIGH — all target selectors, z-index layers, i18n namespaces, and layout coordinates verified in-repo.
- Pitfalls: HIGH — every pitfall derived directly from reading existing E2E tests and `@nuxt/ui@4.13.3` runtime code.

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (30 days — pinned dependencies, stable Nuxt UI v4 APIs)
