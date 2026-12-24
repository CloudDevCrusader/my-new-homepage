# Quick Task: Extend command palette — help commands, page search, navbar toggle

## Goal
Extend the existing command palette so it:
- Offers `/help` and `/?` commands
- Makes portfolio pages findable as navigable commands (content + headline searchable by default)
- Is toggleable from the navbar (in addition to the top-left trigger + Cmd/Ctrl+K)
- Shown in its own modal (already a UModal)

## Scope
- Extract shared content search index into `app/composables/useContentSearchIndex.ts` (single source of truth for navigation + files), reuse in both `ContentSearch.vue` and `CommandPalette.vue`
- `CommandPalette.vue`: add `/help` and `/?` commands; render page results as navigable commands; default search scope = headline + content; clicking a page navigates to it (`navigateTo` + `localePath`)
- `Navbar.vue`: add a CommandPalette trigger button so it's toggleable via the navbar
- i18n strings (en/de) for help commands and page-result labels
- Empty state reuses `global.not_found`

## Out of scope
- Changing the existing ContentSearch results UI/ranking
- E2E tests

## Verification
- `pnpm typecheck` passes
- `pnpm lint` passes on new/changed files
- `pnpm test` (vitest unit) passes
- Manual: palette opens via navbar button, /help /? shown, pages findable & navigable
