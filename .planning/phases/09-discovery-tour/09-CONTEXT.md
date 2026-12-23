# Phase 9: Discovery Tour — Context

**Gathered:** 2026-12-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver an interactive, bilingual (EN/DE) portfolio discovery tour built using the existing Nuxt UI v4 (`@nuxt/ui@4.13.3`) package (no third-party tour libraries). The tour helps first-time and returning visitors discover the portfolio's interactive controls and key sections without blocking initial page reading.

</domain>

<decisions>
## Implementation Decisions

### Trigger Strategy (Locked)
- **D-01 (Hybrid trigger):** On first visit, display a non-blocking, dismissible Nuxt UI toast (`useToast()`) inviting the visitor to take a quick discovery tour with **Start tour** and **Dismiss** actions. Persist seen/dismissed/completed state in `localStorage` so the toast is shown at most once.
- **D-02 (Replay button):** Provide a subtle, accessible trigger button (using Nuxt UI `UButton` + `UTooltip`) so any visitor can start or replay the tour at any time, even after dismissing or completing it.

### UI & Package Constraints (Locked)
- **D-03 (Nuxt UI v4 only — zero extra tour dependencies):** `@nuxt/ui@4.13.3` has no built-in `<UTour>` component; build the tour directly on Nuxt UI v4 primitives (`UCard`, `UButton`, `UTooltip`, `UKbd`, `UProgress`, `useToast()`) + a lightweight highlight/spotlight overlay anchored to target DOM elements. Do not add Driver.js, Shepherd.js, Intro.js, or other external tour libraries.
- **D-04 (Dynamic target awareness):** Tour steps must target real, mounted controls/sections on the portfolio (e.g., Navigation, Theme Picker, Language Switcher, Featured Works / CV, Calendly booking button, and AI Assistant Drawer) and gracefully skip any step whose target element is not mounted (such as when the `assistant-beta` feature flag is off or on non-home routes).
- **D-05 (Accessibility, i18n, motion, print, static/no-JS safety):**
  - Full EN and DE i18n strings in `i18n/locales/en.json` and `i18n/locales/de.json`.
  - Keyboard accessible (`Escape` closes, `ArrowRight`/`ArrowLeft` navigate steps, visible focus ring per Phase 8 contract, focus restored on close).
  - Respects `prefers-reduced-motion` (no animated scroll/spotlight transitions under reduce).
  - Hidden in `@media print` (`print:hidden`) and client-only so SSR/static prerender and no-JS environments render cleanly with zero hydration mismatch.
  - Existing Playwright E2E suites must not be broken by the first-visit toast or tour trigger (toast is non-blocking and dismissible, does not cover nav/CTAs, and causes no layout shift).
- **D-06 (Feature flag gating — `discovery-tour`, default `false`):**
  - Gate the entire Discovery Tour feature behind a Vercel feature flag named `'discovery-tour'` defaulting to `false` in `server/api/flags.get.ts` and `app/composables/useFeatureFlags.ts` (matching the existing `'assistant-beta'` pattern).
  - When `flags['discovery-tour']` is `false` (default), do NOT render the replay trigger button, do NOT render the tour overlay, and do NOT fire the first-visit toast invitation (keeping production visitors and existing E2E suites completely unaffected until the flag is enabled).
  - Update `tests/server/flags.test.ts` and `tests/e2e/flag-helpers.ts` (adding a helper to enable `'discovery-tour'` in both `/api/flags` and prerendered `_payload.json`), and test both flag-off (hidden) and flag-on (full tour) paths in Playwright E2E.

### Agent's Discretion
- Exact placement of the subtle tour replay button (e.g., adjacent to `ThemePicker` / `LanguageToggle` in `default.vue` or inside the navbar/footer) so it harmonizes with existing fixed controls on both desktop and 375px mobile without overlapping.
- Exact step list, copy wording, and spotlight/popover positioning math (including viewport-edge clamping and resize/scroll recalculation).
- Exact `localStorage` key naming and schema (e.g., versioned key so future tour updates can optionally re-invite or stay dismissed).

</decisions>

<specifics>
## Specific Ideas

- Showcase the portfolio's interactive differentiators rather than generic static paragraphs: Theme Picker (Dracula + Catppuccin themes), Language Switcher (EN/DE), Navigation bar (Works, Writing, Experience, CV), Calendly quick-booking FAB, and (when enabled via `assistant-beta`) the AI Portfolio Assistant.
- Keep the tour concise (4–6 steps max, ~30 seconds) so recruiters actually finish it.

</specifics>

<deferred>
## Deferred Ideas

- Multi-route guided tours that auto-navigate across `/works`, `/experience`, `/cv` mid-tour (keep v1 single-route aware, navigating back to home or filtering to mounted targets cleanly).
- Analytics event tracking per tour step.

</deferred>
