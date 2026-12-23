# Page & Layout Transitions and Error Toasts Design

## Intent & Why
Add smooth, cross-browser Nuxt page and layout transitions and give visitors clear feedback and recovery paths when errors occur — including a Nuxt UI error toast and a one-click reload option on fatal issues.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Configure Nuxt `app.pageTransition` and `app.layoutTransition` (`mode: 'out-in'`) as the single route/layout transition mechanism.
  - Respect `prefers-reduced-motion: reduce` and `@media print` (zero transition duration/transform).
  - Keep existing AOS scroll reveals and the slow-navigation route loading mask working without double-animating.
  - Surface runtime, navigation, async, and chunk-load errors via localized (EN/DE) Nuxt UI toasts.
  - Provide an explicit **Reload page** action on fatal error toasts (`duration: 0`) and on fatal/non-404 states of `app/error.vue`.
  - Fire an error toast in `AssistantChatSlideover.vue` when the AI assistant errors (alongside its inline alert).
- **Non-Goals:**
  - Adding a second layout file (only `app/layouts/default.vue` exists today; `layoutTransition` is wired and ready for future layouts).
  - Building a remote error-reporting/telemetry backend (Sentry, etc.).
  - Changing the existing 404 recovery flow or breaking the existing `Go back home` E2E contract.
- **Anti-Goals:**
  - Double-animating routes by running Vue `pageTransition` on top of `experimental.viewTransition`.
  - Spamming duplicate toasts from cascading hooks for the same underlying error, or toasting benign cancelled/duplicated navigations and normal 404 pages.
  - Swallowing errors silently or breaking `app/error.vue` if i18n/toaster context is unavailable.

## Constraints
- Nuxt 4.7, Nuxt UI v4 (`<UApp>` and `useToast()` already mounted in `app/app.vue` and `app/error.vue`, `ui.toaster.position: 'top-right'` in `app/app.config.ts`).
- Every page component must render a single root element for Vue `<Transition>` compatibility.
- Existing Playwright checks in `tests/e2e/portfolio.spec.ts` expect `Go back home` on 404 pages, and `tests/e2e/motion.spec.ts` enforces reduced-motion, print visibility, AOS no-double-animate, and no route-mask flash on fast navigations.

## Approaches Considered
1. **Option A — Nuxt `pageTransition` + `layoutTransition`, replacing `experimental.viewTransition` (Chosen):** Configure `app.pageTransition` and `app.layoutTransition` in `nuxt.config.ts`, remove `experimental.viewTransition`, style `.page-*` and `.layout-*` in `app/assets/style/main.css`, and update `route-loading.client.ts`, `aos-refresh.client.ts`, and `motion.spec.ts`. Chosen for consistent cross-browser behavior and clean, unified Vue transition control for both pages and layouts.
2. **Option B — Keep `experimental.viewTransition` + custom `::view-transition-*` CSS + `layoutTransition`:** Rejected because browsers without View Transitions get no page animation and page/layout transitions would rely on two separate mechanisms.
3. **Unified Client Error Handler + `error.vue` Reload (Chosen):** A dedicated client plugin (`app/plugins/error-handler.client.ts`) plus `app/error.vue` fatal reload button and `AssistantChatSlideover.vue` toast wiring. A narrower hook-only handler was rejected because it would miss stale-deploy chunk failures and leave `error.vue` without a reload action.

## Design
1. **Transitions (`nuxt.config.ts`, `app/assets/style/main.css`, client plugins):**
   - Set `app.pageTransition: { name: 'page', mode: 'out-in' }` and `app.layoutTransition: { name: 'layout', mode: 'out-in' }` in `nuxt.config.ts`; remove `experimental.viewTransition`.
   - Define `.page-enter-active`, `.page-leave-active`, `.page-enter-from`, `.page-leave-to` (subtle fade + slight vertical translate, ~180–200ms ease-out) and `.layout-*` (subtle fade, ~200ms ease-out) in `app/assets/style/main.css`.
   - Neutralize `.page-*` and `.layout-*` transitions under `@media (prefers-reduced-motion: reduce)` and `@media print`.
   - Remove the `page:view-transition:start` hook from `app/plugins/route-loading.client.ts` while keeping the 150ms slow-navigation mask debounce and clear hooks.
   - Keep `app/plugins/aos-refresh.client.ts` settling above-the-fold `[data-aos]` elements on `page:finish` so entering pages never double-animate.
2. **Error Handling & Fatal Reload (`app/utils/errorHandling.ts`, `app/plugins/error-handler.client.ts`, `app/error.vue`):**
   - Pure helper module (`app/utils/errorHandling.ts`) to classify errors (fatal vs non-fatal, chunk-load detection, ignorable 404/cancelled navigations), extract safe user-facing messages, and deduplicate repeated error bursts within a short window.
   - Client plugin (`app/plugins/error-handler.client.ts`) subscribing to `vue:error`, `app:error`, `app:chunkError`, `router.onError`, and `window` `unhandledrejection`.
   - Non-fatal errors trigger `useToast().add({ color: 'error', icon: 'lucide:alert-circle', ... })`.
   - Fatal errors (`app:error` non-404, `app:chunkError`, chunk-load failures in router/rejections, fatal Nuxt errors) trigger a persistent error toast (`duration: 0`) with a **Reload page** action button calling `window.location.reload()`.
   - Update `app/error.vue` to distinguish 404 vs fatal/unexpected errors and render a **Reload page** button alongside **Go back home** and **Go back** when the error is non-404/fatal.
   - Add an error toast in `app/components/AssistantChatSlideover.vue` when assistant requests fail, and guard clipboard copy errors in `app/pages/[...slug].vue`.
   - Add localized EN/DE error toast & reload strings to `i18n/locales/en/global.json` and `i18n/locales/de/global.json`.
3. **Verification:**
   - Unit tests for error classification, chunk-load detection, ignorable error filtering, and deduplication.
   - Updated `tests/e2e/motion.spec.ts` (replacing the `startViewTransition` spy check with Vue transition + reduced-motion verification) and E2E tests covering error toasts, fatal reload action, and `error.vue` reload behavior.

## Left to the Builder
- Exact transition timing/easing curve and vertical offset (keeping it subtle, e.g. `0.25rem`–`0.5rem` on the existing spacing scale, ~180–200ms).
- Exact deduplication window (e.g. ~2000ms) and toast ID strategy so multiple fatal errors update/dedupe cleanly without stacking identical reload toasts.
- Confirming every page in `app/pages/` has a single root element before enabling `pageTransition`.
