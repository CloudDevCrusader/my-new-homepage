---
phase: 08-motion-design-polish
fixed_at: 2026-12-21T01:52:41Z
review_path: /Users/cloudcrusader/projects/my-new-homepage/.planning/phases/08-motion-design-polish/08-REVIEW.md
iteration: 1
findings_in_scope: 10
fixed: 10
skipped: 0
status: all_fixed
---

# Phase 08: Code Review Fix Report

**Fixed at:** 2026-12-21T01:52:41Z
**Source review:** `/Users/cloudcrusader/projects/my-new-homepage/.planning/phases/08-motion-design-polish/08-REVIEW.md`
**Fix scope:** `critical_warning` (excludes Info `IN-01`..`IN-05` and necessity `WR-05`)
**Iteration:** 1

**Summary:**
- Findings in scope: 10
- Fixed: 10
- Skipped: 0
- Out of scope (untouched, remain in `08-REVIEW.md`): 6 (`WR-05` necessity; `IN-01`, `IN-02`, `IN-03`, `IN-04`, `IN-05` info)

## Verification Environment & Results

**Execution & verification location:** main checkout (`workflow.use_worktrees` is `false` in `.planning/config.json`).

- **Per-fix checks:** Re-read every modified section (Tier 1), ran `./node_modules/.bin/eslint <file>` and `./node_modules/.bin/tsc --noEmit -p .nuxt/tsconfig.{app,node}.json` (filtered to edited files; zero errors in any modified file) and JSON parse checks for locale files.
- **Full repository lint:** `./node_modules/.bin/eslint . --ignore-pattern tests/e2e/tmp-double.spec.ts` — passed with 0 errors (the unrelated untracked `tests/e2e/tmp-double.spec.ts` was left untouched).
- **Typecheck:** Zero errors in any modified file across `.nuxt/tsconfig.app.json`, `.nuxt/tsconfig.server.json`, and `.nuxt/tsconfig.node.json` (pre-existing errors remain only in untouched `app/app.config.ts` and `server/assistant/*`).
- **Unit tests:** `./node_modules/.bin/vitest run` — 21/21 test files, 150/150 tests passed.
- **Static build:** `nuxt generate` (Node v24.24.0) — built cleanly, prerendered 102 routes (`@nuxt/fonts` fetched only `Newsreader` and `Geist`, confirming removal of the stray `Fira Code` override).
- **Playwright E2E:** `playwright test tests/e2e/motion.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/themes.spec.ts tests/e2e/phase6.spec.ts tests/e2e/phase7.spec.ts` — 112 passed, 0 failed, 36 project-gated skipped.
- **Working-tree hygiene:** Only exact per-finding files were staged and committed; pre-existing unrelated modified files (`app/app.vue`, `app/plugins/aos-refresh.client.ts`) and unrelated untracked files were left untouched.

## Fixed Issues

### CR-01: Route-loading mask can get permanently stuck visible when a redirect returns to the current route

**Files modified:** `app/plugins/route-loading.client.ts`
**Commit:** `1b23f9d`
**Status:** fixed: requires human verification
**Applied fix:** Added a monotonic `navSeq` counter and imported `isNavigationFailure`/`NavigationFailureType` from `vue-router`. In `router.beforeEach`, same-path navigations (`to.path === from.path`) now invoke `clear()` instead of returning without cancelling an active timer, and the `showTimer` callback verifies `seq === navSeq` before setting `loading.value = true`. In `router.afterEach`, superseded-navigation detection is narrowed strictly to `NavigationFailureType.cancelled` so duplicated-route redirect failures always clear the timer and loading state. Preserved the intentional 150ms delay and `page:view-transition:start` skip behavior.

### CR-02: AI Assistant "Stop" and "Retry" controls are non-functional

**Files modified:** `app/components/AssistantDrawer.vue`
**Commit:** `6d16f18`
**Status:** fixed: requires human verification
**Applied fix:** Destructured `stop` and `regenerate` from `usePortfolioAssistant()`, added `isBusy` (`status === 'submitted' || status === 'streaming'`), wired the footer primary button to `handlePrimaryAction()` (calling `stop()` when busy and `handleSubmit()` when ready, keeping it enabled while busy and checking `input.trim()`), and wired the error alert Retry action to `handleRetry()` (clearing `showError` and invoking `regenerate()`).

### WR-01: Duplicate `@import`, conflicting `@theme` Dracula tokens, and invalid CSS ordering at end of `main.css`

**Files modified:** `app/assets/style/main.css`
**Commit:** `267e0b1`
**Status:** fixed
**Applied fix:** Removed the accidentally appended duplicate `@import "tailwindcss"`, `@import "@nuxt/ui"`, conflicting `@theme` (`Fira Code`), conflicting `oklch` Dracula `@theme static`, `--ui-radius: 0.375rem`, and duplicate `.dark` block at the bottom of `app/assets/style/main.css`, while preserving the intentional `.aos-no-transition` working-tree edit.

### WR-02: Non-interactive `ProfilePicture` renders as a focusable `<button>` with no action or `type`

**Files modified:** `app/components/home/ProfilePicture.vue`, `app/components/SpotlightButton.vue`
**Commit:** `9b8f341`
**Status:** fixed
**Applied fix:** Passed `as="div"` to `<SpotlightButton>` in `ProfilePicture.vue` so the decorative avatar is no longer a dead tab stop, and bound `:type="as === 'button' ? 'button' : undefined"` in `SpotlightButton.vue` so native button usages do not default to `type="submit"`.

### WR-03: `ScrollToTop` leaks its `window` scroll listener and misses initial restored scroll position

**Files modified:** `app/components/layout/ScrollToTop.vue`
**Commit:** `9e953bb`
**Status:** fixed
**Applied fix:** Extracted a named `onScroll` handler, called `onScroll()` immediately in `onMounted` to sync restored/hash scroll positions, registered the `window` `scroll` listener with `{ passive: true }`, and removed it in `onUnmounted`.

### WR-04: `LanguageToggle` stays stuck open on focusout/outside click, animates `max-width` without reduced-motion guard, and vanishes without JS

**Files modified:** `app/components/settings/LanguageToggle.vue`
**Commit:** `93f4b29`
**Status:** fixed
**Applied fix:** Closed `open.value = false` in `handleFocusOut` when focus leaves `wrapperRef` and added `onClickOutside(wrapperRef, ...)` to close the menu on outside clicks; replaced the `max-width` layout transition with compositor-only `origin-right transition-[transform,scale,opacity] duration-300 ease-out motion-reduce:transition-none` (`scale-x-95` -> `scale-x-100`) and added `motion-reduce:transition-none` to the chevron icon; removed `<ClientOnly>` from the initial `v-if="showSelector"` link bar so SSR and no-JS visitors receive working locale `<NuxtLink>` anchors.

### WR-06: `route-loading.client.ts` cancels the loading timer in `router.afterEach` before async `<Suspense>` page data resolves

**Files modified:** `app/plugins/route-loading.client.ts`
**Commit:** `047d1e1`
**Status:** fixed: requires human verification
**Applied fix:** Removed the unconditional `cancelTimer()` call in `router.afterEach` so the 150ms `showTimer` stays active across slow `<Suspense>`/`useAsyncData` waits and is cancelled only on failures/same-path navigations in `afterEach` or on `page:finish`, `page:loading:end`, `page:view-transition:start`, and error hooks.

### WR-07: `AssistantDrawer` blurs live streaming response text and shows no indicator during `'submitted'`

**Files modified:** `app/components/AssistantDrawer.vue`
**Commit:** `ccf4296`
**Status:** fixed
**Applied fix:** Gated the decorative `[data-streaming-mask]` overlay on `status === 'submitted'` (waiting for the first token), added a non-obscuring inline `[data-streaming-indicator]` below the message list while `status === 'streaming'`, and kept the separate polite `role="status" aria-live="polite"` live region active for `isBusy`.

### WR-08: `motion.spec.ts` route-mask flash check is vacuous under `reduced-motion` and timing-sensitive on slow runners

**Files modified:** `tests/e2e/motion.spec.ts`
**Commit:** `49bfcd3`
**Status:** fixed
**Applied fix:** Replaced the `transitionstart` listener with a `MutationObserver` counting `opacity-100` class toggles on `[data-route-mask]` (verified non-vacuous via `slowStats.maskShowCount >= 1` under both `desktop` and `reduced-motion`), gated the `vtReadyCount === 0` assertion to `testInfo.project.name === 'desktop'`, and warmed/prefetched `/en/works` via link hover + `networkidle` before measuring the fast navigation.

### WR-09: `ScrollToTop` hidden button stays in the accessibility tree and uses a redundant role word in `aria-label`

**Files modified:** `app/components/layout/ScrollToTop.vue`, `i18n/locales/en/global.json`, `i18n/locales/de/global.json`, `tests/e2e/motion.spec.ts`, `tests/e2e/navigation-and-i18n.spec.ts`
**Commit:** `7cc41e2`
**Status:** fixed
**Applied fix:** Added `:aria-hidden="!isScrolling ? 'true' : undefined"` on `<UButton>` in `ScrollToTop.vue`, updated `global.scroll_to_top` to `"Scroll to top"` (`en`) and `"Nach oben scrollen"` (`de`), and updated the E2E locators and assertions in `tests/e2e/motion.spec.ts` and `tests/e2e/navigation-and-i18n.spec.ts` to use `getByTestId('scroll-to-top')` and verify `aria-hidden` toggling.

---

_Fixed: 2026-12-21T01:52:41Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
