---
phase: 08-motion-design-polish
reviewed: 2026-12-20T20:38:05Z
depth: standard
files_reviewed: 23
files_reviewed_list:
  - app/app.vue
  - app/assets/style/main.css
  - app/components/AssistantDrawer.vue
  - app/components/SpotlightButton.vue
  - app/components/about/Certifications.vue
  - app/components/experience/Timeline.vue
  - app/components/home/CTA.vue
  - app/components/home/ExperienceTeaser.vue
  - app/components/home/ProfilePicture.vue
  - app/components/home/Projects.vue
  - app/components/home/Skills.vue
  - app/components/home/Social.vue
  - app/components/layout/Navbar.vue
  - app/components/layout/ScrollToTop.vue
  - app/components/project/Detail.vue
  - app/components/project/ImportedList.vue
  - app/components/settings/Availability.vue
  - app/components/settings/LanguageToggle.vue
  - app/plugins/route-loading.client.ts
  - i18n/locales/de/global.json
  - i18n/locales/en/global.json
  - playwright.config.ts
  - tests/e2e/motion.spec.ts
findings:
  critical: 2
  warning: 9
  info: 5
  total: 16
  necessity: 1
status: issues_found
---

# Phase 8: Code Review Report

**Reviewed:** 2026-12-20T20:38:05Z
**Depth:** standard
**Files Reviewed:** 23
**Status:** issues_found

## Summary

Reviewed all 23 Phase 8 source files on disk at `standard` depth for bugs, security issues, accessibility/motion regressions, code quality defects, and necessity. Four reviewed files (`app/app.vue`, `app/assets/style/main.css`, `app/plugins/route-loading.client.ts`, `tests/e2e/motion.spec.ts`) contain uncommitted working-tree edits; every finding below explicitly states whether it applies to **committed code** or an **uncommitted working-tree edit**.

Two **Critical (BLOCKER)** defects were found:
1. In the uncommitted edit to `app/plugins/route-loading.client.ts`, a navigation that redirects back to the current route (such as navigating from `/en` to `/` where `@nuxtjs/i18n` redirects to `/en`) leaks the 150ms timer and permanently strands `[data-route-mask]` visible on screen.
2. In committed `app/components/AssistantDrawer.vue`, both the **Stop** button (disabled whenever `status === 'streaming'` and wired to `handleSubmit` instead of `stop()`) and the **Retry** button (wired to `handleSubmit` with an already-cleared `input` while `status === 'error'`) are completely non-functional.

Additional **Warning** defects include an accidentally appended duplicate Tailwind/Nuxt UI `@import` + conflicting `@theme` block at the bottom of `app/assets/style/main.css`, a non-interactive `<button>` wrapping the profile avatar in `ProfilePicture.vue`, an uncleaned `window` scroll listener in `ScrollToTop.vue`, focus-out / reduced-motion / layout-animation / no-JS regressions in `LanguageToggle.vue`, premature timer cancellation during slow `<Suspense>` loads in `route-loading.client.ts`, a streaming overlay in `AssistantDrawer.vue` that blurs live response text, and a vacuous reduced-motion assertion in the uncommitted `tests/e2e/motion.spec.ts` changes.

No security vulnerabilities (XSS, injection, open redirect, or unsafe link schemes) were found in the reviewed files.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: Route-loading mask can get permanently stuck visible when a redirect returns to the current route

**Classification:** BLOCKER
**Source state:** uncommitted working-tree edit
**File:** `app/plugins/route-loading.client.ts:52-73`
**Issue:** When a navigation starts to a different path and middleware redirects back to `from.path` (which occurs in this app because `nuxt.config.ts:132-138` configures `@nuxtjs/i18n` with `strategy: 'prefix'` and `redirectOn: 'root'`, redirecting `/` to `/en`), the state machine leaks `showTimer` and leaves `route-loading` stuck `true`:
1. User is on `/en` and navigates to `/`. `beforeEach(to='/', from='/en')` sets `pendingFullPath = '/'` and schedules the 150ms `showTimer`.
2. Middleware redirects `/` to `/en`.
3. `beforeEach(to='/en', from='/en')` hits `if (!interactive || to.path === from.path) return` (line 53) without cancelling `showTimer` or updating `pendingFullPath`.
4. Vue Router invokes `afterEach(to='/en', from='/en', failure=duplicated)`. Line 66 checks `if (failure && pendingFullPath !== null && pendingFullPath !== to.fullPath) return` — since `pendingFullPath` is `'/'` and `to.fullPath` is `'/en'`, it returns early without cancelling `showTimer` or clearing `loading.value`.
5. 150ms later, `showTimer` fires and sets `loading.value = true`. Because the navigation ended as a duplicated failure, `page:finish` and `page:loading:end` never fire, leaving `[data-route-mask]` permanently visible at `opacity: 1` (and announcing `"Loading page"` in the live region) until another route change occurs.

**Fix:**
```ts
import { isNavigationFailure, NavigationFailureType } from 'vue-router'

// Inside defineNuxtPlugin:
let navSeq = 0

router.beforeEach((to, from) => {
  if (!interactive)
    return
  if (to.path === from.path) {
    clear()
    return
  }
  const seq = ++navSeq
  pendingFullPath = to.fullPath
  cancelTimer()
  if (!loading.value) {
    showTimer = setTimeout(() => {
      showTimer = null
      if (seq === navSeq)
        loading.value = true
    }, SHOW_DELAY_MS)
  }
})

router.afterEach((to, from, failure) => {
  const isSuperseded = failure
    && isNavigationFailure(failure, NavigationFailureType.cancelled)
    && pendingFullPath !== null
    && pendingFullPath !== to.fullPath
  if (isSuperseded)
    return
  if (failure || to.path === from.path)
    clear()
})
```

### CR-02: AI Assistant "Stop" and "Retry" controls are non-functional

**Classification:** BLOCKER
**Source state:** committed code
**File:** `app/components/AssistantDrawer.vue:7, 154-161, 240-245`
**Issue:** `AssistantDrawer.vue` destructures `{ enabled: assistantEnabled, input, submitQuestion, messages, status, error }` from `usePortfolioAssistant()`, omitting `stop` and `regenerate` (both exposed via `...chat` from `@ai-sdk/vue`'s `useChat()` in `app/composables/usePortfolioAssistant.ts:27`). As a result, two interactive controls are broken:
1. **Stop button (lines 240-245):** When `status === 'streaming'`, the button switches its label to `t('stop')` (`"Stop"`), but `:disabled="status !== 'ready' || !input"` unconditionally disables it (both `status !== 'ready'` and `!input` are `true` during streaming), and `@click="handleSubmit"` calls `submitQuestion()` instead of `stop()`.
2. **Retry button (lines 154-161):** When an error alert renders, clicking Retry invokes `handleSubmit()` -> `submitQuestion()`. Because `usePortfolioAssistant.ts:24` already cleared `input.value = ''` on the initial send and `chat.status.value` is `'error'` (`!== 'ready'`), `submitQuestion()` returns immediately at line 22 (`if (!enabled || !text || chat.status.value !== 'ready') return`). Clicking Retry simply hides the error alert and never retries the request.

**Fix:**
```vue
<script setup lang="ts">
const { enabled: assistantEnabled, input, submitQuestion, stop, regenerate, messages, status, error } = usePortfolioAssistant()
const isBusy = computed(() => status.value === 'submitted' || status.value === 'streaming')

function handlePrimaryAction() {
  if (isBusy.value) {
    stop()
    return
  }
  handleSubmit()
}

function handleRetry() {
  showError.value = false
  regenerate()
}
</script>

<!-- Error alert action -->
<UButton
  variant="link"
  color="error"
  size="xs"
  :label="t('retry')"
  @click="handleRetry"
/>

<!-- Footer button -->
<UButton
  color="primary"
  :disabled="!isBusy && (status !== 'ready' || !input.trim())"
  size="sm"
  :label="isBusy ? t('stop') : t('send')"
  @click="handlePrimaryAction"
/>
```

## Warnings

### WR-01: Duplicate `@import`, conflicting `@theme` Dracula tokens, and invalid CSS ordering at end of `main.css`

**Classification:** WARNING
**Source state:** committed code
**File:** `app/assets/style/main.css:591-620`
**Issue:** Lines 591-620 duplicate and contradict earlier declarations in the same file:
- Lines 591-592 repeat `@import "tailwindcss";` and `@import "@nuxt/ui";` (already present at lines 1-2) *after* 589 lines of style rules, violating the CSS `@import` grammar (which mandates `@import` precede all style rules).
- Lines 599-611 (`@theme static`) redefine all 11 `--color-dracula-50` through `--color-dracula-950` tokens in `oklch(...)`, silently overwriting the hex `--color-dracula-*` palette defined at lines 36-47.
- Lines 594-597 set `--font-sans: 'Fira Code', sans-serif;` (assigning a monospace font to the sans-serif theme token, contradicting `font-geist` in `app/app.vue:21` and causing `@nuxt/fonts` to fetch Fira Code for sans fallbacks).
- Lines 613-615 set `--ui-radius: 0.375rem`, contradicting the design-scale comment directly above at line 575 (`0.25/0.5/0.75/1rem radii`).
- Lines 617-620 duplicate `.dark { --ui-bg: var(--ui-color-neutral-950); }` already set by `html.dark` at lines 67-68.

**Fix:** Remove lines 591-620 completely. If the `oklch` Dracula palette is intended to be canonical, replace the hex values in the single `@theme static` block at lines 36-47; if `Fira Code` is intended for monospace code only, define `--font-mono` inside the existing `@theme` block at lines 63-66.

### WR-02: Non-interactive `ProfilePicture` renders as a focusable `<button>` with no action or `type`

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/home/ProfilePicture.vue:17`, `app/components/SpotlightButton.vue:3-6, 21`
**Issue:** `SpotlightButton.vue` defaults `as` to `'button'` without setting `type="button"`. `ProfilePicture.vue:17` renders `<SpotlightButton rounded>` without `as="div"` and without any `@click` handler, wrapping a purely decorative avatar/initials display in a native `<button>` (`type="submit"` by default). This introduces a dead keyboard tab stop on the home page that does nothing when activated and violates WCAG 4.1.2 (Name, Role, Value).

**Fix:** Pass `as="div"` in `app/components/home/ProfilePicture.vue:17`:
```vue
<SpotlightButton
  as="div"
  rounded
>
```
And in `app/components/SpotlightButton.vue:21`, bind `:type="as === 'button' ? 'button' : undefined"` so genuine button usages do not accidentally submit surrounding forms.

### WR-03: `ScrollToTop` leaks its `window` scroll listener and misses initial restored scroll position

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/layout/ScrollToTop.vue:7-11`
**Issue:** `onMounted` registers an anonymous `scroll` listener on `window` without `{ passive: true }` and never cleans it up in `onUnmounted`/`onBeforeUnmount`. If the component remounts (HMR, error recovery, or component tests), listeners accumulate. Additionally, `isScrolling.value` is never synced from `window.scrollY > 0` on mount, so loading a page with browser scroll restoration or a hash fragment leaves the button hidden until the user manually scrolls.

**Fix:**
```ts
function onScroll() {
  isScrolling.value = window.scrollY > 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
```

### WR-04: `LanguageToggle` stays stuck open on focusout/outside click, animates `max-width` without reduced-motion guard, and vanishes without JS

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/settings/LanguageToggle.vue:45-78, 103-140`
**Issue:** Three accessibility and motion regressions affect `LanguageToggle.vue`:
1. **Menu never closes when focus leaves or on outside click (lines 45-78):** `handleFocusOut` calls `resumeHideTimer()`, which checks `if (!open.value)` and returns without closing `open`. There is no outside-click handler, and `@keydown` is bound to `wrapperRef`, so once a keyboard user Tabs past the menu links, the menu stays open and pressing `Escape` no longer dismisses it.
2. **Layout animation & missing reduced-motion guards (lines 132, 138):** The dropdown panel animates `transition-[max-width,opacity] duration-300 ease-out` (animating layout property `max-width`) with no `motion-reduce:transition-none`, and the chevron icon's `transition-transform` (line 132) also omits `motion-reduce:transition-none`.
3. **No-JS regression (lines 103, 120):** Both branches are wrapped in `<ClientOnly>`, so visitors with JavaScript disabled receive no language switcher even though `<NuxtLink :to="switchLocalePath(locale.code)">` produces standard `<a href>` navigation links.

**Fix:** Close `open.value = false` inside `handleFocusOut` when `relatedTarget` is outside `wrapperRef` and register an outside-click handler (e.g. `onClickOutside(wrapperRef, () => { open.value = false })`). Replace `transition-[max-width,opacity]` with `transition-[transform,opacity] motion-reduce:transition-none` (e.g. `origin-right scale-x-95` -> `scale-x-100`) and add `motion-reduce:transition-none` to the chevron icon. Remove `<ClientOnly>` from the initial `v-if="showSelector"` link bar so SSR/`no-js` renders working locale links.

### WR-05: Impossible-state guard — `LanguageToggle` keeps scheduling hide timers after selector is already collapsed

**Classification:** WARNING
**Category:** necessity
**Source state:** committed code
**File:** `app/components/settings/LanguageToggle.vue:14, 30-38, 45-62`
**Issue:** `showSelector` is initialized to `true` (line 14) and only ever transitions to `false` (line 36); no code path in `LanguageToggle.vue` ever sets `showSelector.value = true` again. Nevertheless, `resumeHideTimer()` (called on every `mouseleave` and `focusout`), `toggleMenu()`, and `closeMenu()` unconditionally call `startHideTimer()` after `showSelector` is already `false`, repeatedly scheduling 3-second `setTimeout` callbacks that only re-assign `showSelector.value = false`.

**Fix:** Short-circuit `startHideTimer()` when the selector is already collapsed:
```ts
const startHideTimer = () => {
  if (!showSelector.value || open.value)
    return
  clearHideTimer()
  hideTimer = setTimeout(() => {
    hideTimer = null
    showSelector.value = false
  }, HIDE_DELAY)
}
```

### WR-06: `route-loading.client.ts` cancels the loading timer in `router.afterEach` before async `<Suspense>` page data resolves

**Classification:** WARNING
**Source state:** uncommitted working-tree edit
**File:** `app/plugins/route-loading.client.ts:65-73`
**Issue:** `router.afterEach` unconditionally calls `cancelTimer()` (line 68) as soon as Vue Router resolves the route record, before `<NuxtPage>` mounts the new component and executes async `useAsyncData` inside `<Suspense>`. If route matching/chunk resolution takes `< 150ms` (the normal case once chunks are cached) and the target page's async data fetch subsequently stalls — especially under `prefers-reduced-motion` or in browsers without View Transitions where `page:view-transition:start` never fires — `showTimer` has already been cancelled, so the loading mask never appears during the slow Suspense wait.

**Fix:** Only cancel `showTimer` in `router.afterEach` when the navigation failed or stayed on the same path (`if (failure || to.path === from.path)`), letting `page:finish`, `page:loading:end`, `page:view-transition:start`, and error hooks cancel the timer for normal navigations.

### WR-07: `AssistantDrawer` blurs live streaming response text and shows no indicator during `'submitted'`

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/AssistantDrawer.vue:124-146`
**Issue:** In `@ai-sdk/vue`, `useChat` moves from `'ready'` -> `'submitted'` (waiting for the first token) -> `'streaming'` (tokens actively rendering into the last assistant bubble). `AssistantDrawer.vue` gates `[data-streaming-mask]` (`bg-default/60 backdrop-blur-[2px]` over `absolute inset-0` of the entire message list) on `v-if="status === 'streaming'"`. As a result, users see no loading feedback while waiting for the first token (`'submitted'`), and once tokens stream in (`'streaming'`), the blurred overlay obscures the text being streamed until completion.

**Fix:** Render the wait indicator while `status === 'submitted'` (before the first assistant token arrives), and use a non-obscuring inline status indicator below the message list during `status === 'streaming'` so users can read tokens as they arrive.

### WR-08: `motion.spec.ts` route-mask flash check is vacuous under `reduced-motion` and timing-sensitive on slow runners

**Classification:** WARNING
**Source state:** uncommitted working-tree edit
**File:** `tests/e2e/motion.spec.ts:522-591`
**Issue:** The test `"route mask is visible while a navigation is in flight and hidden after it resolves"` runs under both `desktop` and `reduced-motion` (only `no-js` and `mobile` are skipped at lines 523-524):
1. Under `reduced-motion`, `[data-route-mask]` has `motion-reduce:transition-none motion-reduce:duration-0` (`app/app.vue:32`). Browsers do not dispatch `transitionstart` when `transition-duration` is `0s`, so `__maskTransitions` is always `0` and `expect(fastMaskTransitions).toBe(0)` (line 590) passes vacuously even if the mask flashes `opacity-100`.
2. Under `reduced-motion`, Nuxt's `view-transitions.client.js` skips calling `document.startViewTransition` entirely, making `expect(slowStats.vtReadyCount).toBe(0)` (line 577) vacuous in that project as well.
3. Lines 584-590 assert that a real unstubbed click to `/en/works` completes inside the 150ms `SHOW_DELAY_MS` window; under CI CPU contention, a >150ms navigation will flake this assertion.

**Fix:** Track `opacity-100` class toggles on `[data-route-mask]` via a `MutationObserver` (works with both `desktop` and `reduced-motion`), gate the `vtReadyCount` assertion to `testInfo.project.name === 'desktop'`, and warm/prefetch `/en/works` (or ensure local static serving completes without artificial delay) before measuring the fast navigation.

### WR-09: `ScrollToTop` hidden button stays in the accessibility tree and uses a redundant role word in `aria-label`

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/layout/ScrollToTop.vue:26-38`, `i18n/locales/en/global.json:21`, `i18n/locales/de/global.json:21`
**Issue:**
1. When `isScrolling` is `false`, the button uses `opacity-0 pointer-events-none` and `tabindex="-1"`, removing it from Tab order, but does not set `aria-hidden="true"` (or `inert` on the wrapper). Screen reader users navigating with virtual cursors (buttons list / arrow navigation) can still encounter and trigger the invisible button while at the top of the page.
2. `global.scroll_to_top` is `"scroll to top button"` (en) / `"Button zum Nach oben scrollen"` (de). Placed as `aria-label` on `<UButton>` (`role="button"`), assistive technology announces `"scroll to top button, button"` / `"Button zum Nach oben scrollen, Button"`.

**Fix:** Set `:aria-hidden="!isScrolling ? 'true' : undefined"` (or `:inert="!isScrolling"` on the wrapper) and update `global.scroll_to_top` to `"Scroll to top"` (en) / `"Nach oben scrollen"` (de), updating the hidden-state locator in `tests/e2e/motion.spec.ts:326` to `page.getByTestId('scroll-to-top')`.

## Info

### IN-01: Hardcoded English UI strings and labels on `/de` routes

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/about/Certifications.vue:24,42`, `app/components/experience/Timeline.vue:50`, `app/components/project/ImportedList.vue:85`, `app/components/project/Detail.vue:23,26`, `app/components/AssistantDrawer.vue:51,62,185,192`, `app/app.vue:9-14`
**Issue:** Several visible headings, empty-state messages, link labels, and `aria-label`s are hardcoded in English (`Education`, `Certifications`, `No experience entries available yet.`, `No entries available yet.`, `Open on ${host}`, `Open external link`, `AI assistant`, `Open AI assistant`, `CV`, `Contact` — note `AssistantDrawer.vue` already defines `t('contactLink')` at line 25 yet hardcodes `label="Contact"` at line 192). `app/app.vue:9-14` also keeps a local string table with a stale comment referencing plan `08-02`.

**Fix:** Move these strings into `i18n/locales/en/global.json` and `i18n/locales/de/global.json` and resolve them via `useI18n()`.

### IN-02: Dead `isText` prop, unused `message` property, non-null assertions, and redundant `fixed` wrappers

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/layout/Navbar.vue:2-7`, `app/components/settings/Availability.vue:5-21, 41-52`, `app/components/AssistantDrawer.vue:46, 250-255`, `app/components/settings/LanguageToggle.vue:94`
**Issue:**
- `Navbar.vue:2-7` defines an unused `isText` prop that is never referenced or passed by `app/layouts/default.vue:15`.
- `Availability.vue:5-21` defines an unused `message` field in both objects and indexes a 2-element array (`[...][appConfig.available ? 0 : 1]`), requiring three `currentAvailability!` non-null assertions in the template.
- `AssistantDrawer.vue` sets `position: fixed; bottom: 6rem; right: 1.5rem; z-index: 70` on `.assistant-drawer` (lines 250-255) and also `fixed bottom-20 right-6 z-[70] sm:bottom-6` on its inner trigger container (line 46). Similarly, `LanguageToggle.vue:94` duplicates the exact `fixed right-1 z-[60] top-1 print:hidden` classes passed by `app/layouts/default.vue:14`.

**Fix:** Remove the unused `isText` prop and `message` field, replace the array indexing in `Availability.vue` with a ternary so TypeScript infers a non-nullable object without `!`, and keep `fixed` positioning on a single wrapper per component.

### IN-03: Conflicting background utilities and minor reduced-motion omissions in `SpotlightButton`, `Navbar`, and `app.vue`

**Classification:** WARNING
**Source state:** committed code
**File:** `app/components/SpotlightButton.vue:29-46`, `app/components/layout/Navbar.vue:35`, `app/app.vue:21`
**Issue:**
- `SpotlightButton.vue:39-40` declares `bg-elevated` in `class` and also conditionally appends `bg-accented` in `:class` when `!transparent`, creating conflicting Tailwind background utilities on the same element; its three decorative layers lack `pointer-events-none aria-hidden="true"`, and its hover glow (`transition-[opacity,transform] duration-500 group-hover:scale-y-125` at line 44) omits `motion-reduce:transition-none motion-reduce:group-hover:scale-y-100`.
- `Navbar.vue:35` transitions layout properties (`transition-[height,padding,gap]`) without `motion-reduce:transition-none`.
- `app/app.vue:21` transitions theme colors (`transition-colors duration-300`) without `motion-reduce:transition-none`.

**Fix:** Use a mutually exclusive background class in `SpotlightButton.vue:39-40` (`transparent ? 'bg-elevated sm:bg-elevated/80' : 'bg-accented'`), mark decorative overlay `<div>`s with `pointer-events-none aria-hidden="true"`, and add `motion-reduce:transition-none` (plus `motion-reduce:group-hover:scale-y-100` on the glow).

### IN-04: Minor English locale typos and potential `v-for` key collision in `Social.vue`

**Classification:** WARNING
**Source state:** committed code
**File:** `i18n/locales/en/global.json:8-9`, `app/components/home/Social.vue:40`
**Issue:** `en/global.json` contains `"Switch to english"` (lowercase `"english"`) on line 8 and `"Search for an command"` (`"an"` instead of `"a"`) on line 9. In `Social.vue:40`, `:key="contact.type"` would collide if frontmatter ever contains two contacts of the same type.

**Fix:** Fix the two English strings in `i18n/locales/en/global.json` and key the `Social.vue` buttons by `${contact.type}:${contact.href}`.

### IN-05: Unconditional 3x reload loop in `motion.spec.ts` section-reveal harness

**Classification:** WARNING
**Source state:** committed code
**File:** `tests/e2e/motion.spec.ts:649-656`
**Issue:** The viewport-fitting loop checks `if (height === 800) break` (line 652) instead of comparing `height` against the current viewport height. Whenever `height !== 800` (true for most tested sections), all 3 iterations run and perform 3 full page reloads even after the viewport already matches `height`, slowing down the E2E suite unnecessarily.

**Fix:** Compare against the active viewport height: `if (height === page.viewportSize()?.height) break`.

---

_Reviewed: 2026-12-20T20:38:05Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
