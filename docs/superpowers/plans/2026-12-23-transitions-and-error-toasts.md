# Page & Layout Transitions and Error Toasts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `experimental.viewTransition` with Nuxt `pageTransition` and `layoutTransition` (`mode: 'out-in'`), and add app-wide client error handling using Nuxt UI toasts with a one-click page reload action on fatal issues.

**Architecture:** Nuxt `app.pageTransition` and `app.layoutTransition` become the single route/layout transition mechanism styled in `app/assets/style/main.css`, with `route-loading.client.ts` and `aos-refresh.client.ts` adjusted to avoid double-animating. A pure utility (`app/utils/errorHandling.ts`) classifies and deduplicates client errors for a global client plugin (`app/plugins/error-handler.client.ts`), while `app/error.vue`, `AssistantChatSlideover.vue`, and `[...slug].vue` expose matching fatal reload and recoverable toast paths.

**Tech Stack:** Nuxt 4.7, Vue 3, Nuxt UI v4 (`useToast`, `<UApp>`, `<UError>`, `<UButton>`), `@nuxtjs/i18n`, Tailwind CSS v4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-23-transitions-and-error-toasts-design.md`

## Global Constraints

- Nuxt 4.7 + Nuxt UI v4 (`<UApp>` already mounted in `app/app.vue` and `app/error.vue`, `ui.toaster.position: 'top-right'` in `app/app.config.ts`).
- `experimental.viewTransition` MUST be removed from `nuxt.config.ts` so Vue transitions never double-animate alongside View Transitions.
- Every page in `app/pages/` MUST render a single unconditional root element for Vue `<Transition>` compatibility.
- Transitions MUST be neutralized (`transition: none !important; transform: none !important; opacity: 1 !important;`) under `@media (prefers-reduced-motion: reduce)` and `@media print`.
- `app/error.vue` MUST preserve the `Go back home` link text and 404 recovery flow asserted by `tests/e2e/portfolio.spec.ts`.
- All new user-facing error toast/reload strings MUST exist in both `i18n/locales/en/global.json` and `i18n/locales/de/global.json` (with safe English fallbacks if i18n is unavailable).
- Do NOT touch unrelated dirty working-tree files (`app/components/layout/Navbar.vue`, `server/api/flags.get.ts`, `tests/server/flags.test.ts`); stage only files owned by each task.

## Review Focus

- **Multi-root or conditional-root page breaking Vue `<Transition>`:** A page with multiple root nodes or a root `v-if` comment fallback breaks `pageTransition` (`mode: 'out-in'`). Pinned by a static template-root unit test in Task 1 (and fixed on `app/pages/[...slug].vue`).
- **Stale-deploy chunk load error arriving via `router.onError` or `unhandledrejection` instead of `app:chunkError`:** Errors like `Failed to fetch dynamically imported module` or `ChunkLoadError` must still classify as `fatal` and show the persistent **Reload page** toast. Pinned by unit tests in Task 2 and E2E test in Task 3.
- **Cascading hooks or handler recursion causing toast storms:** Multiple hooks firing for one error within 2000ms must deduplicate cleanly, and errors inside the toast/i18n reporter must never recurse. Pinned by unit tests in Task 2 and E2E test in Task 3.
- **404 navigations or cancelled/duplicated SPA navigations falsely firing error toasts:** Expected 404 errors (rendered by `app/error.vue`) and Vue Router cancelled/duplicated navigation failures must classify as `ignore` and emit zero toasts. Pinned by unit tests in Task 2 and E2E tests in Task 3.
- **Reduced motion, print media, and fast-nav route mask flash:** `.page-*` and `.layout-*` rules must collapse under `prefers-reduced-motion: reduce` and `@media print`, and fast navigations must still never flash `[data-route-mask]`. Pinned by unit tests and updated Playwright assertions in Task 1.

---

### Task 1: Page & Layout Transitions (Nuxt Config, CSS, Route Mask & AOS)

**Files:**
- Modify: `nuxt.config.ts:31-35,78-81`
- Modify: `app/assets/style/main.css:1-25,640-660`
- Modify: `app/plugins/route-loading.client.ts:1-56`
- Modify: `app/plugins/aos-refresh.client.ts:14-20`
- Modify: `app/pages/[...slug].vue:35-46`
- Modify: `tests/e2e/motion.spec.ts:440-530`
- Create: `tests/unit/transitions.test.ts`

**Interfaces:**
- Consumes: `nuxt.config.ts`, `app/assets/style/main.css`, `app/plugins/route-loading.client.ts`, `app/plugins/aos-refresh.client.ts`, `app/pages/**/*.vue`
- Produces: Nuxt `app.pageTransition` (`{ name: 'page', mode: 'out-in' }`) and `app.layoutTransition` (`{ name: 'layout', mode: 'out-in' }`), `.page-*` / `.layout-*` transition CSS with reduced-motion & print overrides, unconditional single-root page templates.

- [ ] **Step 1: Write failing unit tests in `tests/unit/transitions.test.ts`**

Create `tests/unit/transitions.test.ts` verifying:
- `nuxt.config.ts` configures `pageTransition: { name: 'page', mode: 'out-in' }` and `layoutTransition: { name: 'layout', mode: 'out-in' }`, and does NOT contain `viewTransition: true`.
- `app/assets/style/main.css` defines `.page-enter-active`, `.page-leave-active`, `.page-enter-from`, `.page-leave-to`, `.layout-enter-active`, `.layout-leave-active`, `.layout-enter-from`, `.layout-leave-to`, and neutralizes `.page-enter-active` / `.layout-enter-active` inside both `@media (prefers-reduced-motion: reduce)` and `@media print`.
- `app/plugins/route-loading.client.ts` no longer references `page:view-transition:start`.
- Every `.vue` file in `app/pages/` has a `<template>` whose top-level content is a single unconditional HTML element (no root `v-if` or multiple sibling elements).

- [ ] **Step 2: Run unit test to verify it fails**

Run: `pnpm vitest run tests/unit/transitions.test.ts`
Expected: FAIL (missing `pageTransition`/`layoutTransition`, `viewTransition: true` still present, missing `.page-*`/`.layout-*` CSS, root `v-if="page"` in `app/pages/[...slug].vue`).

- [ ] **Step 3: Configure transitions in `nuxt.config.ts` and CSS in `app/assets/style/main.css`**

- In `nuxt.config.ts`:
  - Under `app:`, add:
    - `pageTransition: { name: 'page', mode: 'out-in' }`
    - `layoutTransition: { name: 'layout', mode: 'out-in' }`
  - Remove the `experimental: { viewTransition: true }` block.
- In `app/assets/style/main.css`:
  - Replace the `::view-transition-*` reduced-motion block and comment with Vue page and layout transition rules:
    - `.page-enter-active, .page-leave-active { transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }`
    - `.page-enter-from { opacity: 0; transform: translateY(0.25rem); }`
    - `.page-leave-to { opacity: 0; transform: translateY(-0.25rem); }`
    - `.layout-enter-active, .layout-leave-active { transition: opacity 200ms ease-out; }`
    - `.layout-enter-from, .layout-leave-to { opacity: 0; }`
  - Under `@media (prefers-reduced-motion: reduce)` and `@media print`, neutralize `.page-enter-active, .page-leave-active, .layout-enter-active, .layout-leave-active` (`transition: none !important;`) and `.page-enter-from, .page-leave-to, .layout-enter-from, .layout-leave-to` (`opacity: 1 !important; transform: none !important;`).

- [ ] **Step 4: Coordinate `route-loading.client.ts`, `aos-refresh.client.ts`, and `app/pages/[...slug].vue`**

- In `app/plugins/route-loading.client.ts`: remove the `page:view-transition:start` hook and update the header comment to document the 150ms slow-navigation mask debounce alongside Vue `pageTransition`.
- In `app/plugins/aos-refresh.client.ts`: update the comment to reference Vue page transitions instead of View Transitions (keep `enforce: 'pre'` and above-the-fold settling on `page:finish`).
- In `app/pages/[...slug].vue`: change `<div v-if="page">` to `<div>` with `<template v-if="page">` wrapping `<FolioMeta>` and `<ContentRenderer>` so the page always has an unconditional single root element.

- [ ] **Step 5: Update `tests/e2e/motion.spec.ts` for Vue page transitions**

- In `tests/e2e/motion.spec.ts`, update the slow/fast navigation test (`route mask is visible while a navigation is in flight and hidden after it resolves`):
  - Remove the `document.startViewTransition` spy (`__vtReadyCount`) assertion.
  - Keep asserting that slow navigation toggles `[data-route-mask]` visible and clears it after resolve, and that fast prefetched navigation (`/en/works`) never flashes `[data-route-mask]` (`fastMaskShows === 0`).
  - Add a reduced-motion assertion verifying `.page-enter-active` / `.layout-enter-active` compute `transition-duration: 0s` under the `reduced-motion` project.

- [ ] **Step 6: Run unit tests, lint, and typecheck**

Run: `pnpm vitest run tests/unit/transitions.test.ts && pnpm lint && pnpm typecheck`
Expected: PASS (0 lint errors, 0 type errors, all transition unit tests pass).

- [ ] **Step 7: Commit Task 1**

```bash
git add nuxt.config.ts app/assets/style/main.css app/plugins/route-loading.client.ts app/plugins/aos-refresh.client.ts app/pages/\[...slug\].vue tests/e2e/motion.spec.ts tests/unit/transitions.test.ts
git commit -m "feat: replace view transitions with Nuxt page and layout transitions" -- nuxt.config.ts app/assets/style/main.css app/plugins/route-loading.client.ts app/plugins/aos-refresh.client.ts app/pages/\[...slug\].vue tests/e2e/motion.spec.ts tests/unit/transitions.test.ts
```

---

### Task 2: Error Classification, Deduplication Helper & Localized Error Strings

**Files:**
- Create: `app/utils/errorHandling.ts`
- Modify: `i18n/locales/en/global.json`
- Modify: `i18n/locales/de/global.json`
- Create: `tests/unit/errorHandling.test.ts`

**Interfaces:**
- Consumes: none (pure TypeScript utility, no Nuxt runtime globals)
- Produces:
  - `export type ErrorSource = 'vue' | 'app' | 'chunk' | 'router' | 'rejection'`
  - `export interface ClassifiedError { kind: 'ignore' | 'recoverable' | 'fatal'; isChunkError: boolean; key: string; message: string }`
  - `export function isChunkLoadError(err: unknown): boolean`
  - `export function isIgnorableRouterError(err: unknown): boolean`
  - `export function classifyClientError(err: unknown, source: ErrorSource): ClassifiedError`
  - `export function createErrorDeduplicator(windowMs?: number): { shouldReport(key: string, now?: number): boolean; reset(): void }`
  - `global.errors` keys in `i18n/locales/en/global.json` and `i18n/locales/de/global.json`: `title`, `fatal_title`, `chunk_title`, `default_message`, `fatal_message`, `chunk_message`, `reload`, `copy_failed`, `page_not_found`, `unexpected_title`, `unexpected_message`.

- [ ] **Step 1: Write failing unit tests in `tests/unit/errorHandling.test.ts`**

Create `tests/unit/errorHandling.test.ts` testing:
- `isChunkLoadError`: matches `ChunkLoadError`, `Failed to fetch dynamically imported module`, `Importing a module script failed`, `error loading dynamically imported module`, `Loading chunk 42 failed`; returns `false` for ordinary `Error('boom')` or `null`.
- `isIgnorableRouterError`: returns `true` for Vue Router navigation failure objects with `type` bitmask containing cancelled (`8`) or duplicated (`16`) (`isNavigationFailure` shape `{ type: 8, to, from }`, `{ type: 16, to, from }`), returns `false` for aborted (`4`) or generic `Error`.
- `classifyClientError`:
  - `source: 'chunk'` -> `{ kind: 'fatal', isChunkError: true, ... }`.
  - Chunk error arriving via `'router'` or `'rejection'` or `'vue'` -> `{ kind: 'fatal', isChunkError: true, ... }`.
  - `source: 'app'` with `{ statusCode: 404 }` -> `{ kind: 'ignore' }`.
  - `source: 'app'` with `{ statusCode: 500, message: 'Server exploded' }` -> `{ kind: 'fatal', isChunkError: false, message: 'Server exploded' }`.
  - Any source with `{ fatal: true }` -> `{ kind: 'fatal' }`.
  - `source: 'router'` with cancelled/duplicated navigation failure -> `{ kind: 'ignore' }`.
  - `source: 'vue'` or `'rejection'` with ordinary `Error('Widget failed')` -> `{ kind: 'recoverable', isChunkError: false, message: 'Widget failed' }`.
  - Non-Error values (string, plain object, `null`/`undefined`) never throw and return sanitized non-empty `key` and string `message` (empty string when no safe message exists so callers fall back to localized copy).
- `createErrorDeduplicator(2000)`:
  - First `shouldReport('k1', 1000)` -> `true`; repeat `shouldReport('k1', 2500)` -> `false`; after window `shouldReport('k1', 3001)` -> `true`; distinct key `shouldReport('k2', 1500)` -> `true`; `reset()` clears history.
- i18n parity test: asserts both `i18n/locales/en/global.json` and `i18n/locales/de/global.json` contain identical non-empty keys under `errors` (`title`, `fatal_title`, `chunk_title`, `default_message`, `fatal_message`, `chunk_message`, `reload`, `copy_failed`, `page_not_found`, `unexpected_title`, `unexpected_message`).

- [ ] **Step 2: Run unit test to verify it fails**

Run: `pnpm vitest run tests/unit/errorHandling.test.ts`
Expected: FAIL (cannot resolve `../../app/utils/errorHandling` and missing `errors` in locale JSON).

- [ ] **Step 3: Implement `app/utils/errorHandling.ts` and add EN/DE `global.errors` keys**

- Implement `isChunkLoadError`, `isIgnorableRouterError`, `classifyClientError`, and `createErrorDeduplicator` in `app/utils/errorHandling.ts` matching the exact signatures above.
  - Truncate extracted error messages to 180 characters and strip multiline stack traces (first line only) so toasts stay readable.
  - Treat `statusCode === 404` as `ignore` on `app` and `router` sources so normal 404s handled by `app/error.vue` never toast.
  - Treat `statusCode >= 500`, `fatal === true`, `source === 'app'`, `source === 'chunk'`, or `isChunkLoadError(err)` as `fatal`.
- Add `errors` object to `i18n/locales/en/global.json` and `i18n/locales/de/global.json` with exact matching keys:
  - EN: `title: "Something went wrong"`, `fatal_title: "A critical error occurred"`, `chunk_title: "App update available"`, `default_message: "An unexpected error occurred. Please try again."`, `fatal_message: "The page encountered a fatal issue and may not work properly until reloaded."`, `chunk_message: "A required resource failed to load. Reload the page to get the latest version."`, `reload: "Reload page"`, `copy_failed: "Could not copy email to clipboard"`, `page_not_found: "Sorry, we couldn’t find the page you’re looking for."`, `unexpected_title: "Something went wrong"`, `unexpected_message: "An unexpected error prevented this page from rendering properly."`
  - DE: matching natural German translations for all 11 keys.

- [ ] **Step 4: Run unit tests, lint, and typecheck**

Run: `pnpm vitest run tests/unit/errorHandling.test.ts && pnpm lint && pnpm typecheck`
Expected: PASS.

- [ ] **Step 5: Commit Task 2**

```bash
git add app/utils/errorHandling.ts i18n/locales/en/global.json i18n/locales/de/global.json tests/unit/errorHandling.test.ts
git commit -m "feat: add client error classification, deduplication, and i18n error copy" -- app/utils/errorHandling.ts i18n/locales/en/global.json i18n/locales/de/global.json tests/unit/errorHandling.test.ts
```

---

### Task 3: Global Client Error Plugin, `app/error.vue` Fatal Reload & Component Error Toasts

**Files:**
- Create: `app/plugins/error-handler.client.ts`
- Modify: `app/error.vue`
- Modify: `app/components/AssistantChatSlideover.vue:1-60`
- Modify: `app/pages/[...slug].vue:20-35`
- Create: `tests/e2e/error-handling.spec.ts`

**Interfaces:**
- Consumes: `classifyClientError`, `createErrorDeduplicator`, `ErrorSource` from `~/utils/errorHandling`; `global.errors.*` i18n keys; Nuxt UI `useToast()`
- Produces:
  - Global client error reporter in `app/plugins/error-handler.client.ts` with persistent fatal toast (`id: 'fatal-app-error'`, `duration: 0`, `actions` reload button) and auto-dismissing recoverable error toasts
  - Fatal/non-404 **Reload page** button and distinct fatal messaging in `app/error.vue` (preserving `Go back home` & `Go back`)
  - Assistant failure toast in `app/components/AssistantChatSlideover.vue`
  - Guarded clipboard error toast in `app/pages/[...slug].vue`

- [ ] **Step 1: Implement `app/plugins/error-handler.client.ts`**

Create `app/plugins/error-handler.client.ts`:
- Uses `useToast()` and `createErrorDeduplicator(2000)` plus a re-entrancy guard (`let reporting = false`) so an error inside toast/i18n resolution can never cause infinite recursion.
- Resolves localized copy via `$i18n` (`nuxtApp.$i18n`) with safe English fallbacks matching `global.errors.*`.
- Defines `reportError(err: unknown, source: ErrorSource)`:
  - Classifies via `classifyClientError(err, source)`; returns early if `kind === 'ignore'` or `!dedupe.shouldReport(classified.key)`.
  - For `kind === 'fatal'`: calls `toast.add({ id: 'fatal-app-error', title: ..., description: ..., color: 'error', icon: 'lucide:octagon-alert', duration: 0, actions: [{ label: reloadLabel, icon: 'lucide:rotate-cw', color: 'error', variant: 'soft', onClick: () => window.location.reload() }] })` (selecting `chunk_title`/`chunk_message` when `classified.isChunkError`, else `fatal_title` and `classified.message || fatal_message`).
  - For `kind === 'recoverable'`: calls `toast.add({ title: ..., description: classified.message || default_message, color: 'error', icon: 'lucide:alert-circle' })`.
- Wires:
  - `nuxtApp.hook('vue:error', err => reportError(err, 'vue'))`
  - `nuxtApp.hook('app:error', err => reportError(err, 'app'))`
  - `nuxtApp.hook('app:chunkError', ({ error }) => reportError(error, 'chunk'))`
  - `router.onError(err => reportError(err, 'router'))`
  - `window.addEventListener('unhandledrejection', event => reportError(event.reason, 'rejection'))` (cleaned up if needed; registered once per client app).

- [ ] **Step 2: Update `app/error.vue` to offer a Reload page option on fatal/non-404 errors**

Modify `app/error.vue`:
- Type the `error` prop (`NuxtError` / `{ statusCode?: number, statusMessage?: string, message?: string, fatal?: boolean }`).
- Compute `isNotFound = computed(() => props.error?.statusCode === 404)` and `isGerman = computed(() => route.path === '/de' || route.path.startsWith('/de/'))`.
- For non-404 / fatal errors:
  - Render a prominent **Reload page** `UButton` (`icon="lucide:rotate-cw"`, `color="primary"`, `variant="solid"`, `@click="reloadPage"` calling `window.location.reload()`), alongside **Go back home** (`variant="outline"` on fatal, `color="primary" variant="solid"` on 404) and **Go back**.
  - Show localized fatal error messaging when `!isNotFound` while keeping the 404 messaging and the exact `Go back home` label on 404 (so `tests/e2e/portfolio.spec.ts` remains green).

- [ ] **Step 3: Wire error toasts in `app/components/AssistantChatSlideover.vue` and `app/pages/[...slug].vue`**

- In `app/components/AssistantChatSlideover.vue`:
  - Call `const toast = useToast()`.
  - Inside `watch(error, ...)`, when `error.value` is set, also call `toast.add({ title: t('errorTitle'), description: errorMessage.value !== t('errorTitle') ? errorMessage.value : undefined, color: 'error', icon: 'lucide:alert-circle' })`.
- In `app/pages/[...slug].vue`:
  - Wrap `await copy(profile.email!)` inside `defineShortcuts` `meta_o.handler` in `try / catch`; on failure call `toast.add({ title: t('global.errors.copy_failed'), color: 'error', icon: 'lucide:alert-circle' })`.

- [ ] **Step 4: Write Playwright E2E tests in `tests/e2e/error-handling.spec.ts`**

Create `tests/e2e/error-handling.spec.ts` (desktop project) verifying:
1. Dispatching a recoverable unhandled promise rejection (`Promise.reject(new Error('Network hiccup'))`) renders a Nuxt UI error toast containing `'Network hiccup'` without a Reload page button.
2. Dispatching a chunk-load unhandled rejection (`Promise.reject(new Error('Failed to fetch dynamically imported module: /_nuxt/chunk.js'))`) renders a persistent fatal Nuxt UI error toast containing a **Reload page** button (`button`, name `/Reload page/i`), and deduplicates a rapid duplicate rejection into a single toast.
3. Visiting `/de` and triggering a fatal chunk error renders the localized German **Seite neu laden** action button.
4. Navigating to `/en/this-page-does-not-exist` (404) renders `error.vue` cleanly with `Go back home` and does NOT fire a spurious fatal reload toast.
5. Navigating between `/en` and `/en/works` completes smoothly via Vue page transitions without runtime errors.

- [ ] **Step 5: Build static output and run full verification suite**

Run:
```bash
pnpm lint
pnpm typecheck:all
pnpm test
pnpm infra:test
pnpm generate
pnpm test:e2e -- tests/e2e/motion.spec.ts tests/e2e/error-handling.spec.ts tests/e2e/portfolio.spec.ts
```
Expected: All commands exit `0`; all Vitest tests pass; Playwright `desktop`, `mobile`, `reduced-motion`, and `no-js` checks in `motion.spec.ts`, plus `error-handling.spec.ts` and `portfolio.spec.ts`, pass with 0 failures.

- [ ] **Step 6: Commit Task 3**

```bash
git add app/plugins/error-handler.client.ts app/error.vue app/components/AssistantChatSlideover.vue app/pages/\[...slug\].vue tests/e2e/error-handling.spec.ts
git commit -m "feat: add global Nuxt UI error toasts and fatal page reload recovery" -- app/plugins/error-handler.client.ts app/error.vue app/components/AssistantChatSlideover.vue app/pages/\[...slug\].vue tests/e2e/error-handling.spec.ts
```
