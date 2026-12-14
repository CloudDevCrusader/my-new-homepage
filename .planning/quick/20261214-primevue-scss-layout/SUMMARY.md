---
quick_task: 20261214-primevue-scss-layout
slug: primevue-scss-layout
status: complete
completed: 2026-12-14
subsystem: ui-layout
tags: [primevue, scss, aura, layout, nuxt4]
key-files:
  created:
    - markuswagner.cloud/app/assets/style/scss/_tokens.scss
    - markuswagner.cloud/app/assets/style/scss/_layout.scss
    - markuswagner.cloud/app/assets/style/scss/_components.scss
    - markuswagner.cloud/app/assets/style/scss/app.scss
  modified:
    - markuswagner.cloud/nuxt.config.ts
    - markuswagner.cloud/app/layouts/default.vue
    - markuswagner.cloud/app/components/project/ImportedList.vue
    - markuswagner.cloud/app/components/experience/TimelineItem.vue
    - markuswagner.cloud/app/components/project/Detail.vue
    - markuswagner.cloud/app/pages/works/index.vue
    - markuswagner.cloud/app/pages/writing/index.vue
    - markuswagner.cloud/app/pages/experience.vue
    - markuswagner.cloud/app/pages/impressum.vue
    - markuswagner.cloud/app/pages/datenschutz.vue
---

# Quick Task 20261214-primevue-scss-layout Summary

Integrated `@primevue/nuxt-module` (Aura dark preset with `Prime` component prefix and `primevue` CSS layer ordering) alongside a modular modern `@use` SCSS architecture (`_tokens`, `_layout`, `_components`, `app.scss`) and upgraded the default layout shell, project/experience cards, detail pages, and legal/index pages to PrimeVue primitives (`PrimeCard`, `PrimeTag`, `PrimeDivider`) and shared `.portfolio-shell` / `.portfolio-grid` / `.portfolio-prose` classes.

## What Was Built

1. **Nuxt + PrimeVue Configuration (`markuswagner.cloud/nuxt.config.ts`)**
   - Imported `Aura` from `@primeuix/themes/aura` and registered `@primevue/nuxt-module` in `modules`.
   - Registered `~/assets/style/scss/app.scss` alongside `~/assets/style/main.css` in `css`.
   - Configured `primevue` with `components: { prefix: 'Prime' }` and Aura preset using `darkModeSelector: '.dark'` and `cssLayer: { name: 'primevue', order: 'theme, base, primevue, utilities' }`.

2. **Modular SCSS Architecture (`markuswagner.cloud/app/assets/style/scss/`)**
   - `_tokens.scss`: Design tokens (`$shell-max-width: 56rem`, surface/border/radius/shadow/transition variables, `:root` / `html.dark` custom properties, responsive mixins, and `@mixin glass-surface`).
   - `_layout.scss`: `.portfolio-shell` centered 56rem page container (`width <= 920px`, `x > 100` on 1280px desktop), `.portfolio-main` flex-1 shell with `min-width: 0`, `.portfolio-grid` responsive 2-column grid with `minmax(0, 1fr)` mobile overflow safety, and `.portfolio-prose` (+ `--compact` modifier) for dark Markdown typography with `overflow-wrap: anywhere` / `word-break: break-word` links.
   - `_components.scss`: Dark monochrome overrides for `.portfolio-card.p-card` (plus `--interactive` hover elevation and `--timeline` variant), `.portfolio-tag.p-tag` (plus `--meta` and `--subtle` variants), `.portfolio-divider.p-divider` subtle gradient rule, reduced-motion guards, and `@media print` clean light resets (no `attr(href)` injection).
   - `app.scss`: Entry partial using modern `@use` (zero `@import`).

3. **Layout, Component & Page Upgrades**
   - `app/layouts/default.vue`: Full-height flex column shell (`flex min-h-screen flex-col print:min-h-0`) with `<main class="portfolio-main flex-1 sm:mt-[50px] print:mt-0">` so footer anchors cleanly at bottom while preserving `print:hidden` chrome.
   - `app/components/project/ImportedList.vue`: Uses `.portfolio-grid`, `<PrimeCard class="portfolio-card portfolio-card--interactive">` (`#header`, `#title`, `#content`, `#footer` slots), and `<PrimeTag>` chips.
   - `app/components/experience/TimelineItem.vue`: Preserves `<article>` wrapper and compact/full modes while upgrading card chrome to `<PrimeCard class="portfolio-card portfolio-card--timeline">`, role kind pill to `<PrimeTag>`, and full body to `.portfolio-prose.portfolio-prose--compact`.
   - `app/components/project/Detail.vue`: Adopted `.portfolio-shell`, `.portfolio-grid`, `.portfolio-prose`, `<PrimeTag>` for tags & technologies, and `<PrimeDivider class="portfolio-divider" />`.
   - `app/pages/works/index.vue`, `app/pages/writing/index.vue`, `app/pages/experience.vue`, `app/pages/impressum.vue`, `app/pages/datenschutz.vue`: Adopted `<section class="portfolio-shell">` (eliminating nested `<main>` on legal pages) and `<PrimeDivider class="portfolio-divider" />`.

## Verification

- `sass app/assets/style/scss/app.scss > /dev/null` — PASSED (0 errors, 0 warnings)
- `./node_modules/.bin/tsc --noEmit` — PASSED (0 errors)
- `./node_modules/.bin/eslint .` — PASSED (0 errors, 0 warnings)
- `./node_modules/.bin/vitest run` — PASSED (15 test files, 105 tests)

## Deviations from Plan

- Replaced `<main>` with `<section class="portfolio-shell">` on `app/pages/impressum.vue` and `app/pages/datenschutz.vue` so the new `<main>` landmark in `app/layouts/default.vue` does not create invalid nested `<main>` landmarks.
- Added `print:min-h-0` to the root flex container in `app/layouts/default.vue` so `min-h-screen` cannot introduce blank trailing pages in `@media print`.

## Handoff to Orchestrator

Per orchestrator instructions, Node 24 `nuxt generate`, `check-phase4/5/6.sh`, Playwright E2E suite, `STATE.md` quick-task table update, and git commit are left for the orchestrator to execute.

## Self-Check: PASSED
