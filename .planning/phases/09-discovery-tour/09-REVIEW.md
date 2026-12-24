---
status: complete
files_reviewed: 11
critical: 0
warning: 3
info: 8
total: 11
---

# Code Review — Phase 09: Discovery Tour (Incremental)

## Summary

Standard-depth incremental review of 11 source files: app config, layout components (Navbar, CommandPalette, ContentSearch), experience TimelineItem, content search composable, default layout, CV page, router options, and EN/DE global locale bundles. No critical security vulnerabilities found. Three warnings and eight informational findings.

## Critical Findings

None.

## Warning Findings

### WR-001: Locale label key mismatch — `language_en`/`language_de` vs `language_english`/`language_german`
**File:** `app/components/layout/CommandPalette.vue:131`
```ts
label: t(`global.language_${locale.code}`),
```
The locale JSON files (`i18n/locales/{en,de}/global.json`) define `language_english` and `language_german` as keys. With locale codes `en`/`de` (matching the directory names), this constructs `global.language_en` and `global.language_de`, which do not exist. Users will see raw key names instead of translated language labels in the command palette. Fix: either rename the JSON keys to `language_en`/`language_de`, or map the locale code to the full language name before constructing the key.

### WR-002: Score badge checks `item.to` but search index uses `id`
**File:** `app/components/layout/ContentSearch.vue:147`
```html
v-if="searchStats.isSearching && typeof item.to === 'string' && searchStats.scoresById.has(item.to)"
```
`searchStats.scoresById` is populated from Fuse results keyed by `res.item.id` (the `ContentSearchSection.id` field). The template slot checks `item.to`, but `ContentSearchSection` has no `to` property — it has `id`. Unless `UContentSearch` internally maps `id` → `to` on its items, the score badge will never render. Verify the `UContentSearch` item shape or use `item.id` consistently.

### WR-003: Hardcoded EN/DE strings bypass i18n system
**File:** `app/components/layout/ContentSearch.vue:10-22`
```ts
const copy = computed(() => {
  const isDe = locale.value === 'de'
  return {
    searchLabel: isDe ? 'Suchen' : 'Search',
    placeholder: isDe ? 'Seiten, Projekte, Erfahrung durchsuchen...' : 'Search pages, projects, experience...',
    description: isDe ? 'Durchsuche Portfolio-Seiten...' : 'Search across portfolio pages...',
    pagesGroup: isDe ? 'Seiten' : 'Pages',
  }
})
```
All user-facing strings are hardcoded ternaries instead of using `useI18n().t()` with keys from the locale bundles. This is inconsistent with the rest of the codebase (e.g. `CommandPalette.vue` uses `t()`) and makes adding languages harder. The previous phase review (W-02) flagged the same pattern in `error.vue`. Migrate to i18n keys in `i18n/locales/{en,de}/`.

## Info Findings

### IN-001: `as never` cast bypasses type checking on collection query options
**File:** `app/composables/useContentSearchIndex.ts:50`
```ts
const opts = extraFields ? { extraFields } as never : undefined
```
The `as never` cast suppresses TypeScript checking on the options object passed to `queryCollectionSearchSections`. If the Nuxt Content API changes its options signature, this will fail silently at runtime. Use a proper type or the API's exported options type instead.

### IN-002: `kind` field accessed via ad-hoc type cast
**File:** `app/composables/useContentSearchIndex.ts:155`
```ts
const isPersonal = (section as ContentSearchSection & { kind?: string }).kind === 'personal'
```
`ContentSearchSection` does not declare `kind`, but project sections may carry it as an extra field. The inline cast is fragile — if the field is renamed or typed differently, the check silently breaks. Consider adding `kind?: string` to `ContentSearchSection` or a dedicated `ProjectSearchSection` type.

### IN-003: `getNavigation` result type-asserted
**File:** `app/components/layout/Navbar.vue:1`
```ts
const navigation = getNavigation('home') as Record<string, Navigation>
```
Type assertion on the return value of `getNavigation`. If the actual return type differs from `Record<string, Navigation>`, runtime errors may occur when iterating. Verify the actual return type of `getNavigation` and use it directly.

### IN-004: Unsound type predicate in `projectMeta`
**File:** `app/pages/cv.vue:197`
```ts
const parts = [project.date, project.milestone].filter(
  (part, index, list): part is string => Boolean(part) && list.indexOf(part) === index,
)
```
The type predicate `part is string` claims that `Boolean(part)` implies `part` is a string. This is unsound — `Boolean(42)` is `true` but `42` is not a string. If `date` or `milestone` is ever a non-string truthy value, `parts.join(' · ')` may produce unexpected output. Use `typeof part === 'string' && part.length > 0` instead.

### IN-005: Command ID contains regex-special character `?`
**File:** `app/components/layout/CommandPalette.vue:175`
```ts
buildHelpCommand('?'),
```
Creates a command with `id: 'help-?'` and `data-testid: 'command-help-?'`. The `?` character is special in CSS selectors and some test frameworks. While `data-testid` attributes handle it fine in Playwright, it may cause issues with CSS selector-based tests. Consider using `help-question` or `help-slash` instead.

### IN-006: `hookOnce('page:loading:end')` promise may never resolve
**File:** `app/router.options.ts:120`
```ts
nuxtApp.hooks.hookOnce('page:loading:end', () => { ... })
```
The returned Promise only resolves inside the `page:loading:end` hook callback. If this hook does not fire (e.g. navigation cancelled, instant load without transition), the scroll behavior Promise hangs indefinitely. The `page:loading:end` hook is reliable in Nuxt 3 for normal navigations, but a fallback timeout or immediate `doScroll()` call would be more defensive.

### IN-007: Unnecessary optional chaining on always-defined computed
**File:** `app/components/layout/ContentSearch.vue:139-140`
```html
:files="searchData?.files ?? []"
:navigation="searchData?.navigation ?? []"
```
`searchData` is a `computed` that always returns an object — it is never `undefined` or `null`. The `?.` and `?? []` are redundant. Simplify to `:files="searchData.files"` and `:navigation="searchData.navigation"`.

### IN-008: Hardcoded personal information in app config
**File:** `app/app.config.ts:3-16`
Name, email, LinkedIn URL, and SEO metadata are hardcoded. This is intentional for a personal portfolio site (consistent with the previous review's I-01), but runtime config would allow environment-specific values for staging/deployments.

## Positive Observations

- **`app/pages/cv.vue`**: Excellent security practice in `safeHref()` (T-06-01) — enforces per-type URL scheme allowlist (`mailto:`, `tel:`, `https?://`) before rendering contact links. `target="_blank"` is always paired with `rel="noopener noreferrer"`.
- **`app/components/experience/TimelineItem.vue`**: Logo `src` is validated to start with `/notion/` (D-07), preventing arbitrary external image injection. Dark-badge logo handling is well-documented.
- **`app/router.options.ts`**: `findFragmentTarget()` handles hashbang (`#!`) format, URI decoding errors, and nested ID resolution with longest-match-first sorting. Reduced-motion preference is respected via `prefers-reduced-motion`.
- **`i18n/locales/{en,de}/global.json`**: EN/DE key parity is exact — both files have identical key structures across all 60+ keys including nested `themes`, `command_palette`, and `errors` objects.
- **`app/components/layout/Navbar.vue`**: Scroll listener uses `{ passive: true }` and is properly removed in `onUnmounted`. Initials fallback for avatar is robust.
