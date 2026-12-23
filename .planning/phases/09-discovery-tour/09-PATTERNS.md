# Phase 09: Discovery Tour - Pattern Map

**Mapped:** 2026-12-23
**Files analyzed:** 13 (8 new, 5 modified)
**Analogs found:** 13 / 13

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `app/utils/discoveryTour.ts` (new) | utility | transform | `app/utils/themes.ts` | exact |
| `app/composables/useDiscoveryTour.ts` (new) | hook | event-driven | `app/composables/usePortfolioTheme.ts`, `app/composables/useImageLightbox.ts` | exact |
| `app/components/tour/Trigger.vue` (new) | component | event-driven | `app/components/settings/ThemePicker.vue`, `app/components/home/Social.vue` | exact |
| `app/components/tour/Overlay.vue` (new) | component | event-driven | `app/components/ImageLightbox.vue`, `app/plugins/error-handler.client.ts`, `app/components/layout/ScrollToTop.vue`, `app/components/settings/LanguageToggle.vue` | role-match |
| `app/app.vue` (modified) | component | request-response | `app/app.vue` | exact |
| `app/app.config.ts` (modified) | config | static-config | `app/app.config.ts` | exact |
| `app/layouts/default.vue` (modified) | component | request-response | `app/layouts/default.vue` | exact |
| `i18n/locales/en/tour.json` (new) | config | static-config | `i18n/locales/en/global.json` | exact |
| `i18n/locales/de/tour.json` (new) | config | static-config | `i18n/locales/de/global.json` | exact |
| `i18n/locales/messages.ts` (modified) | config | static-config | `i18n/locales/messages.ts` | exact |
| `playwright.config.ts` (modified) | config | static-config | `playwright.config.ts` | exact |
| `tests/unit/discoveryTour.test.ts` (new) | test | transform | `tests/unit/themes.test.ts` | exact |
| `tests/e2e/discovery-tour.spec.ts` (new) | test | event-driven | `tests/e2e/themes.spec.ts`, `tests/e2e/image-lightbox.spec.ts`, `tests/e2e/motion.spec.ts`, `tests/e2e/flag-helpers.ts` | exact |

## Pattern Assignments

### `app/utils/discoveryTour.ts` (utility, transform)

**Analog:** `app/utils/themes.ts`

**Pure constants, readonly registry & union types pattern** (`app/utils/themes.ts` lines 1-31):
```typescript
export type ThemeId
  = | 'dracula'
    | 'catppuccin-mocha'
    | 'catppuccin-macchiato'
    | 'catppuccin-frappe'
    | 'catppuccin-latte'

export const THEME_STORAGE_KEY = 'portfolio-theme'
export const DEFAULT_THEME_ID: ThemeId = 'dracula'

export const PORTFOLIO_THEMES: readonly PortfolioTheme[] = [
  // ...
] as const
```

**Storage parsing & validation pattern** (`app/utils/themes.ts` lines 104-125):
```typescript
export function isThemeId(id?: string | null): id is ThemeId {
  return PORTFOLIO_THEMES.some(theme => theme.id === id)
}

export function resolveStoredThemeId(saved?: string | null): { id: ThemeId, migrated: boolean } | null {
  if (!saved) {
    return null
  }
  if (isThemeId(saved)) {
    return { id: saved, migrated: false }
  }
  const migrated = LEGACY_THEME_MIGRATIONS.get(saved)
  if (migrated) {
    return { id: migrated, migrated: true }
  }
  return null
}
```
- Keep `app/utils/discoveryTour.ts` 100% framework-free (zero Nuxt/Vue imports) so Vitest (`environment: 'node'`) imports it directly.
- Mirror `THEME_STORAGE_KEY` (`'portfolio-theme'`) with `TOUR_STORAGE_KEY = 'portfolio-discovery-tour'`, `TOUR_INVITE_TOAST_ID = 'discovery-tour-invite'`, `TOUR_VERSION = 1`, and a `readonly` `DISCOVERY_TOUR_STEPS` registry.
- Validate `localStorage` JSON strictly in `parseTourState(raw)` (reject null, arrays, non-objects, unknown `version`, non-allowlisted `status`, non-string `updatedAt`, and prototype-polluting keys) — no `Object.assign` or spread of untrusted JSON.
- Place pure `resolveMountedSteps()` and `computeTourCardPosition()` helpers in this module for direct unit testing (no existing analog for viewport-clamping math; follow `09-RESEARCH.md`).

---

### `app/composables/useDiscoveryTour.ts` (hook, event-driven)

**Analogs:** `app/composables/usePortfolioTheme.ts` (client `localStorage` + `useState`), `app/composables/useImageLightbox.ts` (`useState` overlay lifecycle)

**Shared `useState` + safe `localStorage` pattern** (`app/composables/usePortfolioTheme.ts` lines 1-33):
```typescript
export function usePortfolioTheme() {
  const themeId = useState<ThemeId>('portfolio-theme', () => DEFAULT_THEME_ID)
  const appConfig = useAppConfig()
  const colorMode = useColorMode()

  const activeTheme = computed(() => getThemeById(themeId.value))

  function setTheme(id: ThemeId, options: { persist?: boolean } = {}) {
    const theme = getThemeById(id)
    themeId.value = theme.id
    Object.assign(appConfig.ui.colors, theme.colors)

    if (import.meta.client) {
      colorMode.preference = theme.colorMode
      document.documentElement.setAttribute('data-theme', theme.id)
      if (options.persist !== false) {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, theme.id)
        }
        catch {
          // Ignore storage errors (e.g. private browsing restrictions).
        }
      }
    }
  }

  return {
    themes: PORTFOLIO_THEMES,
    themeId,
    activeTheme,
    setTheme,
  }
}
```

**Overlay open/close `useState` + `readonly` export pattern** (`app/composables/useImageLightbox.ts` lines 6-38):
```typescript
export function useImageLightbox() {
  const activeImage = useState<LightboxImage | null>('image-lightbox-item', () => null)

  const isOpen = computed<boolean>({
    get: () => activeImage.value !== null,
    set: (value: boolean) => {
      if (!value)
        activeImage.value = null
    },
  })

  function open(item: { src: string, alt?: string }) { /* ... */ }
  function close() {
    activeImage.value = null
  }

  return {
    activeImage: readonly(activeImage),
    isOpen,
    open,
    close,
  }
}
```
- Follow Nuxt auto-import convention: no manual imports for `useState`, `computed`, `readonly`, or helpers exported from `app/utils/discoveryTour.ts`.
- Guard every `localStorage.getItem`/`setItem` call with `import.meta.client` and `try { ... } catch {}`.
- Expose shared reactive state (`isOpen`, `activeSteps`, `stepIndex`, `currentStep`, `totalSteps`) and actions (`startTour`, `nextStep`, `prevStep`, `closeTour`, `completeTour`, `markDismissed`, `shouldShowInvite`) so `<TourTrigger />` and `<TourOverlay />` stay synchronized without prop drilling.

---

### `app/components/tour/Trigger.vue` (component, event-driven)

**Analogs:** `app/components/settings/ThemePicker.vue` (sibling button styling & motion tokens), `app/components/home/Social.vue` (`UTooltip` wrapping `UButton`)

**Matching sibling button styling & icon hover motion** (`app/components/settings/ThemePicker.vue` lines 23-35):
```vue
<UButton
  data-testid="theme-picker-trigger"
  color="neutral"
  variant="subtle"
  size="sm"
  icon="lucide:palette"
  :aria-label="t('global.theme_open')"
  :title="t('global.theme_open')"
  class="group backdrop-blur-xl transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
  :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:rotate-12 motion-reduce:transition-none' }"
>
  <span class="hidden xl:inline">{{ t(`global.themes.${activeTheme.id}`) }}</span>
</UButton>
```

**`UTooltip` wrapping square `UButton` pattern** (`app/components/home/Social.vue` lines 40-59):
```vue
<UTooltip
  v-for="contact in links"
  :key="contact.type"
  :text="contact.label"
>
  <UButton
    :icon="iconByType[contact.type]"
    color="neutral"
    variant="ghost"
    size="lg"
    square
    class="transition-[transform,color,background-color] duration-200 motion-safe:hover:-translate-y-0.5 hover:text-primary motion-safe:active:scale-95 motion-reduce:transition-none"
    :aria-label="$t('global.social_go_to', { label: contact.label })"
  />
</UTooltip>
```
- Keep `<TourTrigger />` an icon-only `square` `size="sm"` `color="neutral"` `variant="subtle"` `UButton` (`icon="lucide:compass"`, `data-testid="tour-trigger"`) inside `<UTooltip :text="t('tour.trigger_tooltip')" :content="{ side: 'bottom', sideOffset: 8 }">` so it harmonizes visually with `<SettingsThemePicker />` (~28px wide) and never collides with the centered `/de` navbar at `1280px`.
- Include `:aria-label="t('tour.trigger_label')"` and `:aria-expanded="isOpen"`. Do NOT duplicate `:title` when `<UTooltip>` already supplies tooltip text (avoids double native + Reka tooltip).

---

### `app/components/tour/Overlay.vue` (component, event-driven)

**Analogs:**
- `app/plugins/error-handler.client.ts` (persistent `useToast().add()` with `duration: 0` and `actions`)
- `app/components/layout/ScrollToTop.vue` (`usePreferredReducedMotion()` scroll behavior + passive window listener cleanup)
- `app/components/settings/LanguageToggle.vue` (`Escape` keydown handling + focus restoration)
- `app/components/ImageLightbox.vue` (client-only fullscreen overlay z-index + accessible close button + motion-reduce classes)

**Persistent `useToast().add()` with actions pattern** (`app/plugins/error-handler.client.ts` lines 16, 54-71):
```typescript
const toast = useToast()

toast.add({
  id: 'fatal-app-error',
  title,
  description,
  color: 'error',
  icon: 'lucide:octagon-alert',
  duration: 0,
  actions: [
    {
      label: resolveCopy('reload'),
      icon: 'lucide:rotate-cw',
      color: 'error',
      variant: 'soft',
      onClick: () => {
        window.location.reload()
      },
    },
  ],
})
```
- For the first-visit tour invite, add `type: 'background'`, `progress: false`, and `'onUpdate:open': (open: boolean) => { if (!open && !isOpen.value) markDismissed() }` (verified in `09-RESEARCH.md` against `@nuxt/ui@4.13.3`), and watch `locale` to call `toast.update(TOUR_INVITE_TOAST_ID, ...)` when the invite is open.

**Reduced-motion scroll & passive listener lifecycle pattern** (`app/components/layout/ScrollToTop.vue` lines 3, 11-28):
```typescript
const prefersReducedMotion = usePreferredReducedMotion()

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

function scrollToTop() {
  // usePreferredReducedMotion() resolves to "reduce" | "no-preference".
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.value === 'reduce' ? 'auto' : 'smooth',
  })
}
```

**`Escape` keydown + focus restoration pattern** (`app/components/settings/LanguageToggle.vue` lines 56-62, 79-84):
```typescript
const closeMenu = () => {
  if (!open.value)
    return
  open.value = false
  startHideTimer()
  ;(triggerRef.value?.$el as HTMLElement | undefined)?.focus()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    closeMenu()
  }
}
```
- Extend for tour dialog: handle `Escape` (close + restore focus to `previousActiveElement` if `.isConnected`, else `[data-testid="tour-trigger"]`), `ArrowRight` (next step), `ArrowLeft` (previous step), and `Tab` / `Shift+Tab` focus trap within the `<UCard>` dialog.

**Overlay z-index & accessible controls pattern** (`app/components/ImageLightbox.vue` lines 38-39, 48-58):
- `ImageLightbox` sits at `z-[90]` / `z-[95]`, floating controls at `z-[60]`, `route-mask` at `z-[65]`, and `UToaster` at `z-[100]`.
- Place the teleported tour spotlight backdrop at `fixed inset-0 z-[80] overflow-hidden print:hidden` and the `<UCard variant="outline">` dialog (`role="dialog"`, `aria-modal="true"`, `<h2>` heading — never `<h1>`) at `fixed z-[85] print:hidden`.
- Never mount a `[role="status"][aria-live="polite"]` element permanently in the DOM (strict-mode conflict with `app/app.vue` line 90 and `tests/e2e/motion.spec.ts` line 513).

---

### `app/app.vue` (component, request-response — modified)

**Analog:** `app/app.vue` (self, lines 22-31)

**Current `<UApp>` root shell** (`app/app.vue` lines 22-31):
```vue
<UApp>
  <LayoutAnimatedBackground />
  <LayoutScrollToTop class="print:hidden" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <ImageLightbox />
  </ClientOnly>
```
- Update `<UApp>` to pass `:toaster="{ position: 'bottom-left', ui: { viewport: 'bottom-20 sm:bottom-4 max-w-[calc(100%-6rem)] sm:max-w-none print:hidden' } }"` so toasts occupy the bottom-left quadrant, clear the mobile bottom navbar and right-hand FABs (`CalendlyButton`, `AssistantDrawer`), never cover top-right `LanguageToggle`, and stay hidden in `@media print`.
- Keep `<div role="status" aria-live="polite" class="sr-only">` (lines 90-95) untouched.

---

### `app/app.config.ts` (config, static-config — modified)

**Analog:** `app/app.config.ts` (self, lines 29-37)

**Current `ui.toaster` vs `ui.card` `defaultVariants` convention** (`app/app.config.ts` lines 29-37):
```typescript
    toaster: {
      position: 'bottom-left',
    },
    card: {
      defaultVariants: {
        variant: 'subtle',
      },
    },
```
- Align `ui.toaster` with the `defaultVariants` structure used by `card`, `badge`, `button`, `input`, and `textarea` directly below it (`toaster: { defaultVariants: { position: 'bottom-left' } }`) so Nuxt UI v4's `useComponentProps` actually reads it.
- Note `card.defaultVariants.variant` is `'subtle'` (`bg-elevated/50`); therefore the tour `<UCard>` in `Overlay.vue` MUST explicitly set `variant="outline"` for an opaque surface over the dimmed spotlight backdrop.

---

### `app/layouts/default.vue` (component, request-response — modified)

**Analog:** `app/layouts/default.vue` (self, lines 12-25)

**Current fixed chrome & `<ClientOnly>` layout pattern** (`app/layouts/default.vue` lines 12-25):
```vue
<template>
  <div class="flex min-h-screen flex-col print:min-h-0">
    <SettingsThemePicker class="fixed left-3 top-2.5 z-[60] print:hidden" />
    <SettingsLanguageToggle class="fixed right-3 top-2.5 z-[60] print:hidden" />
    <LayoutNavbar class="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 sm:bottom-auto sm:top-0 print:hidden" />
    <ClientOnly>
      <AssistantDrawer v-if="flags['assistant-beta']" />
    </ClientOnly>
    <LayoutCalendlyButton :offset-for-assistant="Boolean(flags['assistant-beta'])" />
    <main class="portfolio-main flex-1 sm:mt-12 print:mt-0">
      <slot />
    </main>
    <LayoutFooter class="print:hidden" />
  </div>
</template>
```
- Group `<SettingsThemePicker />` and `<ClientOnly><TourTrigger /></ClientOnly>` inside `<div class="fixed left-3 top-2.5 z-[60] flex items-center gap-1.5 print:hidden">`.
- Mount `<TourOverlay />` inside the existing `<ClientOnly>` block alongside `<AssistantDrawer />` (excluded automatically from `app/error.vue` and SSR/no-JS HTML).

---

### `i18n/locales/en/tour.json` & `i18n/locales/de/tour.json` (config, static-config)

**Analogs:** `i18n/locales/en/global.json`, `i18n/locales/de/global.json`

**Key naming & nested namespace convention** (`i18n/locales/en/global.json` lines 53-76):
```json
  "theme_open": "Switch theme",
  "theme_label": "Theme",
  "themes": {
    "dracula": "Dracula",
    "catppuccin-mocha": "Catppuccin Mocha"
  },
  "errors": {
    "title": "Something went wrong",
    "reload": "Reload page"
  }
```
- Use `snake_case` keys and clean nested groups (`toast`, `controls`, `steps.{navigation,theme,language,projects,calendly,assistant}`), ICU interpolation (`{current}`, `{total}`) matching `social_go_to` (`{label}`) and `filter_more` (`{count}`), and identical key trees in both `en/tour.json` and `de/tour.json`.

---

### `i18n/locales/messages.ts` (config, static-config — modified)

**Analog:** `i18n/locales/messages.ts` (self, lines 1-38)

**Namespace import & registration pattern** (`i18n/locales/messages.ts` lines 16-38):
```typescript
import en_legal from './en/legal.json'
import de_legal from './de/legal.json'

const messages = {
  en: {
    navigation: en_navigation,
    contact: en_contact,
    global: en_global,
    writing: en_writing,
    cv: en_cv,
    legal: en_legal,
  },
  de: {
    navigation: de_navigation,
    contact: de_contact,
    global: de_global,
    writing: de_writing,
    cv: de_cv,
    legal: de_legal,
  },
}

export default messages
```
- Add `import en_tour from './en/tour.json'` and `import de_tour from './de/tour.json'` and register `tour: en_tour` / `tour: de_tour`.

---

### `playwright.config.ts` (config, static-config — modified)

**Analog:** `playwright.config.ts` (self, lines 33-53)

**Project `testMatch` scoping pattern** (`playwright.config.ts` lines 33-53):
```typescript
    {
      name: 'reduced-motion',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        reducedMotion: 'reduce',
      },
      // The reduced-motion/no-js profiles exist for the motion tracer; running the
      // JS-heavy specs under them would fail on desktop-layout assumptions.
      testMatch: /motion\.spec\.ts/,
    },
    {
      name: 'no-js',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        javaScriptEnabled: false,
      },
      testMatch: /motion\.spec\.ts/,
    },
```
- Update both `testMatch` regexes to `/(?:motion|discovery-tour)\.spec\.ts/` so `tests/e2e/discovery-tour.spec.ts` runs across all 4 projects (`desktop`, `mobile`, `reduced-motion`, `no-js`).

---

### `tests/unit/discoveryTour.test.ts` (test, transform)

**Analog:** `tests/unit/themes.test.ts`

**Imports, pure-function assertions & i18n parity pattern** (`tests/unit/themes.test.ts` lines 1-11, 70-98):
```typescript
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME_ID,
  getThemeById,
  isThemeId,
  PORTFOLIO_THEMES,
  resolveStoredThemeId,
} from '../../app/utils/themes'

const ROOT = path.resolve(import.meta.dirname, '../..')

// Prototype-pollution / malformed storage key checks (lines 70-85):
expect(resolveStoredThemeId('toString')).toBeNull()
expect(resolveStoredThemeId('constructor')).toBeNull()
expect(resolveStoredThemeId('valueOf')).toBeNull()
expect(resolveStoredThemeId('__proto__')).toBeNull()
expect(resolveStoredThemeId(null)).toBeNull()

// EN/DE i18n parity check (lines 89-98):
for (const locale of ['en', 'de'] as const) {
  const json = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'))
  expect(Object.keys(json.themes)).toEqual(expectedIds)
  for (const id of expectedIds) {
    expect(json.themes[id]).toBeTruthy()
  }
}
```
- Import directly from `../../app/utils/discoveryTour` (Vitest runs in `node` environment per `vitest.config.ts`).
- Cover: (1) `parseTourState()` & `shouldShowTourInvite()` including malformed JSON, version mismatch, prototype keys (`__proto__`, `constructor`), and valid `'dismissed'`/`'completed'` states; (2) `resolveMountedSteps()` filtering absent/zero-size targets; (3) `computeTourCardPosition()` viewport clamping across desktop (`1280x800`) and mobile (`375x812`); (4) deep EN/DE key parity across `i18n/locales/{en,de}/tour.json` and step key references.

---

### `tests/e2e/discovery-tour.spec.ts` (test, event-driven)

**Analogs:**
- `tests/e2e/themes.spec.ts` (`localStorage` init script + desktop breakpoint bounding-box non-overlap check)
- `tests/e2e/image-lightbox.spec.ts` (`getByRole('dialog')`, `Escape` dismissal, `attachPageDiagnostics`)
- `tests/e2e/motion.spec.ts` (per-project `test.skip(testInfo.project.name !== ...)` gating for `reduced-motion` and `no-js`)
- `tests/e2e/flag-helpers.ts` (`enableAssistantFlag(page)` for 6-step assistant-enabled path)
- `tests/e2e/helpers.ts` (`attachPageDiagnostics`, `assertNoHorizontalOverflow`, `switchLanguageViaToggle`)

**Project gating & diagnostics pattern** (`tests/e2e/motion.spec.ts` lines 88-107; `tests/e2e/image-lightbox.spec.ts` lines 19-21):
```typescript
import { expect, test } from '@playwright/test'
import { enableAssistantFlag } from './flag-helpers'
import { assertNoHorizontalOverflow, attachPageDiagnostics, switchLanguageViaToggle } from './helpers'

test('no-JS project renders without tour overlay or trigger', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'no-js', 'requires the javaScriptEnabled false project')
  await page.goto('/en', { waitUntil: 'networkidle' })
  // ...
})
```

**Bounding-box non-overlap across breakpoints pattern** (`tests/e2e/themes.spec.ts` lines 88-115):
```typescript
test('theme picker trigger never overlaps the centered desktop navbar with long Catppuccin labels', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'desktop viewport breakpoint check')

  await page.addInitScript(() => {
    localStorage.setItem('portfolio-theme', 'catppuccin-macchiato')
  })

  const checks: Array<{ path: string, width: number }> = [
    { path: '/en', width: 768 },
    { path: '/de', width: 768 },
    { path: '/en', width: 1024 },
    { path: '/en', width: 1280 },
    { path: '/de', width: 1024 },
    { path: '/de', width: 1280 },
  ]

  for (const { path, width } of checks) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(path, { waitUntil: 'networkidle' })

    const triggerBox = await page.getByTestId('theme-picker-trigger').boundingBox()
    const navBox = await page.locator('nav[aria-label="Primary"]').boundingBox()
    expect(triggerBox).not.toBeNull()
    expect(navBox).not.toBeNull()

    const overlapsHorizontally = triggerBox!.x < navBox!.x + navBox!.width && triggerBox!.x + triggerBox!.width > navBox!.x
    const overlapsVertically = triggerBox!.y < navBox!.y + navBox!.height && triggerBox!.y + triggerBox!.height > navBox!.y
    expect(overlapsHorizontally && overlapsVertically, `trigger overlaps navbar on ${path} at ${width}px`).toBe(false)
  }
})
```
- Guard JS-dependent tests with `test.skip(testInfo.project.name === 'no-js', ...)` so the `no-js` project runs only the no-JS degradation test.
- Use `enableAssistantFlag(page)` (from `tests/e2e/flag-helpers.ts` lines 10-58) to verify the 6-step path when `assistant-beta` is enabled.
- Use `page.emulateMedia({ media: 'print' })` to verify `tour-trigger`, active overlay, and toaster are hidden in print mode.

## Shared Patterns

### Client-Only `localStorage` Access & Error Handling
**Source:** `app/composables/usePortfolioTheme.ts` (lines 13-25)
**Apply to:** `app/composables/useDiscoveryTour.ts`, `app/components/tour/Overlay.vue`
```typescript
if (import.meta.client) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.id)
  }
  catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}
```

### Reduced-Motion Detection & CSS Motion Safety
**Source:** `app/components/layout/ScrollToTop.vue` (lines 3, 20-28, 41)
**Apply to:** `app/components/tour/Trigger.vue`, `app/components/tour/Overlay.vue`
- `usePreferredReducedMotion()` returns `'reduce' | 'no-preference'` (string union, NOT boolean).
- Always check `prefersReducedMotion.value === 'reduce'` when choosing `behavior: 'auto' : 'smooth'` for `scrollIntoView()`.
- Pair every CSS transition/hover transform with `motion-reduce:transition-none` and `motion-safe:` prefixes.

### Focus Visibility & Print Hiding Contract
**Source:** `app/assets/style/main.css` (lines 599-637), `app/layouts/default.vue` (lines 13-25)
**Apply to:** `app/components/tour/Trigger.vue`, `app/components/tour/Overlay.vue`, `app/app.vue`, `app/layouts/default.vue`
- Global `:where(a, button, ...):focus-visible` supplies a `2px solid var(--focus-ring, #ffffff)` outline with `2px` offset automatically; add `focus-inset-ring` on any focusable element inside an `overflow-hidden` ancestor.
- Apply `print:hidden` to every non-content interactive control, overlay, and toaster viewport.
- Wrap client-only interactive chrome in `<ClientOnly>` so static SSR/no-JS output stays clean with zero hydration mismatch.

### Existing Playwright DOM Invariants (Zero-Regression Contract)
**Sources:** `app/app.vue` (lines 90-95), `tests/e2e/motion.spec.ts` (lines 513-514), `tests/e2e/catalog-seo-a11y.spec.ts` (line 127), `tests/e2e/navigation-and-i18n.spec.ts` (lines 88-93), `tests/e2e/themes.spec.ts` (lines 88-115)
**Apply to:** `app/components/tour/Trigger.vue`, `app/components/tour/Overlay.vue`, `app/app.vue`, `app/layouts/default.vue`
- **Single `[role="status"][aria-live="polite"]`:** Only `app/app.vue` line 90 may carry `role="status"` when the tour is closed; use `aria-live="polite"` without `role="status"` inside `v-if="isOpen"` for step announcements.
- **Single `<h1>` per route:** Tour card heading MUST use `<h2>`.
- **Accessible names on all controls:** Every `UButton` must have visible text or `aria-label`.
- **Non-overlapping viewport zones:** Top-left (`ThemePicker` + square `TourTrigger`), top-center (`Navbar`), top-right (`LanguageToggle`), bottom-right (`CalendlyButton` / `AssistantDrawer` / `ScrollToTop`), bottom-left (`UToaster`).

### Code Style & Auto-Import Conventions
**Source:** `.github/copilot-instructions.md` (lines 54-78)
**Apply to:** All new/modified TypeScript & Vue files
- Two-space indentation, LF line endings, `<script setup lang="ts">`.
- Rely on Nuxt/Vue auto-imports (`ref`, `computed`, `watch`, `onMounted`, `onUnmounted`, `nextTick`, `useState`, `useI18n`, `useToast`, `usePreferredReducedMotion`, `app/utils/*`, `app/composables/*`) instead of unnecessary manual imports.
- Keep `notion-export/` and `my-canvas/` untouched.

## No Analog Found

Sub-components with no direct codebase analog (planner should use `09-RESEARCH.md` specifications for these parts):

| File / Responsibility | Role | Data Flow | Reason |
|-----------------------|------|-----------|--------|
| `app/utils/discoveryTour.ts` (`computeTourCardPosition`, `resolveMountedSteps`) | utility | transform | No existing viewport-clamping popover geometry or DOM-visibility step filter exists in `app/utils/`. |
| `app/components/tour/Overlay.vue` (spotlight `box-shadow` cutout, `ResizeObserver` / AOS settle loop, `Tab` focus trap inside `<Teleport to="body">`) | component | event-driven | Existing overlays (`ImageLightbox.vue`, `AssistantChatSlideover.vue`) delegate focus trapping and positioning to Reka UI `UModal`/`USlideover`; spotlight anchoring + custom `UCard` dialog focus trap are new to Phase 9. |

## Metadata

**Analog search scope:** `app/`, `i18n/`, `tests/unit/`, `tests/e2e/`, `playwright.config.ts`, `.github/copilot-instructions.md`
**Files scanned:** 25 git-tracked source/test/config files
**Pattern extraction date:** 2026-12-23
