# Catppuccin Themes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep Dracula as the default theme and replace `emerald`, `nord`, `sunset`, and `daylight` with the four official Catppuccin flavors (`catppuccin-mocha`, `catppuccin-macchiato`, `catppuccin-frappe`, `catppuccin-latte`), including authentic surfaces, distinct primary accents, unique aurora backgrounds, i18n labels, legacy `localStorage` migration, and E2E coverage.

**Architecture:** Extend the existing Nuxt UI v4 + Tailwind v4 theme system (`app/utils/themes.ts` registry → `app/composables/usePortfolioTheme.ts` + `app/plugins/theme.client.ts` runtime switcher → `app/assets/style/main.css` `@theme static` scales & `html[data-theme]` surface tokens → `app/components/layout/AnimatedBackground.vue` aurora tokens). No new npm dependencies are introduced.

**Tech Stack:** Nuxt 4, `@nuxt/ui` v4, Tailwind CSS v4, `@nuxtjs/i18n`, Vitest, Playwright.

**Spec:** [docs/superpowers/specs/2026-12-22-catppuccin-themes-design.md](../../specs/2026-12-22-catppuccin-themes-design.md)

## Global Constraints

- Default theme remains `dracula` (`#bd93f9` primary, dark mode).
- Exact 5 themes in order: `dracula`, `catppuccin-mocha`, `catppuccin-macchiato`, `catppuccin-frappe`, `catppuccin-latte`.
- No new npm dependencies.
- Every theme's `--font-muted` and `--font-placeholder` against `--bg-card` must be `#rrggbb` hex with WCAG AA contrast ratio ≥ 4.5:1.
- Every theme must define a unique `--theme-aurora-1` value in `AnimatedBackground.vue`.
- `@media print` and `@media (prefers-reduced-motion: reduce)` rules remain intact.
- Playwright serves `.output/public` via `scripts/serve-static.mjs`, so `pnpm generate` must run before `pnpm test:e2e`.

## Review Focus

1. Returning visitor has legacy `localStorage['portfolio-theme'] === 'daylight'` — must migrate cleanly to `catppuccin-latte` (light mode) and persist the migrated ID rather than resetting to dark `dracula` (pinned in Task 1 unit test + Task 3 E2E test).
2. Returning visitor has removed dark theme ID (`'emerald'`, `'nord'`, `'sunset'`) or garbage string in `localStorage` — must safely fall back to `dracula` in dark mode without throwing (pinned in Task 1 unit test).
3. Light mode selector cascade (`html.light` vs `html[data-theme="catppuccin-latte"]`) — switching between dark flavors and `catppuccin-latte` and back to `dracula` must cleanly apply Latte's `#eff1f5` surface and restore dark surfaces without leftover light tokens (pinned in Task 2 CSS test + Task 3 E2E test).
4. Nuxt UI `primary` color scale mapping (`400` in dark mode, `500` in light mode) — each Catppuccin flavor must resolve to its distinct official Catppuccin accent color rather than falling back to neutral gray or matching another flavor (pinned in Task 1 unit test + Task 3 E2E test).
5. Long display label (`"Catppuccin Macchiato"`) inside `ThemePicker.vue` popover — popover width (`w-60`) must prevent awkward wrapping alongside swatch, mode icon, and checkmark (pinned in Task 2 + Task 3 E2E verification on desktop and mobile).

---

### Task 1: Update Theme Registry & Legacy `localStorage` Migration

**Files:**
- Modify: `app/utils/themes.ts`
- Modify: `app/plugins/theme.client.ts`
- Create: `tests/unit/themes.test.ts`

**Interfaces:**
- Consumes: Nuxt auto-imports in `app/plugins/theme.client.ts` (`usePortfolioTheme`, `THEME_STORAGE_KEY`, `DEFAULT_THEME_ID`, `resolveStoredThemeId`).
- Produces:
  - `export type ThemeId = 'dracula' | 'catppuccin-mocha' | 'catppuccin-macchiato' | 'catppuccin-frappe' | 'catppuccin-latte'`
  - `export const PORTFOLIO_THEMES: readonly PortfolioTheme[]`
  - `export function isThemeId(id?: string | null): id is ThemeId`
  - `export function getThemeById(id?: string | null): PortfolioTheme`
  - `export function resolveStoredThemeId(saved?: string | null): { id: ThemeId, migrated: boolean } | null`

- [ ] **Step 1: Write failing unit tests in `tests/unit/themes.test.ts`**

```ts
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME_ID,
  getThemeById,
  isThemeId,
  PORTFOLIO_THEMES,
  resolveStoredThemeId,
} from '../../app/utils/themes'

describe('portfolio themes registry', () => {
  it('keeps dracula as default and exposes the 4 Catppuccin flavors', () => {
    expect(DEFAULT_THEME_ID).toBe('dracula')
    expect(PORTFOLIO_THEMES.map(t => t.id)).toEqual([
      'dracula',
      'catppuccin-mocha',
      'catppuccin-macchiato',
      'catppuccin-frappe',
      'catppuccin-latte',
    ])
  })

  it('assigns distinct Nuxt UI primary palettes and expected color modes', () => {
    const byId = Object.fromEntries(PORTFOLIO_THEMES.map(t => [t.id, t]))
    expect(byId['dracula']?.colorMode).toBe('dark')
    expect(byId['catppuccin-mocha']?.colorMode).toBe('dark')
    expect(byId['catppuccin-macchiato']?.colorMode).toBe('dark')
    expect(byId['catppuccin-frappe']?.colorMode).toBe('dark')
    expect(byId['catppuccin-latte']?.colorMode).toBe('light')

    const primaries = PORTFOLIO_THEMES.map(t => t.colors.primary)
    expect(primaries).toEqual([
      'dracula',
      'ctp-mocha',
      'ctp-macchiato',
      'ctp-frappe',
      'ctp-latte',
    ])
  })

  it('migrates legacy daylight storage key to catppuccin-latte and rejects removed/unknown keys', () => {
    expect(resolveStoredThemeId('daylight')).toEqual({ id: 'catppuccin-latte', migrated: true })
    expect(resolveStoredThemeId('catppuccin-mocha')).toEqual({ id: 'catppuccin-mocha', migrated: false })
    expect(resolveStoredThemeId('dracula')).toEqual({ id: 'dracula', migrated: false })
    expect(resolveStoredThemeId('emerald')).toBeNull()
    expect(resolveStoredThemeId('nord')).toBeNull()
    expect(resolveStoredThemeId('sunset')).toBeNull()
    expect(resolveStoredThemeId('unknown')).toBeNull()
    expect(resolveStoredThemeId(null)).toBeNull()
    expect(isThemeId('daylight')).toBe(false)
    expect(getThemeById('unknown').id).toBe('dracula')
  })
})
```

- [ ] **Step 2: Run unit test to verify it fails**

Run: `pnpm test tests/unit/themes.test.ts`
Expected: FAIL (`resolveStoredThemeId` missing and `PORTFOLIO_THEMES` still lists `emerald`/`nord`/`sunset`/`daylight`).

- [ ] **Step 3: Update `app/utils/themes.ts` and `app/plugins/theme.client.ts`**

In `app/utils/themes.ts`:
- Update `ThemeId` to `'dracula' | 'catppuccin-mocha' | 'catppuccin-macchiato' | 'catppuccin-frappe' | 'catppuccin-latte'`.
- Replace `emerald`, `nord`, `sunset`, `daylight` entries in `PORTFOLIO_THEMES` with:
  - `catppuccin-mocha`: `colorMode: 'dark'`, `colors: { primary: 'ctp-mocha', secondary: 'pink', success: 'green', info: 'sky', warning: 'amber', error: 'rose', neutral: 'slate' }`, `swatches: ['#cba6f7', '#f5c2e7']`
  - `catppuccin-macchiato`: `colorMode: 'dark'`, `colors: { primary: 'ctp-macchiato', secondary: 'teal', success: 'green', info: 'sky', warning: 'amber', error: 'rose', neutral: 'slate' }`, `swatches: ['#8aadf4', '#8bd5ca']`
  - `catppuccin-frappe`: `colorMode: 'dark'`, `colors: { primary: 'ctp-frappe', secondary: 'rose', success: 'green', info: 'sky', warning: 'amber', error: 'red', neutral: 'slate' }`, `swatches: ['#ef9f76', '#eebebe']`
  - `catppuccin-latte`: `colorMode: 'light'`, `colors: { primary: 'ctp-latte', secondary: 'indigo', success: 'green', info: 'sky', warning: 'amber', error: 'rose', neutral: 'slate' }`, `swatches: ['#8839ef', '#7287fd']`
- Export `resolveStoredThemeId(saved?: string | null): { id: ThemeId, migrated: boolean } | null` mapping `'daylight'` → `{ id: 'catppuccin-latte', migrated: true }`, valid `ThemeId` → `{ id: saved, migrated: false }`, and anything else → `null`.

In `app/plugins/theme.client.ts`:
- Resolve `saved` with `resolveStoredThemeId(saved)`.
- If resolved, call `setTheme(resolved.id, { persist: resolved.migrated })`.
- Otherwise, if `saved` was non-null (stale/removed ID), call `setTheme(DEFAULT_THEME_ID, { persist: false })`; if `saved` was null, set `data-theme` to `themeId.value`.

- [ ] **Step 4: Run unit test to verify it passes**

Run: `pnpm test tests/unit/themes.test.ts`
Expected: PASS (3/3 tests).

---

### Task 2: Catppuccin CSS Palettes, Aurora Backgrounds, Picker Width & i18n Labels

**Files:**
- Modify: `app/assets/style/main.css`
- Modify: `app/components/layout/AnimatedBackground.vue`
- Modify: `app/components/settings/ThemePicker.vue`
- Modify: `i18n/locales/en/global.json`
- Modify: `i18n/locales/de/global.json`
- Test: `tests/unit/themes.test.ts`

**Interfaces:**
- Consumes: `ThemeId` values and `colors.primary` names (`ctp-mocha`, `ctp-macchiato`, `ctp-frappe`, `ctp-latte`) from Task 1.
- Produces: CSS `@theme static` scales (`--color-ctp-{mocha,macchiato,frappe,latte}-{50..950}`), `html[data-theme="..."]` surface/text/spotlight blocks, unique `--theme-aurora-1/2/3` blocks in `AnimatedBackground.vue`, `w-60` popover panel in `ThemePicker.vue`, and `global.themes.*` keys in `en`/`de` locale files.

- [ ] **Step 1: Add failing unit tests in `tests/unit/themes.test.ts` for i18n parity, CSS token contrast, and unique aurora definitions**

Add tests reading `i18n/locales/en/global.json`, `i18n/locales/de/global.json`, `app/assets/style/main.css`, and `app/components/layout/AnimatedBackground.vue` to assert:
- Both `en` and `de` `global.themes` keys exactly match `PORTFOLIO_THEMES.map(t => t.id)`.
- Every theme in `PORTFOLIO_THEMES` has a `html[data-theme="<id>"]` block in `main.css` whose `--font-muted` and `--font-placeholder` against `--bg-card` are `#rrggbb` hex values with WCAG contrast ratio ≥ 4.5.
- Every theme's `colors.primary` has a `--color-<primary>-400` and `--color-<primary>-500` definition in `main.css`.
- Every theme has a distinct `--theme-aurora-1` rule in `AnimatedBackground.vue`.

- [ ] **Step 2: Run unit test to verify the new assertions fail**

Run: `pnpm test tests/unit/themes.test.ts`
Expected: FAIL on missing Catppuccin i18n keys, CSS blocks, and aurora tokens.

- [ ] **Step 3: Implement Catppuccin CSS palettes, aurora tokens, picker width, and i18n labels**

1. **`app/assets/style/main.css`**:
   - In `@theme static`, keep `--color-dracula-50..950`, remove `--color-nord-*`, and add full `50..950` shade scales for:
     - `--color-ctp-mocha-*` anchored at `400: #cba6f7` (Mocha Mauve), `500: #b48ef0`
     - `--color-ctp-macchiato-*` anchored at `400: #8aadf4` (Macchiato Blue), `500: #6e95eb`
     - `--color-ctp-frappe-*` anchored at `400: #ef9f76` (Frappé Peach), `500: #e58352`
     - `--color-ctp-latte-*` anchored at `400: #a45ff5`, `500: #8839ef` (Latte Mauve)
   - Replace `emerald`, `nord`, `sunset`, `daylight` blocks with authentic Catppuccin surface blocks:
     - `html[data-theme="catppuccin-mocha"]`: `--ui-bg: #1e1e2e` (Base), `--ui-bg-muted/elevated: #181825` (Mantle), `--ui-bg-accented: #313244` (Surface0), `--ui-border: #45475a` (Surface1), `--ui-border-muted: #313244`, `--ui-border-accented: #585b70` (Surface2), `--ui-text: #cdd6f4` (Text), `--ui-text-toned: #bac2de` (Subtext1), `--ui-text-muted: #a6adc8` (Subtext0), `--ui-text-dimmed: #9399b2` (Overlay2), `--ui-text-highlighted: #ffffff`, `--ui-text-inverted: #11111b` (Crust), `--bg-card: #181825`, `--font-muted: #a6adc8`, `--font-placeholder: #a6adc8`, plus Mocha Mauve/Pink spotlight & hero tokens.
     - `html[data-theme="catppuccin-macchiato"]`: `--ui-bg: #24273a` (Base), `--ui-bg-muted/elevated: #1e2030` (Mantle), `--ui-bg-accented: #363a4f` (Surface0), `--ui-border: #494d64` (Surface1), `--ui-border-muted: #363a4f`, `--ui-border-accented: #5b6078` (Surface2), `--ui-text: #cad3f5`, `--ui-text-toned: #b8c0e0`, `--ui-text-muted: #a5adcb`, `--ui-text-dimmed: #939ab7`, `--ui-text-highlighted: #ffffff`, `--ui-text-inverted: #181926` (Crust), `--bg-card: #1e2030`, `--font-muted: #a5adcb`, `--font-placeholder: #a5adcb`, plus Macchiato Blue/Teal spotlight & hero tokens.
     - `html[data-theme="catppuccin-frappe"]`: `--ui-bg: #303446` (Base), `--ui-bg-muted/elevated: #292c3c` (Mantle), `--ui-bg-accented: #414559` (Surface0), `--ui-border: #51576d` (Surface1), `--ui-border-muted: #414559`, `--ui-border-accented: #626880` (Surface2), `--ui-text: #c6d0f5`, `--ui-text-toned: #b5bfe2`, `--ui-text-muted: #a5adce`, `--ui-text-dimmed: #949cbb`, `--ui-text-highlighted: #ffffff`, `--ui-text-inverted: #232634` (Crust), `--bg-card: #292c3c`, `--font-muted: #a5adce`, `--font-placeholder: #a5adce`, plus Frappé Peach/Flamingo spotlight & hero tokens.
     - `html.light, html[data-theme="catppuccin-latte"]`: `--ui-bg: #eff1f5` (Base), `--ui-bg-muted: #e6e9ef` (Mantle), `--ui-bg-elevated: #ffffff`, `--ui-bg-accented: #dce0e8` (Crust), `--ui-border: #ccd0da` (Surface0), `--ui-border-muted: #dce0e8`, `--ui-border-accented: #bcc0cc` (Surface1), `--ui-text: #4c4f69` (Text), `--ui-text-toned: #5c5f77` (Subtext1), `--ui-text-muted: #5c5f77`, `--ui-text-dimmed: #6c6f85` (Subtext0), `--ui-text-highlighted: #4c4f69`, `--ui-text-inverted: #ffffff`, `--focus-ring: #4c4f69`, `--bg-card: #e6e9ef`, `--font-muted: #5c5f77`, `--font-placeholder: #5c5f77`, plus Latte Mauve/Lavender spotlight & hero tokens (`--theme-heading-shadow: none`).
2. **`app/components/layout/AnimatedBackground.vue`**:
   - Replace `emerald`, `nord`, `sunset`, `daylight` blocks with unique Catppuccin aurora blocks:
     - `catppuccin-mocha`: Mauve `rgb(203 166 247 / 0.44)`, Pink `rgb(245 194 231 / 0.36)`, Sapphire `rgb(116 199 236 / 0.34)`, opacity `0.55`
     - `catppuccin-macchiato`: Blue `rgb(138 173 244 / 0.44)`, Teal `rgb(139 213 202 / 0.38)`, Mauve `rgb(198 160 246 / 0.34)`, opacity `0.55`
     - `catppuccin-frappe`: Peach `rgb(239 159 118 / 0.42)`, Flamingo `rgb(238 190 190 / 0.36)`, Lavender `rgb(186 187 241 / 0.34)`, opacity `0.55`
     - `html.light, html[data-theme="catppuccin-latte"]`: Mauve `rgb(136 57 239 / 0.2)`, Lavender `rgb(114 135 253 / 0.22)`, Flamingo `rgb(221 120 120 / 0.18)`, opacity `0.6`
3. **`app/components/settings/ThemePicker.vue`**:
   - Update panel container width class from `w-52` to `w-60`.
4. **`i18n/locales/en/global.json` & `i18n/locales/de/global.json`**:
   - Replace `themes` map in both files with:
     ```json
     "dracula": "Dracula",
     "catppuccin-mocha": "Catppuccin Mocha",
     "catppuccin-macchiato": "Catppuccin Macchiato",
     "catppuccin-frappe": "Catppuccin Frappé",
     "catppuccin-latte": "Catppuccin Latte"
     ```

- [ ] **Step 4: Run unit tests, lint, and typecheck**

Run: `pnpm test tests/unit/themes.test.ts && ./node_modules/.bin/eslint app/utils/themes.ts app/plugins/theme.client.ts app/components/settings/ThemePicker.vue app/components/layout/AnimatedBackground.vue tests/unit/themes.test.ts && ./node_modules/.bin/tsc --noEmit`
Expected: PASS with 0 errors.

---

### Task 3: Rebuild Static Output & Update E2E Suites

**Files:**
- Modify: `tests/e2e/themes.spec.ts`
- Modify: `tests/e2e/background.spec.ts`

**Interfaces:**
- Consumes: All 5 theme IDs, `data-testid="theme-option-<id>"` buttons, `localStorage` key `'portfolio-theme'`, and rebuilt `.output/public`.

- [ ] **Step 1: Update `tests/e2e/background.spec.ts` and `tests/e2e/themes.spec.ts`**

1. In `tests/e2e/background.spec.ts`:
   - Update `THEMES` to `['dracula', 'catppuccin-mocha', 'catppuccin-macchiato', 'catppuccin-frappe', 'catppuccin-latte'] as const`.
   - Wait for `await expect(option).toBeHidden()` in `selectTheme`.
2. In `tests/e2e/themes.spec.ts`:
   - Update `selectTheme` union type to `'dracula' | 'catppuccin-mocha' | 'catppuccin-macchiato' | 'catppuccin-frappe' | 'catppuccin-latte'`.
   - Walk through switching `dracula` → `catppuccin-mocha` (CTA primary color changes, stays dark) → `catppuccin-macchiato` (CTA primary color and body surface change) → `catppuccin-frappe` (CTA primary color differs from both Mocha and Macchiato) → `catppuccin-latte` (switches to `light` class, body surface changes, persists across `page.reload()`) → `dracula` (restores dark mode).
   - Add a second test verifying legacy `localStorage.setItem('portfolio-theme', 'daylight')` before navigation migrates cleanly to `data-theme="catppuccin-latte"`, `light` class, and updates `localStorage.getItem('portfolio-theme')` to `'catppuccin-latte'`.

- [ ] **Step 2: Regenerate static site output**

Run: `pnpm generate`
Expected: Exit 0, updated `.output/public` generated cleanly.

- [ ] **Step 3: Run full verification suite (unit, lint, typecheck, stress E2E, full E2E)**

Run:
- `pnpm test`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm exec playwright test tests/e2e/themes.spec.ts tests/e2e/background.spec.ts --repeat-each=5`
- `pnpm test:e2e`

Expected: All unit tests pass, 0 lint/type errors, 0 Playwright failures across desktop and mobile.
