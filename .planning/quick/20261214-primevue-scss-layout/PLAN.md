---
quick_task: 20261214-primevue-scss-layout
slug: primevue-scss-layout
status: planned
created: 2026-12-14
---

# Quick Task: Improve Layout with SCSS + `@primevue/nuxt-module`

## Objective
Extend the Nuxt 4 portfolio in `markuswagner.cloud/` with **`@primevue/nuxt-module` + PrimeVue (`@primeuix/themes` Aura dark preset)** and **SCSS (`sass-embedded`)** to establish a structured SCSS design-token/layout architecture and elevated PrimeVue surface components (cards, tags, dividers, action buttons, layout shell) without breaking existing Nuxt UI components, i18n, `@media print` A4 CV output, or Phase 4/5/6/E2E gates.

## Tasks

### Task 1: Install `@primevue/nuxt-module`, `primevue`, `@primeuix/themes`, and `sass-embedded`, and configure Nuxt
- Install `primevue`, `@primevue/nuxt-module`, `@primeuix/themes` (dependencies) and `sass-embedded` (devDependency) in `markuswagner.cloud/`.
- Register `@primevue/nuxt-module` in `markuswagner.cloud/nuxt.config.ts` with:
  - `options: { theme: { preset: Aura, options: { darkModeSelector: '.dark', cssLayer: { name: 'primevue', order: 'theme, base, primevue, utilities' } } } }`
  - `components: { prefix: 'Prime' }` (avoids any component-name collision with Nuxt UI / local components like `Divider` or `Button`).
- Add `app/assets/style/scss/app.scss` to `nuxt.config.ts` `css` array alongside `main.css`.

### Task 2: Introduce modular SCSS architecture & elevate layout/cards with PrimeVue
- Create modular SCSS partials under `markuswagner.cloud/app/assets/style/scss/`:
  - `_tokens.scss`: semantic surface, border, typography, radius, elevation, and container spacing variables/mixins.
  - `_layout.scss`: shared `.portfolio-shell` container (`max-width: 56rem`, responsive padding, consistent vertical rhythm), elevated glassmorphic header/footer spacing, responsive grid helpers, and `.portfolio-prose` typography scale.
  - `_components.scss`: refined PrimeVue dark surface styling (`PrimeCard`, `PrimeTag`, `PrimeDivider`, `PrimeButton`) + smooth hover elevation and print-safe overrides (`@media print` resets PrimeVue surfaces cleanly).
  - `app.scss`: forwards partials via modern `@use` (zero deprecated `@import`).
- Upgrade key layout & UI components to use the new SCSS layout system + PrimeVue primitives:
  - `app/layouts/default.vue`: clean flex-column full-height shell (`min-h-screen flex flex-col`) with sticky/floating header clearance and `flex-1` main container so footer always sits cleanly at bottom.
  - `app/components/project/ImportedList.vue`: use `<PrimeCard>` + `<PrimeTag>` for consistent elevated project/writing cards with uniform hover transitions and crisp contrast.
  - `app/components/experience/TimelineItem.vue`: use `<PrimeCard>` + `<PrimeTag>` for role timeline cards (preserving compact mode on Home and full prose on `/experience`).
  - `app/components/project/Detail.vue`: use `<PrimeTag>` for tags/technologies and `<PrimeDivider />` + `.portfolio-shell` / `.portfolio-prose` SCSS classes.
  - `app/pages/works/index.vue`, `app/pages/writing/index.vue`, `app/pages/experience.vue`: adopt `.portfolio-shell` for uniform layout rhythm.

### Task 3: Full verification + STATE.md tracking
- Run `tsc --noEmit`, `eslint .`, `vitest run`, `nuxt generate` (Node 24), `check-phase4.sh`, `check-phase5.sh`, `check-phase6.sh`, `playwright test` (full desktop + mobile E2E suite!), and `check:idempotent`.
- Update `STATE.md` Quick Tasks Completed table and write `.planning/quick/20261214-primevue-scss-layout/SUMMARY.md`.
- Commit atomically.
