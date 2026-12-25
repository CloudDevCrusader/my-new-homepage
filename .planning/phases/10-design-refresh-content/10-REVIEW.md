---
phase: 10-design-refresh-content
range: 90cc802..HEAD
reviewed: 2026-12-26T00:00:00Z
depth: deep
files_reviewed: 33
status: issues_found
critical: 0
high: 2
medium: 5
low: 6
info: 5
total: 18
files_reviewed_list:
  - app/app.config.ts
  - app/assets/style/main.css
  - app/components/AssistantFallbackSlideover.vue
  - app/components/FolioMeta.vue
  - app/components/content/Experiences.vue
  - app/components/experience/Timeline.vue
  - app/components/experience/TimelineItem.vue
  - app/components/home/CTA.vue
  - app/components/layout/AnimatedBackground.vue
  - app/components/layout/CommandPalette.vue
  - app/components/layout/ContentSearch.vue
  - app/components/project/Detail.vue
  - app/components/project/ImportedList.vue
  - app/components/tour/Overlay.vue
  - app/composables/useContentSearchIndex.ts
  - app/layouts/default.vue
  - app/pages/cv.vue
  - app/pages/experience.vue
  - app/pages/works/index.vue
  - app/pages/writing/index.vue
  - app/plugins/error-handler.client.ts
  - app/utils/themes.ts
  - i18n/locales/de/global.json
  - i18n/locales/en/global.json
  - nuxt.config.ts
  - package.json
  - pnpm-workspace.yaml
  - scripts/serve-static.mjs
  - shared/featureFlags.ts
  - tests/e2e/command-palette.spec.ts
  - tests/e2e/motion.spec.ts
  - tests/unit/feature-flags.test.ts
  - tests/unit/themes.test.ts
---

# Phase 10: Code Review Report

**Reviewed Range:** `90cc802..HEAD`
**Depth:** Deep (full diffs, cross-file call chains, `@nuxt/ui` internals, CSS cascade & WCAG contrast audit, PII allowlist review)
**Files Reviewed:** 33
**Status:** `issues_found`

## Summary

Reviewed all Phase 10 changes across Plans 10-01 through 10-04 and setup commit `d042b16`. No critical security or PII vulnerabilities were found: `importer/contact-allowlist.json` permits only `email` and `linkedin` (phone excluded), `shared/featureFlags.ts` cleanly strips Nuxt Studio from production and GitHub Pages builds, and `app/components/layout/ContentSearch.vue`'s `item.to` check was verified valid against `@nuxt/ui`'s `useContentSearch.js` (`mapFile` and `mapSearchResults` both set `to: file.id` / `result.id`).

However, two high-severity functional bugs were confirmed (both missed because existing E2E specs only test the original 5 themes and do not assert single-dialog behavior for `Cmd/Ctrl+K`), alongside five medium-severity issues spanning mobile discoverability, WCAG contrast, modal→tour focus sequencing, global button typography scope, and serialized async composable calls, plus six low-severity and five informational findings.

## Critical Findings

None.

## High Findings

### H-01: `light` theme aurora palette is overridden by `html.light` cascade order

**File:** `app/components/layout/AnimatedBackground.vue:65-85`
**Issue:** `html[data-theme="light"]` (lines 65–70) has identical CSS specificity `(0, 1, 1)` to `html.light` (lines 79–85), and `html.light` is declared *after* `html[data-theme="light"]`. When a user selects the `light` theme, `usePortfolioTheme.setTheme()` sets both `colorMode.preference = 'light'` (adding class `light` to `<html>`) and `data-theme="light"` (`app/composables/usePortfolioTheme.ts:14-15`). As a result, the `light` theme's blue/red aurora variables (`rgb(37 99 235 / 0.2)`, etc.) are silently overwritten by `catppuccin-latte`'s purple/indigo/red palette (`rgb(136 57 239 / 0.2)`). This passed tests because `tests/unit/themes.test.ts` extracts blocks by regex without checking cascade order and `tests/e2e/background.spec.ts:7` only iterates the original 5 themes.
**Recommendation:** Place `html.light, html[data-theme="catppuccin-latte"]` *above* `html[data-theme="light"]` (matching `app/assets/style/main.css:296-352`) so `light` overrides the base `html.light` rule. Extend `tests/e2e/background.spec.ts` and `tests/e2e/themes.spec.ts` to cover `neo`, `light`, and `dark`.

```css
html.light,
html[data-theme="catppuccin-latte"] {
  --theme-aurora-1: rgb(136 57 239 / 0.2);
  /* ... */
}

html[data-theme="light"] {
  --theme-aurora-1: rgb(37 99 235 / 0.2);
  /* ... */
}
```

### H-02: Duplicate `Cmd/Ctrl+K` global shortcut between `CommandPalette.vue` and `ContentSearch.vue`

**Files:** `app/components/layout/CommandPalette.vue:47-52`, `app/components/layout/ContentSearch.vue:99-108`
**Issue:** Both components are mounted simultaneously in `app/layouts/default.vue:18-19`. `CommandPalette.vue` registers a `window` `keydown` listener for `(metaKey || ctrlKey) && key === 'k'` calling `event.preventDefault()` without `event.stopPropagation()`. Meanwhile `ContentSearch.vue` renders `<UContentSearch>` without overriding `:shortcut`, whose default in `@nuxt/ui@4.13.3` (`ContentSearch.vue:22,209`) is `"meta_k"`. `@nuxt/ui`'s `defineShortcuts.js:76-152` does **not** check `e.defaultPrevented`, so pressing `Cmd/Ctrl+K` fires both handlers and can open two stacked modals simultaneously. Both footers (`CommandPalette.vue:367-374`, `ContentSearch.vue:142-149`) also advertise the exact same `Cmd+K` shortcut.
**Recommendation:** Assign distinct shortcuts (e.g., pass `shortcut="meta_/"` or `shortcut="meta_shift_k"` on `<UContentSearch>`, or disable `UContentSearch`'s shortcut if `CommandPalette` owns `Cmd/Ctrl+K`), update the footer `<UKbd>` hint to match, and add an E2E assertion that pressing `Cmd/Ctrl+K` opens exactly one modal dialog.

## Medium Findings

### M-01: Search and Command Palette triggers completely hidden below `lg` (< 1024px)

**File:** `app/layouts/default.vue:16-20`
**Issue:** Wrapping `<LayoutContentSearch />` and `<LayoutCommandPalette />` in `hidden lg:flex` resolves the 768px `/de` chrome↔navbar collision, but removes all clickable UI triggers for search and the command palette on phones and tablets (`< 1024px`). Touch users generally have no hardware `Cmd/Ctrl+K` shortcut to invoke either tool. `tests/e2e/command-palette.spec.ts:46` now skips the mobile trigger test because the button is hidden.
**Recommendation:** Provide a compact accessible entry point below `lg` (e.g., a single combined icon button, a menu item inside `ThemePicker`/navbar overflow, or placing the trigger outside the colliding zone on narrow viewports) while keeping chrome-right ≤ navbar-left at 768px `/de`.

### M-02: `neo` and `dark` themes fail WCAG AA 4.5:1 contrast on `--ui-text-dimmed`

**File:** `app/assets/style/main.css:276, 362`
**Issue:** Both new dark themes define `--ui-text-dimmed: #64748b`, which falls below WCAG AA 4.5:1 against all surface tokens (and `tests/unit/themes.test.ts:125-128` only asserts `--ui-text-dimmed` on `catppuccin-latte`):
- `neo`: `#64748b` vs `--ui-bg` (`#0f172a`) = **3.75:1**; vs `--ui-bg-elevated` / `--bg-card` (`#1e293b`) = **3.07:1**.
- `dark`: `#64748b` vs `--ui-bg` (`#020617`) = **4.24:1**; vs `--ui-bg-elevated` / `--bg-card` (`#0f172a`) = **3.75:1**.
**Recommendation:** Raise `--ui-text-dimmed` on `neo` and `dark` to at least `#94a3b8` (matching `--ui-text-muted`; `>= 5.27:1` on `#1e293b` and `>= 6.8:1` on `#0f172a`), and extend `tests/unit/themes.test.ts` to assert `--ui-text-dimmed` >= 4.5:1 against `--ui-bg` and `--ui-bg-elevated` for all themes.

### M-03: `CommandPalette` modal→tour dialog focus race and missing listbox keyboard navigation

**Files:** `app/components/layout/CommandPalette.vue:102-108, 298-346`, `app/components/tour/Overlay.vue:327-331`
**Issue:**
1. `buildTourCommand` calls `closePalette()` and then `nextTick(() => startTour())`. Reka UI's modal exit transition and focus restoration run asynchronously after the first tick, so `Overlay.vue:330` can capture the just-clicked command button inside the closing modal as `previousActiveElement`, and the modal's unmount focus-return can compete with `tour-btn-next.focus()`.
2. Redesigned command items are plain `<UButton>` elements inside `<section>` wrappers without `ArrowUp`/`ArrowDown` roving navigation or `role="listbox"`/`role="option"` semantics.
**Recommendation:** Start the tour after the modal actually finishes closing (e.g., via `UModal`'s `@after-leave` or an explicit pending flag), and consider migrating the command list to `<UCommandPalette>` or adding keyboard arrow navigation and listbox ARIA roles.

### M-04: Global `ui.button.slots.base: 'cursor-pointer font-normal'` alters button weight app-wide beyond UI-SPEC

**File:** `app/app.config.ts:63`
**Issue:** `10-UI-SPEC.md` specifies "Tour buttons fixed to weight 400 (was weight 500)", whereas setting `font-normal` on `ui.button.slots.base` overrides `@nuxt/ui`'s default `font-medium` (500) on every `UButton` across the entire portfolio (primary CTAs, CV download/print, tag filters, modals, etc.).
**Recommendation:** Either scope `font-normal` strictly to tour buttons in `app/components/tour/Overlay.vue` and revert `app/app.config.ts:63` to `'cursor-pointer'`, or explicitly record the app-wide button weight change in `10-UI-SPEC.md` if intentional.

### M-05: Serialized `await` chain and Nuxt context fragility in `CommandPalette.vue`

**Files:** `app/components/layout/CommandPalette.vue:14-15`, `app/composables/useContentSearchIndex.ts:82-86`
**Issue:** `CommandPalette.vue` runs `const flags = await useFeatureFlags()` followed sequentially by `const { files: pageFiles } = await useContentSearchIndex()`. That creates a waterfall for two independent async calls and invokes a composable calling `useI18n()`, `useLocalePath()`, and `useAsyncData()` *after* a prior `await`, relying entirely on Nuxt's async-context compiler transform. Calling this outside that transform (or in a future refactor) throws `[nuxt] instance unavailable`.
**Recommendation:** Start both calls in parallel before awaiting:

```ts
const [flags, { files: pageFiles }] = await Promise.all([
  useFeatureFlags(),
  useContentSearchIndex(),
])
```

## Low Findings

### L-01: `--focus-ring` leaks from `html.light` into `html[data-theme="light"]`

**File:** `app/assets/style/main.css:312, 326-352`
**Issue:** `html.light, html[data-theme="catppuccin-latte"]` sets `--focus-ring: #4c4f69`, while `html[data-theme="light"]` omits `--focus-ring` and therefore inherits Catppuccin Latte's mauve-gray focus ring instead of its own slate/blue palette.
**Recommendation:** Explicitly set `--focus-ring` on `html[data-theme="light"]` (e.g., `#0f172a` or `#2563eb`), and optionally on `neo` and `dark`.

### L-02: `CommandPalette` removes `focus-visible` outline without replacement and nests `<div>` inside `<button>`

**File:** `app/components/layout/CommandPalette.vue:272, 320-334`
**Issue:** Line 272 applies `focus-visible:outline-none` on the search input with no replacement focus indicator on the input or header wrapper. Lines 320–334 nest `<div>` elements inside `<UButton>` (`<button>`), which violates HTML5's phrasing-content rule for `<button>`.
**Recommendation:** Add a `focus-within` ring on the header input row (or keep a visible focus ring on the input), and replace the inner `<div>` wrappers inside `<UButton>` with `<span class="block ...">`.

### L-03: `buildLocaleCommand` hardcodes binary ternary fallback to German

**File:** `app/components/layout/CommandPalette.vue:134`
**Issue:** `t(locale.code === 'en' ? 'global.language_english' : 'global.language_german')` will silently label any future non-`'en'` locale as German.
**Recommendation:** Use an explicit map (`{ en: 'global.language_english', de: 'global.language_german' }`) or `locale.name` from `@nuxtjs/i18n`.

### L-04: `packageManager` pinned to alpha `pnpm@13.0.0-alpha.0` and untracked skills config in `pnpm-workspace.yaml`

**Files:** `package.json:30`, `pnpm-workspace.yaml:45-55`
**Issue:** `packageManager` was bumped from stable `pnpm@11.29.0` to pre-release `pnpm@13.0.0-alpha.0+sha512...`, creating CI/Corepack/Vercel reproducibility risk. `pnpm-workspace.yaml` also adds `permissions: { ai: { skills: true } }` and `skills.dirs` pointing to six untracked directories (`.agent/`, `.agents/`, `.claude/`, `.cursor/`, `.gemini/`, `.github/skills/`) visible in `git status`.
**Recommendation:** Pin a stable `pnpm` version unless a 13.x feature is strictly required, and remove or document the `skills` / `permissions.ai.skills` block (and `.gitignore` any local-only agent directories).

### L-05: Unused `nuxt-prepare` production dependency and module

**Files:** `package.json:57`, `nuxt.config.ts:26`
**Issue:** `nuxt-prepare` (`5.0.0`) was added to production `dependencies` and registered in `nuxt.config.ts` `modules`, but no `*.prepare.*` scripts exist anywhere in the repository.
**Recommendation:** Remove `nuxt-prepare` from `package.json` and `nuxt.config.ts`, or move it to `devDependencies` when a prepare script is introduced.

### L-06: `scripts/serve-static.mjs` duplicates `DEFAULT_FLAGS`, accepts any HTTP method, and omits `Cache-Control: no-store`

**File:** `scripts/serve-static.mjs:15-20, 187-191`
**Issue:** `DEFAULT_FLAGS` is now duplicated in three places (`scripts/serve-static.mjs`, `server/api/flags.get.ts`, `app/composables/useFeatureFlags.ts`). The fallback `/api/flags` handler returns `200` for any HTTP method (e.g., `POST`/`DELETE`) and omits `Cache-Control: no-store` (unlike `nuxt.config.ts`'s `/api/**` route rule).
**Recommendation:** Restrict the fallback handler to `GET`/`HEAD`, add `'Cache-Control': 'no-store'`, and centralize flag defaults in `shared/` if feasible.

## Info Findings

### I-01: `FolioMeta.vue` declares 1200×630 for a 2400×1260 `public/og.png` and ignores `appBaseUrl`

**File:** `app/components/FolioMeta.vue:20, 34-36, 73`
**Issue:** `public/og.png` is `2400 × 1260` (2× Retina, same aspect ratio) while metadata declares `ogImageWidth: 1200, ogImageHeight: 630`. `joinURL(seo.url, '/og.png')` also ignores `appBaseUrl` on subpath deployments. (Pre-existing note: line 73 `innerHTML: JSON.stringify(personSchema.value)` does not escape `<` as `\u003c`, though values originate from static `app.config.ts`.)
**Recommendation:** Match the image dimensions to the file (or export a 1200×630 asset) and confirm `seo.url` includes any subpath base if deployed to GitHub Pages.

### I-02: Other off-scale 12px (`-3`) spacing utilities remain outside `gap-3`

**Files:** `app/app.config.ts:98,122,125`, `app/app.vue:57`, `app/components/AssistantChatSkeleton.vue:5`, `app/components/AssistantChatSlideover.vue:104,110,124,134`, `app/components/ImageLightbox.vue:88`, `app/components/layout/Navbar.vue:56,133`, `app/components/mdc/ProseImg.vue:17`, `app/pages/cv.vue:354`
**Issue:** Plan 10-03 removed all `gap-3` occurrences, but 14 other `-3` (12px) padding/margin/`space-y` classes remain in `app/` while `10-UI-SPEC.md` declares no spacing exceptions.
**Recommendation:** Align the remaining `-3` utilities to the 4/8/16/24/32/48/64 scale in a follow-up cleanup or narrow the UI-SPEC rule.

### I-03: Duplicate `Fuse` indexing across `CommandPalette.vue` and `ContentSearch.vue`

**Files:** `app/components/layout/CommandPalette.vue:178-185`, `app/components/layout/ContentSearch.vue:25-32`
**Issue:** Both components construct independent `Fuse` instances over the same `pageFiles` array with identical keys `['title', 'content']` and slightly different thresholds (`0.25` vs `0.2`).
**Recommendation:** Share a single index/factory helper if both search surfaces remain separate.

### I-04: `typecheck` runs `tsc --noEmit` rather than `vue-tsc`

**File:** `package.json:15`
**Issue:** `tsc --noEmit` does not check `.vue` files, which allowed the missing `await` on `useContentSearchIndex()` in `CommandPalette.vue` and `ContentSearch.vue` (500 crash during Plan 10-03) to pass typecheck.
**Recommendation:** Switch `typecheck` (or add a CI step) to `vue-tsc --noEmit` / `nuxt typecheck`.

### I-05: Missing E2E coverage for `neo`/`light`/`dark` themes and full 768px `/de` chrome group

**Files:** `tests/e2e/themes.spec.ts:3, 92`, `tests/e2e/background.spec.ts:7`
**Issue:** Both E2E specs only test the original 5 themes (`dracula` + 4 Catppuccin flavors), missing H-01. The 768px `/de` overlap check in `tests/e2e/themes.spec.ts` asserts only `theme-picker-trigger`, not the entire left chrome group.
**Recommendation:** Add `neo`, `light`, and `dark` to both specs and assert non-overlap for the whole left chrome container at 768px `/de`.

---

_Reviewed: 2026-12-26_
_Reviewer: gsd-code-reviewer (subagent)_
_Range: 90cc802..HEAD_
