---
phase: quick-20261224-command-palette-help-pages-navbar
plan: 01
subsystem: ui
tags: [command-palette, playwright, e2e, i18n, nuxt-ui, modal, search]
status: complete
requires: []
provides:
  - "`/help` and `/?` help commands in the command palette (show a help toast)"
  - Portfolio pages findable in the palette by headline + content (default search scope), clickable to navigate
  - Navbar trigger button toggling the same palette modal (shared `command-palette-open` state)
  - Shared searchable page index composable (`useContentSearchIndex`) reused by `ContentSearch.vue` and `CommandPalette.vue`
affects:
  - app/components/layout/CommandPalette.vue
  - app/components/layout/ContentSearch.vue
  - app/components/layout/Navbar.vue
  - app/composables/useContentSearchIndex.ts
  - app/playwright.config.ts
  - i18n/locales/en/global.json
  - i18n/locales/de/global.json
  - .planning/STATE.md
tech-stack:
  added: []
  patterns:
    - "Reused `@nuxt/ui` v4 `UModal` (Reka UI Dialog) for the palette, matching the discovery-tour pattern"
    - "Shared `useState('command-palette-open')` so top-left trigger, navbar trigger, and Cmd/Ctrl+K control one modal"
    - "Fuse.js over `title` + `content` for page search; static commands (tour/theme/language/help) filtered by label/hint"
key-files:
  created:
    - app/composables/useContentSearchIndex.ts
    - tests/e2e/command-palette.spec.ts
    - .planning/quick/20261224-command-palette-help-pages-navbar/PLAN.md
    - .planning/quick/20261224-command-palette-help-pages-navbar/20261224-command-palette-help-pages-navbar-SUMMARY.md
  modified:
    - app/components/layout/CommandPalette.vue
    - app/components/layout/ContentSearch.vue
    - app/components/layout/Navbar.vue
    - app/playwright.config.ts
    - i18n/locales/en/global.json
    - i18n/locales/de/global.json
    - .planning/STATE.md
key-decisions:
  - "Extracted the content search index into `useContentSearchIndex.ts` as a single source of truth instead of duplicating the fetch/transform logic in `ContentSearch.vue`"
  - "Kept the palette entirely client-side (SSR-renders its trigger markup; keyboard shortcut and modal require JS); added a no-js E2E test asserting the shortcut does not open the palette"
patterns-established: []
requirements-completed: []
metrics:
  duration: ~45m
  completed: "2026-12-24"
  tasks_completed: 1
  files_created: 4
  files_modified: 7
actuals:
  tasks: 1
  commits: 1
  plan_head_before: 2a4b769
  plan_head_after: HEAD (this commit)
---
# Quick Task 20261224-command-palette-help-pages-navbar Summary

Extend the command palette with `/help` and `/?` commands, make portfolio pages findable (headline + content) and navigable from the palette, add a navbar trigger button, and cover it with Playwright E2E tests.

## Accomplishments

- Added `/help` and `/?` commands to `CommandPalette.vue`, each showing a help toast; static commands (tour/theme/language/help) remain filterable by label/hint.
- Made portfolio pages findable in the palette via `useContentSearchIndex.ts` (Fuse.js over `title` + `content`); clicking a result navigates to the page.
- Added a navbar trigger button (`navbar-command-palette`) sharing `command-palette-open` state with the top-left trigger and Cmd/Ctrl+K shortcut.
- Refactored `ContentSearch.vue` to consume `useContentSearchIndex.ts` (removed duplicated fetch/transform logic; identical UI/data).
- Added `tests/e2e/command-palette.spec.ts` (40 tests) covering open/close (shortcut + both triggers + Escape + no-js), help commands, theme switching, language switching, tour command gating, and page search/filter/not-found.
- Added `command-palette` to the `reduced-motion` and `no-js` Playwright project `testMatch` so JS-disabled degradation is covered.
- Added `command_palette.help_*` and `pages_group` i18n strings (en/de).

## Task Commits

1. **`2a4b769`** — `feat: extend command palette with help commands, page search, navbar toggle` (includes `tests/e2e/command-palette.spec.ts`)

## Verification Results

- `pnpm eslint`: **PASSED** on new/changed files (0 errors)
- `pnpm typecheck`: **PASSED** (`tsc --noEmit` exit 0)
- `pnpm test`: **PASSED** (35 files, 256 tests)
- `pnpm playwright test command-palette`: **PASSED** (40 passed, 16 skipped across desktop/mobile/reduced-motion/no-js)
- Full `pnpm test:e2e` sweep: 332 passed, 5 failed — all 5 failures are pre-existing `404 fetch /api/flags` in `assertClean` (no `NUXT_PRIVATE_AI_API_KEY` in the test environment; `default.vue` already fetched `/api/flags` before this task). Zero failures in `command-palette.spec.ts`.

## Self-Check: PASSED

- All created/modified files verified present on disk.
- Task commit `2a4b769` verified as ancestor of `HEAD`.
