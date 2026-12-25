# Phase 10: Design Refresh & Content - Research

**Researched:** 2026-12-25
**Domain:** Vue 3 / Nuxt 4 design system refresh, theme variants, content adjustment (Notion re-import + i18n), and UI-review remediation
**Confidence:** HIGH

## Summary

Phase 10 improves visual quality across all page types (home/hero, section lists, detail pages, CV/print, navigation/footer/command palette), adjusts content via Notion re-import and i18n overrides with EN/DE parity, and adds alternative visual variants/themes. The phase depends on Phase 9 (Discovery Tour) and must not regress accessibility, motion, print, or the static build. The stack is locked: Vue 3 / Nuxt 4.7.0, Nuxt UI v4 (@nuxt/ui@4.13.3), Tailwind 4.3.5, Nuxt Content 3.17.0, @nuxtjs/i18n ^10.8.0 — no third-party tour/libs, no shadcn.

Key findings: (1) The theme engine lives in `app/utils/themes.ts` (5-theme `PORTFOLIO_THEMES` registry + `usePortfolioTheme()` composable) and `app/components/settings/ThemePicker.vue` (UPopover-based picker); variants are additive entries to `PORTFOLIO_THEMES` plus CSS tokens in `app/assets/style/main.css`, making D-01–D-04 low-risk and reversible. (2) The build-breaking `await` in `useContentSearchIndex.ts:87:20` (non-async function) blocks `pnpm generate` and must be fixed first (D-05). (3) Chrome↔navbar collision at 768px on /de and mobile toast↔dialog overlap require layout/z-index rework across `app/layouts/default.vue`, `app/components/layout/Navbar.vue`, and the theme/command-palette triggers. (4) Content flows through `pnpm import:notion` (Notion source of truth), `importer/overrides/de/` (German overrides), and `i18n/locales/{en,de}/*.json` (UI copy) — no hand-authored MDC per D-13. (5) WCAG AA requires 4.5:1 contrast for normal text, 3:1 for large text — variant palettes must be checked against `--ui-bg` surfaces.

**Primary recommendation:** Fix the `useContentSearchIndex` build break first (unblocks all visual verification), then extend `PORTFOLIO_THEMES` + `ThemePicker.vue` with light/dark/neo variant themes using Nuxt UI v4 semantic color tokens, then run the EN+DE redesign pass across all surfaces.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

### Visual variants/themes (DSGN-04)
- **D-01:** Extend existing theme picker (`usePortfolioTheme` + `themes.ts`); add variant themes to the same picker — **Reversibility: reversible** — additive CSS/theme entries, cheap to undo.
- **D-02:** 2-3 variants (light/dark/neo) — **Reversibility: reversible** — variants are additive theme entries.
- **D-03:** Opt-in only; current default theme stays unchanged — **Reversibility: reversible** — no migration or default change needed.
- **D-04:** Variant toggle lives inside `ThemePicker.vue` — **Reversibility: reversible** — component-internal change.

### UI-review findings (DSGN-01)
- **D-05:** Build-breaking + collisions first — fix `await` in `useContentSearchIndex.ts:87:20`, chrome↔navbar collision at 768px (/de), mobile toast↔dialog overlap on tour Start — **Reversibility: costly** — build fixes touch runtime code; collisions touch layout across breakpoints.
- **D-06:** Broader redesign pass across all surfaces — home/hero, section lists, detail pages, CV/print, navigation/footer/command palette — **Reversibility: costly** — redesign touches many components and pages.
- **D-07:** EN+DE parity for all redesign fixes — **Reversibility: reversible** — i18n changes are additive.
- **D-08:** Include command palette (`/tour`, help, page search, navbar toggle) in the redesign — **Reversibility: reversible** — palette is additive UI.
- **D-09:** Fix typography/spacing deviations (toast title, tooltip, button scales, off-scale `gap-3`) in the same pass as collisions — **Reversibility: reversible** — CSS-only changes.

### Content adjustment (DSGN-02)
- **D-10:** Mixed approach: Notion re-import + i18n overrides + MDC pages — **Reversibility: reversible** — content source choice is configurable.
- **D-11:** EN-first, DE catch-up parity — EN content adjusted first; DE parity completed in a follow-up pass — **Reversibility: reversible** — DE catch-up can be added later.
- **D-12:** Full PII re-review for adjusted content — phone stays off by default, allowlist check runs on all adjusted content — **Reversibility: reversible** — review is a process step.
- **D-13:** Notion/i18n only; no hand-authored MDC content — **Reversibility: reversible** — MDC authoring can be added later.

### the agent's Discretion
- Exact variant color palettes and CSS token values for light/dark/neo
- Exact redesign scope per surface (which components to touch on each page)
- Exact DE catch-up content and timing
- PII allowlist update specifics for adjusted content

### Folded Todos
None.

### Deferred Ideas (OUT OF SCOPE)
- New homepage sections (stats, timeline, testimonials) — not discussed in this session; can be revisited in a future discuss-phase for Phase 10
- Multi-route guided tours that auto-navigate across `/works`, `/experience`, `/cv` mid-tour (from Phase 9 deferred)
- Analytics event tracking per tour step (from Phase 9 deferred)
- DE translation content (v2, deferred per REQUIREMENTS.md v2 section)
- Tag filtering from skill to project, contact form, open-to-work banner, photo (v2 deferred)

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DSGN-01 | Improve existing designs on home/hero, section lists, detail pages, CV/print and navigation/footer/command palette, resolving open UI-review findings | Build fix (useContentSearchIndex), collision layout, typography/spacing fixes, command palette inclusion — all documented in 09-UI-REVIEW.md findings F1–F7 and 10-CONTEXT.md D-05–D-09 |
| DSGN-02 | Adjust content via the Notion source (re-import) and i18n overrides with EN/DE parity | Notion re-import via `pnpm import:notion`, German overrides in `importer/overrides/de/`, UI copy in `i18n/locales/{en,de}/*.json`, PII allowlist in `importer/contact-allowlist.json` |
| DSGN-03 | Add new homepage sections (e.g. stats, timeline, testimonials) and richer components (cards, galleries, case-study layouts) driven by imported data | **DEFERRED** per 10-CONTEXT.md deferred ideas — not discussed in this session; open question for planner |
| DSGN-04 | Add alternative visual variants/themes without regressing accessibility, motion, print or the static build | Extend `PORTFOLIO_THEMES` + `ThemePicker.vue`, CSS tokens in `main.css`, WCAG contrast validation, Nuxt UI v4 semantic tokens |

</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Visual variants/themes (light/dark/neo) | Browser / Client | Frontend Server (SSR) | Theme switching is client-side CSS (`data-theme` attribute, `localStorage` persistence) via `usePortfolioTheme()`; SSR reads stored preference on hydration. Nuxt generate prerenders default theme only; variants apply client-side. |
| Build-breaking `await` fix (`useContentSearchIndex`) | API / Backend | — | Server-side Nuxt generate/build failure; fix is in composable code executed at build time and runtime. |
| Chrome↔navbar collision (768px /de) | Browser / Client | — | Layout/CSS z-index and positioning issue in `app/layouts/default.vue` and `app/components/layout/Navbar.vue`; resolved in client-side stylesheet. |
| Mobile toast↔dialog overlap | Browser / Client | — | Toast teardown sequencing before dialog mount; client-side Vue component lifecycle fix. |
| Typography/spacing deviations | Browser / Client | — | CSS token and Tailwind utility changes in `app/assets/style/main.css` and component classes; no logic change. |
| Content adjustment (Notion re-import + i18n) | Database / Storage | API / Backend | Content files live in `content/{en,de}/` and `importer/overrides/de/`; importer ETL pipeline (`importer/run.ts`) transforms Notion export into committed Markdown. |
| PII re-review | API / Backend | — | Process step validating `importer/contact-allowlist.json` against adjusted content; no runtime change unless allowlist updates. |
| Command palette inclusion in redesign | Browser / Client | — | `app/components/layout/CommandPalette.vue` is client-side UI; visual fixes are CSS/Tailwind. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@nuxt/ui` | 4.13.3 [VERIFIED: npm registry] | Component library (UCard, UButton, UBadge, UTooltip, UIcon, UPopover, UContentSearch, USkeleton, UEmpty, UProgress) with semantic color theming and prose typography | Locked stack decision per 10-CONTEXT.md and 10-UI-SPEC.md; auto-imported components, color theming via `ui.colors` in app.config.ts |
| `nuxt` | 4.7.0 [VERIFIED: npm registry] (latest 4.7.1) | Full-stack Vue 3 meta-framework with static prerendering (`nuxt generate`), Nitro server handlers, file-based routing | Locked stack decision; project pinned at 4.7.0 in package.json and nuxt.config.ts compatibilityDate `2025-01-05` |
| `vue` | 3.5.47 [VERIFIED: npm registry] (latest 3.5.48) | Vue 3 reactivity and SFC runtime | Locked stack decision per STACK.md |
| `tailwindcss` | 4.3.5 [VERIFIED: npm registry] | Utility CSS and `@theme` design tokens | Locked stack decision; CSS-first config in `app/assets/style/main.css` |
| `@nuxt/content` | 3.17.0 [VERIFIED: npm registry] (latest 3.17.1) | Markdown/MDC content engine backed by SQLite; `queryCollectionNavigation`/`queryCollectionSearchSections` APIs | Locked stack decision; collections defined in `content.config.ts` |
| `@nuxtjs/i18n` | ^10.8.0 [VERIFIED: npm registry] | Bilingual `en`/`de` prefix routing, localized JSON message catalogs | Locked stack decision; `strategy: 'prefix'`, `defaultLocale: 'en'` |
| `zod` | ^4.6.7 [VERIFIED: npm registry] | Shared frontmatter schema (`schemas/content-frontmatter.ts`) | Locked stack decision; dependency-free except zod per CONVENTIONS.md |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@vueuse/core` | 14.4.0 [VERIFIED: npm registry] (latest 15.1.0) | Vue composition utilities (`useColorMode`, `usePreferredReducedMotion`) | Theme color-mode integration, reduced-motion handling |
| `nuxt-aos` | 1.2.6 [VERIFIED: npm registry] | Scroll reveal animations (`AOS.refreshHard()` coordinated with View Transitions) | Homepage section reveals; must respect `prefers-reduced-motion` |
| `@nuxt/image` | 2.2.1 [VERIFIED: npm registry] | Image optimization (`<NuxtImg>` in ProfilePicture.vue) | Profile pictures, project screenshots from `/notion/` |
| `@nuxt/fonts` | 1.2.2 [VERIFIED: npm registry] | Font loading (Geist, Newsreader) | Typography tokens `--font-geist`, `--font-newsreader` |
| `fuse.js` | ^7.5.0 [VERIFIED: npm registry] | Fuzzy search for command palette | Command palette page/project/experience search |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Extend existing `ThemePicker.vue` | Separate variant toggle component | Separate toggle duplicates state management; rejected per D-04 (toggle inside ThemePicker.vue) |
| Nuxt UI v4 only | shadcn Vue + third-party theme library | shadcn not available for Vue/Nuxt (components.json absent); third-party libs banned per locked decision |
| Hand-authored MDC pages | Notion re-import + i18n overrides | Hand-authored MDC breaks D-13 (Notion/i18n only); rejected |

**Installation:** No new packages required. Phase 10 uses only existing stack dependencies (locked decision: "Nuxt UI v4 only; no third-party tour/libs").

**Version verification:** All versions above confirmed via `npm view <package> version` against the npm registry [VERIFIED: npm registry]. Project pins in package.json match registry versions except nuxt (4.7.0 vs latest 4.7.1), @nuxt/content (3.17.0 vs latest 3.17.1), vue (3.5.47 vs latest 3.5.48), and @vueuse/core (14.4.0 vs latest 15.1.0) — these are intentional pins and must NOT be upgraded without a separate decision, as upgrades could introduce breaking changes outside Phase 10 scope.

## Package Legitimacy Audit

**No new packages are installed in Phase 10.** All work uses existing stack dependencies already present in `package.json` and `pnpm-lock.yaml`. The locked decisions prohibit adding third-party tour libraries or shadcn. The Package Legitimacy Gate protocol is therefore not triggered for new installs.

Existing packages (already installed, not newly introduced): `@nuxt/ui@4.13.3`, `tailwindcss@4.3.5`, `nuxt@4.7.0`, `@nuxt/content@3.17.0`, `@nuxtjs/i18n@^10.8.0`, `vue@3.5.47`, `zod@^4.6.7`, `@vueuse/core@14.4.0`, `nuxt-aos@1.2.6`, `@nuxt/image@2.2.1`, `@nuxt/fonts@1.2.2`, `fuse.js@^7.5.0` — all present in package.json and node_modules, no postinstall scripts flagged.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Browser / Client Tier
┌─────────────────────────────────────────────────────────────┐
│  User enters via /en or /de (i18n prefix routing)           │
│  └─► Nuxt app shell (app.vue, default.vue layout)           │
│       ├─ Navbar + chrome (ThemePicker, LanguageToggle,     │
│       │   ContentSearch, CommandPalette triggers)           │
│       ├─ Page content (home/hero, lists, details, CV)       │
│       ├─ Theme switcher (data-theme attribute, localStorage)│
│       └─ Command palette (UModal, UContentSearch)           │
└─────────────────────────────────────────────────────────────┘
         │ CSS tokens (--ui-bg, --ui-primary, etc.)
         │ Tailwind @theme (main.css)
         ▼
Frontend Server (SSR) Tier ──────────────────────────────────►
│  Nuxt generate prerenders static HTML at build time         │
│  useAsyncData fetches content index (server-side)           │
│  Feature flags (discovery-tour, assistant-beta) via API     │
└─────────────────────────────────────────────────────────────┘
         │ Committed Markdown + JSON
         ▼
Database / Storage Tier ─────────────────────────────────────►
│  content/{en,de}/*.md (Nuxt Content collections)            │
│  importer/overrides/de/ (German overrides)                  │
│  i18n/locales/{en,de}/*.json (UI copy)                      │
│  importer/contact-allowlist.json (PII allowlist)            │
└─────────────────────────────────────────────────────────────┘

Data flow: User request → i18n route resolution → prerendered static HTML (or SSR) → client-side theme application → content rendered from Nuxt Content collections. Theme variants apply client-side via CSS custom properties; no server round-trip needed for theme switching.
```

### Recommended Project Structure

```
app/
├── assets/style/
│   ├── main.css           # Tailwind @theme + CSS tokens (add variant theme blocks)
│   └── scss/app.scss      # Legacy SCSS stub (untouched)
├── components/
│   ├── settings/
│   │   └── ThemePicker.vue # Add variant theme options to existing picker
│   ├── layout/
│   │   ├── Navbar.vue      # Fix chrome↔navbar collision at 768px
│   │   ├── CommandPalette.vue # Include in redesign pass (D-08)
│   │   ├── ContentSearch.vue
│   │   └── Footer.vue
│   ├── content/
│   │   ├── Home.vue        # Redesign home/hero (DSGN-01)
│   │   ├── About.vue
│   │   ├── Contact.vue
│   │   └── Experiences.vue
│   ├── home/               # New section components (DSGN-03 — deferred)
│   ├── mdc/
│   │   └── ProseA.vue etc. # Prose overrides (no hand-authored MDC per D-13)
│   └── ...
├── composables/
│   ├── usePortfolioTheme.ts # Extend with variant theme support
│   ├── useContentSearchIndex.ts # Fix await build break (D-05)
│   └── useImported.ts       # Content queries (EN fallback, hasFallback)
├── utils/
│   └── themes.ts            # Add variant entries to PORTFOLIO_THEMES
├── pages/
│   ├── cv.vue               # Redesign CV/print (DSGN-01)
│   ├── experience.vue
│   ├── works/index.vue      # Add page container (DSGN-01)
│   ├── writing/index.vue
│   └── [...slug].vue
├── layouts/
│   └── default.vue          # Persistent chrome, SEO head, AssistantDrawer
├── plugins/
│   ├── theme.client.ts      # Hydrates saved theme from localStorage
│   ├── route-loading.client.ts
│   └── aos-refresh.client.ts
├── app.config.ts            # ui.colors, ui.toaster, ui.modal, ui.prose defaults
├── app.vue                  # Root shell, route-loading mask
└── error.vue                # Locale-aware error page
content/
├── en/                      # Hand-authored MDC + importer-generated type folders
└── de/                      # Hand-authored MDC + German override-generated folders
importer/
├── overrides/de/            # German override files (Notion/i18n only per D-13)
└── contact-allowlist.json   # PII allowlist (email + linkedin, phone off)
i18n/
├── i18n.config.ts
├── locales/messages.ts
└── locales/{en,de}/         # contact.json, cv.json, global.json, legal.json, navigation.json, tour.json, writing.json
schemas/
└── content-frontmatter.ts   # Shared Zod v4 frontmatter schema (id + title required)
```

### Pattern 1: Extend Theme Registry with Variant Themes

**What:** Add variant theme entries to `PORTFOLIO_THEMES` in `app/utils/themes.ts`, following the existing `PortfolioTheme` interface shape. Each variant is additive (new `id`, `colorMode`, `colors`, `swatches`) and opt-in via `ThemePicker.vue`.

**When to use:** D-01–D-04 — adding light/dark/neo visual variants without changing the default dracula theme.

**Example:**
```typescript
// Source: app/utils/themes.ts (existing pattern, lines 18-23, 32-103)
export interface PortfolioTheme {
  id: ThemeId
  colorMode: 'dark' | 'light'
  colors: PortfolioThemeColors
  swatches: [string, string]
}

// Variant entries are additive — extend PORTFOLIO_THEMES, do not modify existing themes:
export const PORTFOLIO_THEMES: readonly PortfolioTheme[] = [
  // ... existing 5 themes (dracula, catppuccin-*) unchanged ...
  {
    id: 'neo',                              // new ThemeId union member
    colorMode: 'dark',
    colors: {
      primary: 'neo-primary',               // custom color defined in @theme
      secondary: 'neo-secondary',
      success: 'neo-success',
      info: 'neo-info',
      warning: 'neo-warning',
      error: 'neo-error',
      neutral: 'neo-neutral',
    },
    swatches: ['#xxxxx', '#yyyyy'],         // agent's discretion: exact hex values
  },
] as const
```

**Type impact:** `ThemeId` union in `app/utils/themes.ts:1-7` must add `'neo'` (and `'light'`, `'dark'` if those are the variant names). `DEFAULT_THEME_ID` stays `'dracula'` (D-03: opt-in only).

### Pattern 2: Nuxt UI v4 Semantic Color Tokens

**What:** Use `--ui-bg`, `--ui-bg-elevated`, `--ui-text`, `--ui-text-muted`, `--ui-primary`, `--ui-border-accented` CSS variables instead of hard-coded hex values. Each semantic token resolves differently per theme via `[data-theme="..."]` attribute selectors.

**When to use:** All variant theme CSS and component styling in Phase 10.

**Example:**
```css
/* Source: ui.nuxt.com/docs/getting-started/theme/css-variables — Nuxt UI v4 semantic tokens */
:root {
  --ui-bg: var(--ui-color-neutral-50);
  --ui-bg-elevated: var(--ui-color-neutral-100);
  --ui-text: var(--ui-color-neutral-900);
  --ui-text-muted: var(--ui-color-neutral-500);
  --ui-primary: var(--ui-color-primary-500);
}
[data-theme="neo"] {
  --ui-bg: var(--ui-color-neo-neutral-50);
  --ui-bg-elevated: var(--ui-color-neo-neutral-100);
  --ui-primary: var(--ui-color-neo-primary-500);
}
```

### Pattern 3: Fix Non-Async `await` in Composable

**What:** `useContentSearchIndex()` is declared as a non-async function but contains `await useAsyncData(...)` at line 86-87, causing `pnpm generate` to fail with "await is only allowed within async functions and at the top levels of modules."

**When to use:** D-05 — build-breaking fix, must be resolved before any visual verification.

**Example:**
```typescript
// Source: app/composables/useContentSearchIndex.ts:82 — current (broken)
// export function useContentSearchIndex() { ... const { data } = await useAsyncData(...) ... }

// Fix: make the function async, or move await into an async context:
export async function useContentSearchIndex() {
  const { data } = await useAsyncData(
    () => `content-search-index-${locale.value}`,
    async () => { ... },
    { watch: [locale] },
  )
  return {
    navigation: computed(() => data.value?.navigation ?? []),
    files: computed(() => data.value?.files ?? []),
  }
}
```

### Anti-Patterns to Avoid

- **Hard-coding hex values in `.vue` components:** Violates the theme token system; use `--ui-*` CSS variables or Nuxt UI semantic classes (`bg-default`, `text-muted`, `border-default`) instead. All component-specific CSS should live in `<style scoped>` only when Tailwind utilities are insufficient.
- **Hand-authoring MDC content:** Violates D-13 (Notion/i18n only). All content changes flow through `pnpm import:notion` + `importer/overrides/de/` + `i18n/locales/`.
- **Adding off-scale spacing values:** The declared spacing scale is {4, 8, 16, 24, 32, 48, 64} (xs through 3xl). `gap-3` (12px) is off-scale and must be removed per D-09. No new off-scale values may be introduced per 10-UI-SPEC.md spacing section.
- **Third-party tour libraries:** Banned per locked decision ("Nuxt UI v4 only; no third-party tour/libs"). Build on Nuxt UI v4 primitives (UCard, UButton, UTooltip, UKbd, UProgress, useToast).
- **Upgrading package versions mid-phase:** Nuxt 4.7.0→4.7.1, @nuxt/content 3.17.0→3.17.1, vue 3.5.47→3.5.48, @vueuse/core 14.4.0→15.1.0 are available on npm but are intentional pins; upgrading risks breaking changes outside Phase 10 scope.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Theme variant switcher state + persistence | Custom localStorage theme manager with manual CSS class toggling | `usePortfolioTheme()` + `setTheme()` + `THEME_STORAGE_KEY` | Already handles localStorage, `data-theme` attribute, `colorMode.preference`, legacy theme migrations (`daylight` → `catppuccin-latte`) |
| Color token system for variants | Hard-coded hex values per theme in components | Nuxt UI v4 semantic tokens (`--ui-bg`, `--ui-primary`, etc.) + `@theme static` in main.css | Built-in light/dark resolution, CSS variable cascade, no runtime JS for theme switching |
| Content search index | Custom search index builder | `queryCollectionNavigation` + `queryCollectionSearchSections` from @nuxt/content | Built-in collection navigation tree + searchable sections with heading hierarchy |
| German content overrides | Custom merge/override engine | `importer/overrides/de/` + `pnpm import:notion` | Existing override loader merges by type/id over EN records, fails loudly on unknown types |
| Fuzzy search in command palette | Custom search algorithm | `fuse.js` (already in package.json) | Used by CommandPalette.vue for page/project/experience search |

**Key insight:** The project already has composables, schemas, and patterns for every capability Phase 10 needs. Custom solutions would duplicate tested, locked patterns and risk regressions in accessibility, motion, print, or static build safety.

## Common Pitfalls

### Pitfall 1: Build-breaking `await` in non-async composable
**What goes wrong:** `useContentSearchIndex()` at `app/composables/useContentSearchIndex.ts:82` is a plain `function` containing `await useAsyncData(...)` at line 86-87, breaking `pnpm generate`/`nuxt build`/`nuxt dev` with "await is only allowed within async functions and at the top levels of modules." Introduced by commit `2a4b769` (command palette extension).
**Why it happens:** The function was made to use `useAsyncData` without being declared `async`, and `useAsyncData` must be awaited inside an async context.
**How to avoid:** Declare `export async function useContentSearchIndex()` (or restructure so the `await` lives inside an async IIFE/callback). Re-run `pnpm generate` to confirm the build passes before any visual work.
**Warning signs:** `pnpm generate` fails with `[builtin:vite-transform] await is only allowed within async functions` pointing at `useContentSearchIndex.ts:87`.

### Pitfall 2: Chrome↔navbar collision at 768px on /de
**What goes wrong:** The top-left chrome group (ThemePicker, LanguageToggle, ContentSearch, CommandPalette triggers) overlaps the centered navbar at tablet width on German routes, measured 22.2px overlap in Phase 09 review (extrapolated ~30-58px with current 4-button group + wider navbar).
**Why it happens:** Chrome group right edge (~120px) exceeds navbar left edge (~97.8px on /de due to longer German nav labels); z-60 chrome paints above z-50 navbar.
**How to avoid:** Collapse/hide `LayoutContentSearch` + `CommandPalette` triggers below `md`/`lg` breakpoints, relocate `TourTrigger` into the navbar, or otherwise guarantee chrome-right ≤ nav-left at 768px on /de. Re-add breakpoint non-overlap E2E coverage.
**Warning signs:** Visual overlap at 768px viewport, especially on /de; navbar avatar obscured by tour-trigger compass.

### Pitfall 3: Mobile toast↔dialog overlap on tour Start
**What goes wrong:** On mobile, clicking "Start tour" from the invite toast shows the closing toast (z-100) overlapping the opening dialog (z-85) for ~200ms.
**Why it happens:** The invite toast is removed in the same handler that opens the dialog, without awaiting teardown (`toast.remove` + `nextTick`) before setting `isOpen`.
**How to avoid:** Dismiss the toast and await its teardown before opening the dialog, or render the dialog above the toaster while the tour is active.
**Warning signs:** Toast visible behind dialog on mobile tour start; z-index ladder conflict (toaster 100 vs dialog 85).

### Pitfall 4: Off-scale spacing (`gap-3` = 12px)
**What goes wrong:** `gap-3` (12px) appears in kbd-hints row (`Overlay.vue`) and other locations, outside the declared spacing scale {4, 8, 16, 24, 32, 48, 64}.
**Why it happens:** Arbitrary spacing values crept in during earlier phases; the spacing scale was formalized in 10-UI-SPEC.md after those were written.
**How to avoid:** Replace `gap-3` with `gap-2` or `gap-4`; audit all components for arbitrary `[Npx]` values (`sm:mt-[50px]`, `h-[50px]`, `size-[32rem]`, etc.) and replace with scale tokens.
**Warning signs:** Any Tailwind arbitrary value `square-brackets` in spacing; `gap-3` specifically.

### Pitfall 5: Typography contract deviations
**What goes wrong:** Toast title 14px/500 (spec 16/600), tooltip 12px/400 (spec 12/600), tour buttons 12px/500 (spec scale 400/600 only).
**Why it happens:** Nuxt UI default component styles don't match the project's locked 3-size/2-weight type scale.
**How to avoid:** Apply `ui` overrides (toast title `text-base font-semibold`, tooltip/button `font-semibold`) or explicitly amend 10-UI-SPEC.md to accept library defaults (product/brand decision flagged as needs_human_review in Phase 09 review).
**Warning signs:** Computed styles showing 500 weight on buttons/tooltips, 14px toast title.

## Code Examples

### Variant theme CSS tokens in main.css
```css
// Source: ui.nuxt.com/docs/getting-started/theme/css-variables — Nuxt UI v4 semantic token pattern
@import "tailwindcss";
@import "@nuxt/ui";

@theme static {
  /* Custom variant color ramp — exact hex values at agent's discretion */
  --color-neo-primary-500: #6366f1;
  --color-neo-primary-400: #818cf8;
  --color-neo-neutral-50: #fafafa;
  --color-neo-neutral-100: #f5f5f5;
  /* ... all shades 50-950 required for each custom color */
}

[data-theme="neo"] {
  --ui-bg: var(--ui-color-neo-neutral-50);
  --ui-bg-elevated: var(--ui-color-neo-neutral-100);
  --ui-primary: var(--ui-color-neo-primary-500);
  --ui-text: var(--ui-color-neo-neutral-900);
  --ui-text-muted: var(--ui-color-neo-neutral-500);
}

[data-theme="light"] {
  --ui-bg: var(--ui-color-neutral-50);
  --ui-bg-elevated: var(--ui-color-neutral-100);
  --ui-primary: var(--ui-color-primary-500);
}
```

### ThemePicker.vue variant option (additive)
```vue
// Source: app/components/settings/ThemePicker.vue — existing pattern, lines 44-77
<UButton
  v-for="theme in themes"
  :key="theme.id"
  :data-testid="`theme-option-${theme.id}`"
  :aria-pressed="activeTheme.id === theme.id"
  :color="activeTheme.id === theme.id ? 'primary' : 'neutral'"
  :variant="activeTheme.id === theme.id ? 'subtle' : 'ghost'"
  size="sm"
  class="justify-between transition-colors duration-150 motion-reduce:transition-none"
  @click="selectTheme(theme.id, close)"
>
  <span class="flex items-center gap-2">
    <span
      class="inline-flex size-3.5 shrink-0 rounded-full ring-1 ring-inset ring-default transition-transform duration-150 motion-reduce:transition-none"
      :class="activeTheme.id === theme.id ? 'scale-110' : ''"
      :style="{ background: `linear-gradient(135deg, ${theme.swatches[0]} 50%, ${theme.swatches[1]} 50%)` }"
      aria-hidden="true"
    />
    <span>{{ t(`global.themes.${theme.id}`) }}</span>
  </span>
  <span class="flex items-center gap-1">
    <UIcon
      :name="theme.colorMode === 'light' ? 'lucide:sun' : 'lucide:moon'"
      class="size-3.5 text-muted"
      aria-hidden="true"
    />
    <UIcon
      v-if="activeTheme.id === theme.id"
      name="lucide:check"
      class="size-3.5 text-primary"
      aria-hidden="true"
    />
  </span>
</UButton>
```

### i18n override file (German, Notion/i18n only per D-13)
```json
// Source: importer/overrides/de/ — existing pattern; add per-record override files
{
  "type": "project",
  "id": "apollo-kpi-dashboard",
  "title": "Apollo KPI Dashboard",
  "description": "Deutsche Beschreibung"
}
```

### Content query with EN fallback (existing pattern)
```typescript
// Source: app/composables/useImported.ts — allowlisted queries with EN fallback & hasFallback tracking
const { data } = await useAsyncData(
  () => `imported-projects-${locale.value}`,
  () => queryCollection('project_en')
    .where('kind', '=', 'company')
    .order('order', 'ASC'),
  { server: false },
)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Canvas template (Hugo/Quasar) | Nuxt 4 + Nuxt UI v4 | Phase 1 (De-template) | Full rebrand, no Canvas branding |
| `fr` locale | `de` locale | Phase 2 | Bilingual EN/DE site |
| `queryContent()` / `fetchContentNavigation()` | `queryCollection()` / `queryCollectionNavigation()` | Phase 2 (Nuxt Content v3) | SQL-backed collections, per-locale `<type>_<locale>` |
| No theme variants | 5-theme engine (dracula + catppuccin*) | Phase 4-8 | Theme picker with localStorage persistence |
| Build-breaking `await` in useContentSearchIndex | Fix pending (Phase 10 D-05) | Introduced in `2a4b769` | Blocks `pnpm generate` — must fix first |

**Deprecated/outdated:**
- PrimeVue SCSS/layout partials (quick task `20261214-primevue-scss-layout`): removed due to license issues; AssistantDrawer uses Nuxt UI only — do not revert.
- `auto-skeleton-vue`: removed in favor of Nuxt UI `USkeleton`.
- Canvas `projects/*.json` and `content/stack.json`: dropped, no consumer.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Nuxt `experimental.viewTransition: true` is set in nuxt.config.ts | Architecture Patterns | View Transition behavior may differ from assumed; verify by reading nuxt.config.ts experimental section (not observed in file read this session — seen in STACK.md/CONTEXT.md only) |
| A2 | Variant names "light/dark/neo" are the final choice | Standard Stack / Pattern 1 | If user wants different names, ThemeId union + i18n keys need updating |
| A3 | Exact variant color palettes are at agent's discretion | Pattern 1 | Poor contrast choices could fail WCAG AA (4.5:1 normal / 3:1 large) |
| A4 | DSGN-03 (new homepage sections stats/timeline/testimonials) is deferred and NOT in Phase 10 scope | phase_requirements / Summary | If DSGN-03 is actually in scope, Phase 10 plan is missing significant work |
| A5 | No new npm packages needed for Phase 10 | Package Legitimacy Audit | If a new package is discovered during planning, legitimacy check required |
| A6 | DE catch-up is a follow-up pass, not part of Phase 10 completion | User Constraints (D-11) | If DE parity is required in Phase 10, content workload doubles |

**If this table is empty:** All claims in this research were verified or cited — no user confirmation needed. (Not the case here — see A1-A6 above.)

## Open Questions

1. **DSGN-03 scope: are new homepage sections (stats, timeline, testimonials) in Phase 10?**
   - What we know: CONTEXT.md deferred ideas list them as "not discussed in this session; can be revisited in a future discuss-phase for Phase 10." REQUIREMENTS.md DSGN-03 lists them as a pending requirement.
   - What's unclear: Whether the planner should include DSGN-03 tasks or defer entirely.
   - Recommendation: Treat DSGN-03 as out of scope for Phase 10 planning; flag as open question for user confirmation.

2. **Exact variant color palettes and CSS token values.**
   - What we know: Variant names are light/dark/neo; exact hex values are at agent's discretion (CONTEXT.md).
   - What's unclear: Specific brand colors for each variant.
   - Recommendation: Propose palettes that meet WCAG AA 4.5:1 contrast against `--ui-bg` surfaces; get user sign-off before implementation.

3. **`experimental.viewTransition` in nuxt.config.ts.**
   - What we know: STACK.md and CONTEXT.md state `experimental.viewTransition: true` is set, but the nuxt.config.ts read this session shows `app.pageTransition` and `app.layoutTransition` without an explicit `experimental.viewTransition` key.
   - What's unclear: Whether view transitions are actually enabled.
   - Recommendation: Verify `experimental.viewTransition` in nuxt.config.ts before planning theme-switch transition behavior.

4. **Typography deviations: enforce spec scale or accept Nuxt UI defaults?**
   - What we know: Phase 09 review flagged F3 as needs_human_review — toast title 14px/500 vs spec 16/600, etc.
   - What's unclear: Whether to apply `ui` overrides or amend 10-UI-SPEC.md.
   - Recommendation: Apply `ui` overrides to match the locked spec scale (16/600 heading, 12/600 label, 400/600 button weights) unless user directs otherwise.

5. **DE catch-up timing.**
   - What we know: EN-first, DE catch-up in follow-up pass (D-11).
   - What's unclear: Whether any DE changes are needed for Phase 10 completion.
   - Recommendation: Plan EN content adjustment in Phase 10; schedule DE catch-up as a separate task/pass.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js 24 | `nuxt generate`, `pnpm import:notion` | ✓ | v24.24.0 (.nvmrc) | — |
| pnpm@11.29.0 | Package management | ✓ | 11.29.0 | — |
| Chromium (Playwright) | E2E tests, CV PDF generation | ✓ | via `pnpm exec playwright install` | — |
| `nuxt generate` | Static build verification | ✓ | Nuxt 4.7.0 | — |
| `pnpm import:notion` | Content re-import (DSGN-02) | ✓ | tsx importer/cli.ts | — |
| better-sqlite3 native build | @nuxt/content SQLite | ✓ | 12.11.1 | Requires native toolchain if prebuilds unavailable |
| sharp native build | @nuxt/image | ✓ | 0.35.6 | Requires native toolchain if prebuilds unavailable |

**Missing dependencies with no fallback:** none
**Missing dependencies with fallback:** none

## Validation Architecture

`workflow.nyquist_validation` is `true` in `.planning/config.json` (line 27), so this section is included.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 5.1.2 [VERIFIED: npm registry] + Playwright ^1.66.0 [VERIFIED: npm registry] |
| Config file | `vitest.config.ts`, `playwright.config.ts` |
| Quick run command | `pnpm vitest run tests/unit/themes.test.ts -x` (theme unit tests) / `pnpm vitest run` (full unit suite) |
| Full suite command | `pnpm test` (Vitest) + `pnpm test:e2e` (Playwright against `.output/public`) |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DSGN-01 | Build passes after `useContentSearchIndex` fix | build verification | `pnpm generate` | ❌ Wave 0 (build currently broken) |
| DSGN-01 | No chrome↔navbar overlap at 768px /de | E2E visual | `pnpm test:e2e` (navigation-and-i18n.spec.ts) | ✅ (exists, needs 768px /de coverage added) |
| DSGN-01 | No mobile toast↔dialog overlap on tour Start | E2E | `pnpm test:e2e` (discovery-tour.spec.ts) | ✅ (exists, needs overlap regression check) |
| DSGN-01 | Typography scale compliance (16/600 toast, 12/600 tooltip, 400/600 buttons) | visual regression | E2E capture + computed style check | ❌ Wave 0 (no automated typography test) |
| DSGN-02 | Notion import produces valid frontmatter | unit | `pnpm vitest run tests/importer/` | ✅ (tests/importer/*.test.ts exist) |
| DSGN-02 | PII allowlist check passes (phone off by default) | unit | `pnpm vitest run tests/assistant/pii.test.ts` | ✅ (referenced in Phase 4 gate) |
| DSGN-04 | Theme variants switch without build errors | unit + build | `pnpm vitest run tests/unit/themes.test.ts` + `pnpm generate` | ✅ (themes.test.ts exists) |
| DSGN-04 | WCAG AA contrast on variant palettes | manual | Visual inspection + contrast checker | ❌ Wave 0 (no automated contrast test) |

### Sampling Rate
- **Per task commit:** `pnpm vitest run tests/unit/themes.test.ts -x` (quick unit check)
- **Per wave merge:** `pnpm test` (full Vitest suite)
- **Phase gate:** Full suite green (`pnpm test` + `pnpm test:e2e`) before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/e2e/` coverage for 768px /de chrome↔navbar non-overlap — covers DSGN-01 D-05
- [ ] `tests/e2e/` coverage for mobile toast↔dialog overlap regression — covers DSGN-01 D-05
- [ ] Automated typography scale test (toast title 16/600, tooltip 12/600, buttons 400/600) — covers DSGN-01 D-09
- [ ] `tests/unit/themes.test.ts` extension for variant ThemeId entries — covers DSGN-04 D-01
- [ ] WCAG contrast validation step for variant palettes — covers DSGN-04 (manual, no automated tool)

## Security Domain

`security_enforcement` is `true` in `.planning/config.json` (line 52), ASVS level 1 (line 53). This section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — (no auth in this phase) |
| V3 Session Management | no | — (theme persisted in localStorage only, no session) |
| V4 Access Control | no | — (no access control changes) |
| V5 Input Validation | yes | Zod v4 `frontmatterSchema` validates all imported content frontmatter (`importer/write.ts`); i18n override files validated by override loader |
| V6 Cryptography | no | — (no cryptography in this phase) |

### Known Threat Patterns for {stack}

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| CSS injection via theme tokens | Tampering | Theme IDs validated against `PORTFOLIO_THEMES` via `isThemeId()`; arbitrary CSS values only in agent-controlled `main.css`, not user input |
| Content injection via i18n overrides | Tampering | Override loader fails loudly on unknown type/IDs; frontmatter validated with `frontmatterSchema.parse()` |
| PII leakage in adjusted content | Information Disclosure | Full PII re-review (D-12); `contact-allowlist.json` allows only email + linkedin, phone off by default |
| XSS via theme-swatch linear-gradient | Tampering | Swatch values are hard-coded hex constants in `themes.ts`, not user-controlled |

## Sources

### Primary (HIGH confidence)
- `app/utils/themes.ts:1-7,18-23,25-26,32-103` — ThemeId union, PortfolioTheme interface, PORTFOLIO_THEMES registry, DEFAULT_THEME_ID, THEME_STORAGE_KEY (read this session) [VERIFIED: in-repo file]
- `app/components/settings/ThemePicker.vue:1-82` — UPopover-based theme picker, selectTheme function, theme option rendering (read this session) [VERIFIED: in-repo file]
- `app/composables/usePortfolioTheme.ts:1-33` — usePortfolioTheme composable, setTheme with localStorage persistence (read this session) [VERIFIED: in-repo file]
- `app/composables/useContentSearchIndex.ts:82-87` — Build-breaking `await` in non-async function (read this session) [VERIFIED: in-repo file]
- `schemas/content-frontmatter.ts:1-41` — frontmatterSchema with id/title required, contact type enum (read this session) [VERIFIED: in-repo file]
- `importer/contact-allowlist.json:1-14` — PII allowlist: email + linkedin, no phone (read this session) [VERIFIED: in-repo file]
- `app/app.config.ts:19-118` — ui.colors, ui.toaster, ui.modal, ui.card, ui.badge, ui.button, ui.prose defaults (read this session) [VERIFIED: in-repo file]
- `nuxt.config.ts:1-298` — Nuxt config, modules, i18n, prerender routes, runtimeConfig (read this session) [VERIFIED: in-repo file]
- `content.config.ts:1-57` — Nuxt Content collection definitions (read this session) [VERIFIED: in-repo file]
- `package.json:1-76` — Dependency versions and scripts (read this session) [VERIFIED: in-repo file]
- `09-UI-REVIEW.md` — Phase 09 UI review findings F1-F7 with measurements (read this session) [VERIFIED: in-repo file]
- `10-UI-SPEC.md` — Phase 10 UI design contract, spacing scale, typography, color roles (read this session) [VERIFIED: in-repo file]
- `10-CONTEXT.md` — Phase 10 locked decisions D-01 through D-13 (read this session) [VERIFIED: in-repo file]
- `REQUIREMENTS.md` — DSGN-01 through DSGN-04 requirements (read this session) [VERIFIED: in-repo file]
- `.planning/config.json` — nyquist_validation: true, security_enforcement: true (read this session) [VERIFIED: in-repo file]

### Secondary (MEDIUM confidence)
- [CITED: https://ui.nuxt.com/docs/getting-started/theme/css-variables] — Nuxt UI v4 CSS variables, semantic colors (primary/secondary/success/info/warning/error/neutral), background/text/border tokens
- [CITED: https://ui.nuxt.com/docs/getting-started/theme/design-system] — Nuxt UI v4 design system, semantic color aliases, runtime configuration via app.config.ts, @theme static
- [CITED: https://tailwindcss.com/docs/theme] — Tailwind CSS 4 @theme directive, theme variable namespaces, @theme static vs inline
- [CITED: https://content.nuxt.com/docs/utils/query-collection-navigation] — Nuxt Content v3 queryCollectionNavigation API
- [CITED: https://content.nuxt.com/docs/utils/query-collection-search-sections] — Nuxt Content v3 queryCollectionSearchSections API
- [CITED: https://content.nuxt.com/docs/advanced/fulltext-search] — Nuxt Content FTS5 search, UContentSearch component
- [CITED: https://nuxt.com/docs/4.x/guide/going-further/experimental-features] — Nuxt 4 experimental viewTransition feature
- [CITED: https://aidanhibbard.dev/posts/view-transitions-in-nuxt] — Nuxt View Transitions API, prefers-reduced-motion respect
- [CITED: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum] — WCAG 2.2 SC 1.4.3: 4.5:1 normal text, 3:1 large text contrast

### Tertiary (LOW confidence)
- [ASSUMED] Variant color palette hex values (exact values at agent's discretion, not yet chosen)
- [ASSUMED] `experimental.viewTransition` presence in nuxt.config.ts (stated in STACK.md/CONTEXT.md but not observed in file read this session)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions verified via npm view and confirmed in package.json read this session
- Architecture: HIGH — based on in-repo files read this session plus official Nuxt UI v4 / Tailwind 4 / Nuxt Content v3 documentation
- Pitfalls: HIGH — based on Phase 09 UI review measurements and in-repo code inspection this session

**Research date:** 2026-12-25
**Valid until:** 30 days (stable stack; Nuxt UI v4 and Tailwind 4 are mature)
