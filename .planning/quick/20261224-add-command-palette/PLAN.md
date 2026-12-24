# Quick Task: Add commands to command palette

## Goal
Add a command palette (Cmd/Ctrl+K) with commands for: start onboarding tour, change theme, change language. Wire it into the default layout and gate i18n strings per locale.

## Scope
- Create `app/components/layout/CommandPalette.vue` (dialog-based palette with searchable command list)
- Register palette trigger in `app/layouts/default.vue` (top-left stack) + `meta`/`Ctrl+K` global shortcut
- Add i18n strings to `i18n/locales/en/global.json` and `i18n/locales/de/global.json`
- Reuse existing composables: `useDiscoveryTour` (startTour), `usePortfolioTheme` (setTheme), `useI18n` (setLocale/switchLocalePath)
- Commands: tour (gated by `discovery-tour` flag like TourTrigger), theme (full theme list), language (en/de)
- Empty state reuses `global.not_found` / `global.soon`

## Out of scope
- Content search (already exists via LayoutContentSearch)
- New translation keys beyond command palette labels
- E2E tests (typecheck + lint + unit tests only)

## Verification
- `pnpm typecheck` passes
- `pnpm lint` passes on new/changed files
- `pnpm test` (vitest unit) passes
- Manual: palette opens with shortcut, tour/theme/language commands run
