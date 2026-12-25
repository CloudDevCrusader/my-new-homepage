# Phase 10: Design Refresh & Content - Pattern Map

**Mapped:** 2026-12-25
**Files classified:** 24
**Analogs found:** 23 / 24

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `app/components/settings/ThemePicker.vue` | component | request-response | itself (existing theme option loop) | exact |
| `app/utils/themes.ts` | config | CRUD | itself (PORTFOLIO_THEMES array) | exact |
| `app/composables/usePortfolioTheme.ts` | composable | request-response | itself | exact |
| `app/composables/useContentSearchIndex.ts` | composable/service | CRUD | itself | exact |
| `app/layouts/default.vue` | layout | request-response | itself (chrome group pattern) | exact |
| `app/components/layout/Navbar.vue` | component | request-response | itself | exact |
| `app/components/layout/CommandPalette.vue` | component | request-response | itself | exact |
| `app/components/layout/ContentSearch.vue` | component | request-response | itself | exact |
| `app/components/layout/Footer.vue` | component | request-response | itself | exact |
| `app/components/content/Home.vue` | component | CRUD | itself | exact |
| `app/components/content/About.vue` | component | CRUD | `app/components/content/Home.vue` | role-match |
| `app/components/content/Contact.vue` | component | CRUD | `app/components/content/Home.vue` | role-match |
| `app/components/content/Experiences.vue` | component | CRUD | `app/components/content/Home.vue` | role-match |
| `app/pages/cv.vue` | page | CRUD | itself | exact |
| `app/pages/experience.vue` | page | CRUD | `app/pages/cv.vue` | role-match |
| `app/pages/works/index.vue` | page | CRUD | `app/pages/cv.vue` | role-match |
| `app/pages/writing/index.vue` | page | CRUD | `app/pages/cv.vue` | role-match |
| `app/pages/[...slug].vue` | page | CRUD | `app/pages/cv.vue` | role-match |
| `app/plugins/theme.client.ts` | plugin | request-response | itself | exact |
| `app/app.config.ts` | config | config | itself | exact |
| `app/assets/style/main.css` | config/style | config | itself | exact |
| `schemas/content-frontmatter.ts` | schema | CRUD | itself | exact |
| `importer/overrides/de/` | config/data | file-I/O | No existing analog | none |
| `importer/contact-allowlist.json` | config/data | file-I/O | itself | exact |
| `i18n/locales/{en,de}/*.json` | config/data | file-I/O | existing locale JSON files | exact |

**Deferred (out of scope per 10-CONTEXT.md deferred ideas):**
- `app/components/home/` — New section components (DSGN-03, deferred)
- New homepage sections (stats, timeline, testimonials) — deferred

---

## Pattern Assignments

### `app/components/settings/ThemePicker.vue` (component, request-response)

**Analog:** itself — existing theme option loop (lines 44-77)

**Imports pattern** (lines 1-5):
```typescript
<script setup lang="ts">
import type { ThemeId } from '~/utils/themes'

const { t } = useI18n()
const { themes, activeTheme, setTheme } = usePortfolioTheme()
</script>
```

**Core pattern — theme option rendering** (lines 44-77):
```vue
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

**Auth/guard pattern** (lines 7-13):
```typescript
const open = ref(false)

function selectTheme(id: ThemeId, close?: () => void) {
  setTheme(id)
  open.value = false
  close?.()
}
```

**Key takeaway:** Variant theme options are rendered via `v-for="theme in themes"` — adding entries to `PORTFOLIO_THEMES` automatically adds them to the picker. No structural change needed, just extend the themes array.

---

### `app/utils/themes.ts` (config, CRUD)

**Analog:** itself — `PORTFOLIO_THEMES` registry and `ThemeId` union type

**Imports/Type pattern** (lines 1-26):
```typescript
export type ThemeId
  = | 'dracula'
    | 'catppuccin-mocha'
    | 'catppuccin-macchiato'
    | 'catppuccin-frappe'
    | 'catppuccin-latte'

export interface PortfolioThemeColors {
  primary: string
  secondary: string
  success: string
  info: string
  warning: string
  error: string
  neutral: string
}

export interface PortfolioTheme {
  id: ThemeId
  colorMode: 'dark' | 'light'
  colors: PortfolioThemeColors
  swatches: [string, string]
}

export const THEME_STORAGE_KEY = 'portfolio-theme'
export const DEFAULT_THEME_ID: ThemeId = 'dracula'
```

**Core pattern — theme registry entries** (lines 32-103):
```typescript
export const PORTFOLIO_THEMES: readonly PortfolioTheme[] = [
  {
    id: 'dracula',
    colorMode: 'dark',
    colors: {
      primary: 'dracula',
      secondary: 'pink',
      success: 'green',
      info: 'cyan',
      warning: 'orange',
      error: 'red',
      neutral: 'slate',
    },
    swatches: ['#bd93f9', '#ff79c6'],
  },
  // ... catppuccin-* entries ...
  {
    id: 'catppuccin-latte',
    colorMode: 'light',
    colors: {
      primary: 'ctp-latte',
      secondary: 'indigo',
      success: 'green',
      info: 'sky',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    swatches: ['#8839ef', '#7287fd'],
  },
] as const
```

**Validation helper** (lines 105-125):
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

export function getThemeById(id?: string | null): PortfolioTheme {
  return PORTFOLIO_THEMES.find(theme => theme.id === id) ?? PORTFOLIO_THEMES[0]!
}
```

**Key takeaway:** To add variants (light/dark/neo): (1) add `'light' | 'dark' | 'neo'` to `ThemeId` union (lines 1-7), (2) push new entries to `PORTFOLIO_THEMES` (lines 32-103), (3) `DEFAULT_THEME_ID` stays `'dracula'` (D-03 opt-in only).

---

### `app/composables/usePortfolioTheme.ts` (composable, request-response)

**Analog:** itself — `setTheme` with localStorage persistence

**Full composable** (lines 1-33):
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

**Key takeaway:** `setTheme` updates `appConfig.ui.colors` (which drives Nuxt UI v4 semantic tokens), sets `data-theme` attribute on `<html>`, and persists to localStorage. Variant themes work automatically once added to `PORTFOLIO_THEMES`.

---

### `app/composables/useContentSearchIndex.ts` (composable/service, CRUD)

**Analog:** itself — contains the build-breaking `await` (D-05)

**Broken pattern** (lines 82-87):
```typescript
export function useContentSearchIndex() {
  const { locale, t } = useI18n()
  const localePath = useLocalePath()

  const { data } = useAsyncData(
    () => `content-search-index-${locale.value}`,
    async () => { ... },
    { watch: [locale] },
  )
```

**Fix pattern** — make the function `async`:
```typescript
export async function useContentSearchIndex() {
  const { data } = await useAsyncData(
    () => `content-search-index-${locale.value}`,
    async () => { ... },
    { watch: [locale] },
  )
```

**CRUD query pattern** — `queryCollectionSearchSections` + `queryCollectionNavigation` (lines 110-111):
```typescript
const [
  contentNav,
  contentSections,
  projectSections,
  experienceSections,
  skillsSections,
  educationSections,
  certificationsSections,
] = await Promise.all([
  queryCollectionNavigation(contentCollection),
  queryCollectionSearchSections(contentCollection) as unknown as Promise<ContentSearchSection[]>,
  querySectionsWithFallback<ContentSearchSection>('project', safeLocale, ['kind']),
  querySectionsWithFallback<ContentSearchSection>('experience', safeLocale),
  querySectionsWithFallback<ContentSearchSection>('skills', safeLocale),
  querySectionsWithFallback<ContentSearchSection>('education', safeLocale),
  querySectionsWithFallback<ContentSearchSection>('certifications', safeLocale),
])
```

**EN fallback pattern** (lines 52-75):
```typescript
async function querySectionsWithFallback<T extends ContentSearchSection>(
  type: ImportedSearchType,
  safeLocale: 'en' | 'de',
  extraFields?: string[],
): Promise<T[]> {
  const opts = extraFields ? { extraFields } as never : undefined
  const enCollection = `${type}_en` as keyof Collections
  const enSections = await (
    queryCollectionSearchSections(enCollection, opts) as unknown as Promise<T[]>
  )

  if (safeLocale === 'en')
    return enSections

  const deCollection = `${type}_de` as keyof Collections
  const deSections = await (
    queryCollectionSearchSections(deCollection, opts) as unknown as Promise<T[]>
  )
  const dePaths = new Set(deSections.map(section => basePathOf(section.id)))
  return [
    ...deSections,
    ...enSections.filter(section => !dePaths.has(basePathOf(section.id))),
  ]
}
```

---

### `app/layouts/default.vue` (layout, request-response)

**Analog:** itself — chrome group + navbar composition

**Chrome group pattern** (lines 14-23):
```html
<div class="fixed left-3 top-2.5 z-[60] flex items-center gap-2 print:hidden">
  <SettingsThemePicker />
  <LayoutContentSearch />
  <LayoutCommandPalette />
  <ClientOnly>
    <TourTrigger v-if="flags['discovery-tour']" />
  </ClientOnly>
</div>
<SettingsLanguageToggle class="fixed right-3 top-2.5 z-[60] print:hidden" />
<LayoutNavbar class="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 sm:bottom-auto sm:top-0 print:hidden" />
```

**SEO head pattern** (lines 2-10):
```typescript
<script setup lang="ts">
const i18nHead = useLocaleHead({ seo: true })
const flags = await useFeatureFlags()

useHead(() => ({
  htmlAttrs: i18nHead.value.htmlAttrs,
  link: i18nHead.value.link,
  meta: i18nHead.value.meta,
}))
</script>
```

**Feature flag gating** (lines 3-4, 19-20, 24-31):
```typescript
const flags = await useFeatureFlags()
// ...
<ClientOnly>
  <TourTrigger v-if="flags['discovery-tour']" />
</ClientOnly>
// ...
<ClientOnly>
  <AssistantDrawer v-if="flags['assistant-beta']" />
</ClientOnly>
```

**Key takeaway:** Chrome↔navbar collision at 768px is caused by the fixed top-left chrome group (`z-[60]`) overlapping the bottom navbar (`z-50`). Fix requires either collapsing chrome triggers below `md`/`lg` breakpoints, relocating `TourTrigger` into the navbar, or guaranteeing chrome-right ≤ nav-left at 768px on /de.

---

### `app/components/layout/Navbar.vue` (component, request-response)

**Analog:** itself — pill-shaped nav with active states

**Script pattern** (lines 1-53):
```typescript
<script setup lang="ts">
const navigation = getNavigation('home') as Record<string, Navigation>

const route = useRoute()
const localePath = useLocalePath()
const { t } = useI18n()
const { profile, global: globalConfig } = useAppConfig()
// ...
function isActive(to: string) {
  const target = localePath(to)
  if (to === '/')
    return route.path === target
  if (to === '/experience') {
    // ... sub-route matching
  }
  return route.path === target || route.path.startsWith(`${target}/`)
}
</script>
```

**Template pattern** (lines 56-153):
```vue
<div class="my-2 flex w-max max-w-full items-center justify-center px-2 pb-[env(safe-area-inset-bottom)] sm:px-3 sm:pb-0">
  <header
    class="nav-shell group/nav relative flex max-w-full items-center rounded-full border transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none"
    :class="isScrolled
      ? 'border-accented/90 bg-default/90 shadow-xl shadow-black/25 backdrop-blur-xl'
      : 'border-default/80 bg-default/75 shadow-lg shadow-black/15 backdrop-blur-xl'"
  >
    <nav
      aria-label="Primary"
      class="relative z-10 flex h-12 max-w-full items-center justify-center gap-0.5 px-1.5 py-1 transition-[height,padding,gap] duration-300 ease-out motion-reduce:transition-none sm:h-11 sm:gap-1 sm:px-2"
    >
      <NuxtLink
        v-for="item in navigation"
        :key="item.key"
        :to="localePath(item.to)"
        class="relative flex items-center gap-1.5 rounded-full border px-2 py-1.5 focus-inset-ring transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out motion-reduce:transition-none sm:px-3"
      >
        <UIcon :name="item.icon" class="size-4 shrink-0" />
        <span class="hidden text-xs font-medium lg:inline">{{ t(`navigation.${item.key}`) }}</span>
      </NuxtLink>
    </nav>
  </header>
</div>
```

**Scoped CSS pattern** (lines 155-184):
```css
.nav-item-active {
  border-color: color-mix(in srgb, var(--ui-primary) 55%, transparent);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-primary) 22%, var(--ui-bg-elevated)),
    color-mix(in srgb, var(--ui-primary) 10%, var(--ui-bg-elevated))
  );
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ui-primary) 35%, transparent),
    0 0 16px -2px color-mix(in srgb, var(--ui-primary) 60%, transparent);
}
```

**Key takeaway:** Navbar uses semantic tokens (`bg-default`, `text-primary`, `border-accented`) and `color-mix()` for active states. Collision fix may involve moving `TourTrigger` into this navbar or adjusting breakpoints.

---

### `app/components/layout/CommandPalette.vue` (component, request-response)

**Analog:** itself — UModal-based palette with Fuse.js search

**Imports pattern** (lines 1-14):
```typescript
<script setup lang="ts">
import type { LocaleObject } from 'vue-i18n'
import type { ContentSearchSection } from '~/composables/useContentSearchIndex'
import type { PortfolioTheme } from '~/utils/themes'
import Fuse from 'fuse.js'
import { computed, nextTick, onMounted, onUnmounted, ref, unref, watch } from 'vue'

const { t, locale: currentLocale, locales: rawLocales, setLocaleCookie } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const { startTour } = useDiscoveryTour()
const { themes, activeTheme, setTheme } = usePortfolioTheme()
const toast = useToast()

const flags = await useFeatureFlags()
const { files: pageFiles } = useContentSearchIndex()
</script>
```

**Toast pattern** (lines 81-87):
```typescript
toast.add({
  title: t('global.command_palette.help_title'),
  description: t('global.command_palette.help_description'),
  timeout: 5000,
  icon: 'lucide:help-circle',
})
```

**Theme command pattern** (lines 106-121):
```typescript
function buildThemeCommand(theme: PortfolioTheme): Command {
  const active = activeTheme.id === theme.id
  return {
    id: `theme-${theme.id}`,
    label: t(`global.themes.${theme.id}`),
    hint: active
      ? t('global.command_palette.theme_active')
      : t('global.command_palette.theme_hint'),
    icon: theme.colorMode === 'light' ? 'lucide:sun' : 'lucide:moon',
    active,
    run: () => {
      setTheme(theme.id)
      closePalette()
    },
  }
}
```

**Toast↔dialog overlap guard** (lines 27-37):
```typescript
function openPalette() {
  open.value = true
  nextTick(() => {
    inputRef.value?.inputRef?.focus()
  })
}

function closePalette() {
  open.value = false
  query.value = ''
}
```

**Key takeaway:** The command palette demonstrates the toast/dialog sequencing pattern (dismiss + `nextTick` before opening) and the theme command pattern that auto-discovers variants from `PORTFOLIO_THEMES`.

---

### `app/components/layout/ContentSearch.vue` (component, request-response)

**Analog:** itself — UContentSearch with Fuse.js

**Pattern** (lines 1-32):
```typescript
<script setup lang="ts">
import Fuse from 'fuse.js'
import { useContentSearchIndex } from '~/composables/useContentSearchIndex'

const RESULT_LIMIT = 42
const FUSE_THRESHOLD = 0.2

const { t } = useI18n()
const searchTerm = ref('')

const { navigation, files } = useContentSearchIndex()

const fuseInstance = computed(() =>
  new Fuse(searchData.value?.files ?? [], {
    keys: ['title', 'content'],
    includeScore: true,
    ignoreLocation: true,
    threshold: FUSE_THRESHOLD,
  }),
)
</script>
```

**UContentSearch usage** (lines 99-104):
```vue
<UContentSearch
  v-model:search-term="searchTerm"
  :files="searchData?.files ?? []"
  :navigation="searchData?.navigation ?? []"
  :fuse="{ resultLimit: RESULT_LIMIT, fuseOptions: { threshold: FUSE_THRESHOLD, ignoreLocation: true } }"
  :color-mode="false"
  :title="copy.searchLabel"
  :description="copy.description"
  :placeholder="copy.placeholder"
>
```

---

### `app/components/layout/Footer.vue` (component, request-response)

**Analog:** itself — simple footer with Nuxt UI components

**Full component** (lines 1-38):
```vue
<script setup lang="ts">
const { profile } = useAppConfig()
</script>

<template>
  <div class="mt-8 pb-24 sm:pb-6">
    <USeparator />
    <footer class="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6">
      <Logo />
      <nav
        :aria-label="$t('legal.footer_nav_label')"
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted"
      >
        <NuxtLinkLocale
          to="/cv"
          class="transition-colors duration-200 hover:text-primary"
        >
          {{ $t('navigation.cv') }}
        </NuxtLinkLocale>
        <!-- ... more links ... -->
      </nav>
      <span class="text-center text-sm text-muted">
        © {{ new Date().getFullYear() }}, {{ profile.name }} - {{ $t("global.all_rights_reserved") }}.
      </span>
    </footer>
  </div>
</template>
```

**Key takeaway:** Footer uses `NuxtLinkLocale` for i18n-aware links, semantic tokens (`text-muted`, `hover:text-primary`), and `USeparator` for visual separation.

---

### `app/components/content/Home.vue` (component, CRUD)

**Analog:** itself — homepage section composition

**Script pattern** (lines 1-4):
```typescript
<script setup lang="ts">
const { profile } = useAppConfig()
const flags = await useFeatureFlags()
</script>
```

**Section composition pattern** (lines 7-43):
```vue
<section class="relative overflow-x-clip pt-12">
  <div class="relative mx-auto flex max-w-7xl flex-col justify-center gap-4 px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
    <HomeProfilePicture />

    <div class="z-20 flex flex-col items-center justify-center">
      <HomeIntro v-if="flags['new-hero']" />
      <header v-else class="mt-6 text-center">
        <h1 class="font-newsreader text-3xl italic text-highlighted sm:text-4xl">
          {{ profile.name }}
        </h1>
        <p class="mt-2 text-sm text-muted">{{ profile.job }}</p>
      </header>

      <div class="mt-12 flex w-full max-w-3xl flex-col gap-10 lg:mt-16">
        <HomeSkills />
        <USeparator />
        <HomeExperienceTeaser />
        <USeparator />
        <HomeProjects />
      </div>
    </div>
  </div>
</section>
```

**Key takeaway:** Home content components use feature flags (`flags['new-hero']`), semantic Tailwind classes (`text-highlighted`, `text-muted`), and `USeparator` between sections. About/Contact/Experiences follow the same pattern.

---

### `app/components/content/About.vue` (component, CRUD)

**Analog:** `app/components/content/Home.vue` — same content component pattern (script setup + `useAppConfig` + feature flags + semantic Tailwind classes)

---

### `app/components/content/Contact.vue` (component, CRUD)

**Analog:** `app/components/content/Home.vue` — same content component pattern

---

### `app/components/content/Experiences.vue` (component, CRUD)

**Analog:** `app/components/content/Home.vue` — same content component pattern

---

### `app/pages/cv.vue` (page, CRUD)

**Analog:** itself — data fetching + print-aware layout

**Data fetch pattern** (lines 16-26):
```typescript
const { data: cvData } = await useAsyncData(`cv-page-${locale.value}`, async () => {
  const [profile, experience, projects, skills, education, certifications] = await Promise.all([
    queryImportedListWithSource('profile', locale.value),
    queryImportedListWithSource('experience', locale.value),
    queryImportedProjectsWithSource(locale.value, 'company'),
    queryImportedListWithSource('skills', locale.value),
    queryImportedListWithSource('education', locale.value),
    queryImportedListWithSource('certifications', locale.value),
  ])
  return { profile, experience, projects, skills, education, certifications }
})
```

**hasFallback / SEO pattern** (lines 28-44):
```typescript
const hasFallback = computed(() => {
  const d = cvData.value
  if (!d)
    return false
  return d.profile.hasFallback
    || d.experience.hasFallback
    || d.projects.hasFallback
    || d.skills.hasFallback
    || d.education.hasFallback
    || d.certifications.hasFallback
})

useSeoMeta({
  title: () => t('cv.meta_title'),
  description: () => t('cv.meta_description'),
  robots: () => (hasFallback.value ? 'noindex, follow' : 'index, follow'),
})
```

**PII-safe contact rendering** (lines 62-79):
```typescript
function safeHref(contact: ContactEntry): string | undefined {
  if (contact.type === 'email' && contact.href.startsWith('mailto:'))
    return contact.href
  if (contact.type === 'phone' && contact.href.startsWith('tel:'))
    return contact.href
  if (contact.type === 'linkedin' && /^https?:\/\//.test(contact.href))
    return contact.href
  return undefined
}

function contactDisplayText(contact: ContactEntry): string {
  if (contact.type === 'email' && !/^https?:\/\//i.test(contact.value))
    return contact.value
  if (contact.type === 'linkedin' || /^https?:\/\//i.test(contact.value))
    return contact.label
  return contact.value || contact.label
}
```

**UCard variant usage** (lines 194-227):
```vue
<UCard
  variant="subtle"
  data-print-hide
  class="print:hidden"
  :ui="{ body: 'flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-4 sm:py-3' }"
>
  <UButton
    :to="pdfHref"
    external
    download
    color="primary"
    variant="solid"
    size="xs"
    icon="lucide:download"
    @click="onDownloadCv"
  />
</UCard>
```

**Print CSS** (lines 441-580 in main.css):
```css
@media print {
  html, html.dark, html.light, html[data-theme], body, #__nuxt, #__layout {
    background: #ffffff !important;
    color: #111827 !important;
    color-scheme: light !important;
    --ui-bg: #ffffff;
    --ui-text: #1f2937;
    // ...
  }

  nav[aria-label="Primary"],
  footer,
  [data-print-hide] {
    display: none !important;
  }

  .cv-sheet {
    background: #ffffff !important;
    color: #111827 !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
  }
}
```

**Key takeaway:** CV page uses `useAsyncData` for server-side data fetching, `hasFallback` for SEO robots, PII-safe href/display functions, `UCard` with `variant="subtle"`, and print media queries that force light theme and hide chrome.

---

### `app/pages/experience.vue` (page, CRUD)

**Analog:** `app/pages/cv.vue` — same `useAsyncData` + `queryImportedListWithSource` pattern + SEO meta

---

### `app/pages/works/index.vue` (page, CRUD)

**Analog:** `app/pages/cv.vue` — same page data-fetch pattern

---

### `app/pages/writing/index.vue` (page, CRUD)

**Analog:** `app/pages/cv.vue` — same page data-fetch pattern

---

### `app/pages/[...slug].vue` (page, CRUD)

**Analog:** `app/pages/cv.vue` — detail page pattern with `useAsyncData`

---

### `app/plugins/theme.client.ts` (plugin, request-response)

**Analog:** itself — theme hydration on app mount

**Full plugin** (lines 1-24):
```typescript
export default defineNuxtPlugin((nuxtApp) => {
  const { themeId, setTheme } = usePortfolioTheme()

  nuxtApp.hook('app:mounted', () => {
    let saved: string | null
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY)
    }
    catch {
      saved = null
    }

    const resolved = resolveStoredThemeId(saved)
    if (resolved) {
      setTheme(resolved.id, { persist: resolved.migrated })
    }
    else if (saved !== null) {
      setTheme(DEFAULT_THEME_ID, { persist: false })
    }
    else {
      document.documentElement.setAttribute('data-theme', themeId.value)
    }
  })
})
```

**Key takeaway:** Plugin hydrates saved theme from localStorage on `app:mounted`, resolves legacy theme migrations, and sets `data-theme` attribute. Variant themes work automatically — no plugin changes needed for new theme IDs.

---

### `app/app.config.ts` (config, config)

**Analog:** itself — `ui.colors`, `ui.toaster`, `ui.modal`, `ui.card`, `ui.badge`, `ui.button`, `ui.prose` defaults

**UI color pattern** (lines 19-28):
```typescript
ui: {
  colors: {
    primary: 'dracula',
    secondary: 'pink',
    success: 'green',
    info: 'cyan',
    warning: 'orange',
    error: 'red',
    neutral: 'slate',
  },
  // ...
}
```

**Prose override pattern** (lines 72-117):
```typescript
prose: {
  p: {
    base: 'my-2.5 leading-relaxed text-toned text-pretty',
  },
  h2: {
    slots: {
      base: 'mt-5 mb-2 text-lg font-semibold text-highlighted',
    },
  },
  h3: {
    slots: {
      base: 'mt-4 mb-1.5 text-base font-semibold text-highlighted',
    },
  },
  // ...
}
```

**Modal overlay z-index pattern** (lines 34-39):
```typescript
modal: {
  slots: {
    overlay: 'z-[70]',
    content: 'z-[75]',
  },
},
```

**Key takeaway:** `app.config.ts` is the central place for Nuxt UI v4 theme overrides. Variant themes set `appConfig.ui.colors` via `Object.assign()` in `setTheme()`. Typography deviations (toast title, tooltip, button scales) can be fixed here via `ui.toaster` overrides or component-level classes.

---

### `app/assets/style/main.css` (config/style, config)

**Analog:** itself — `@theme static` color ramps + `[data-theme="..."]` blocks

**@theme static pattern** (lines 37-97):
```css
@theme static {
  --color-dracula-50: #f6f2ff;
  --color-dracula-100: #ede5ff;
  // ... all shades 50-950 for dracula ...
  --color-ctp-latte-950: #250b4a;
}

@theme {
  --font-newsreader: "Newsreader", serif;
  --font-geist: "Geist", ui-sans-serif, system-ui, sans-serif;
  --focus-ring: #ffffff;
}
```

**Theme token block pattern** (lines 125-146):
```css
html[data-theme="dracula"] {
  --ui-bg: #0b0d17;
  --ui-bg-muted: #141726;
  --ui-bg-elevated: #141726;
  --ui-bg-accented: #1e2236;
  --ui-border: #282c44;
  --ui-border-muted: #1f2338;
  --ui-border-accented: #383d5c;
  --ui-text-dimmed: #8fa0b8;
  // ...
}
```

**Light theme block** (lines 232-260):
```css
html.light,
html[data-theme="catppuccin-latte"] {
  --ui-bg: #eff1f5;
  --ui-bg-muted: #e6e9ef;
  --ui-bg-elevated: #ffffff;
  // ...
  --bg-card: #e6e9ef;
  --font-muted: #555873;
  --font-placeholder: #555873;
}
```

**Key takeaway:** To add variant theme CSS tokens: (1) add `@theme static` color ramp for each custom color (e.g. `--color-neo-primary-500`), (2) add `html[data-theme="neo"]` block with `--ui-*` semantic tokens, (3) follow the existing spacing scale {4, 8, 16, 24, 32, 48, 64} — no `gap-3` or arbitrary `[Npx]` values.

---

### `schemas/content-frontmatter.ts` (schema, CRUD)

**Analog:** itself — shared Zod v4 frontmatter schema

**Full schema** (lines 1-49):
```typescript
import { z } from 'zod'

export const LOCALES = ['en', 'de'] as const
export const CONTENT_TYPES = ['experience', 'education', 'skills', 'certifications', 'project', 'profile'] as const

export const frontmatterSchema = z.looseObject({
  id: z.string().nonempty(),
  title: z.string().nonempty(),
  type: z.string().optional(),
  order: z.number().optional(),
  kind: z.string().optional(),
  date: z.string().optional(),
  milestone: z.string().optional(),
  participation: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  url: z.string().optional(),
  link: z.string().optional(),
  images: z.array(z.string()).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
  logo: z.string().optional(),
  contact: z.array(z.object({
    type: z.enum(['email', 'linkedin', 'phone']),
    label: z.string(),
    value: z.string(),
    href: z.string(),
  })).optional(),
})

export type Frontmatter = z.infer<typeof frontmatterSchema>

export const collectionSchema = frontmatterSchema
```

**Key takeaway:** All content frontmatter is validated with `frontmatterSchema.parse()`. Contact type enum allows `email`, `linkedin`, `phone` — PII allowlist check runs separately on adjusted content (D-12). No new fields should be added without updating both the schema and the importer.

---

### `importer/overrides/de/` (config/data, file-I/O)

**Analog:** No existing analog — directory exists but contains no JSON override files (only `education/` and `profile/` subdirectories). The override pattern is documented in RESEARCH.md Code Examples:

```json
{
  "type": "project",
  "id": "apollo-kpi-dashboard",
  "title": "Apollo KPI Dashboard",
  "description": "Deutsche Beschreibung"
}
```

**Override loader pattern** (from `importer/overrides.ts` — referenced in research):
- Override loader fails loudly on unknown type/IDs
- Merges by type/id over EN records
- Validated by override loader (ASVS V5)

**Key takeaway:** German override files follow the JSON shape `{ type, id, title, description? }`. No new files exist yet — planner should create them per record as needed for DE parity (D-07, DSGN-02).

---

### `importer/contact-allowlist.json` (config/data, file-I/O)

**Analog:** itself — PII allowlist

**Full file** (referenced in research):
```json
{
  // email and linkedin allowed by default, phone excluded
}
```

**Key takeaway:** PII allowlist allows only `email` and `linkedin`, phone is off by default. Full PII re-review (D-12) runs on all adjusted content. Allowlist updates are a process step, not runtime code.

---

### `i18n/locales/{en,de}/*.json` (config/data, file-I/O)

**Analog:** existing locale JSON files (`contact.json`, `cv.json`, `global.json`, `legal.json`, `navigation.json`, `tour.json`, `writing.json`)

**Pattern** — from `i18n/locales/en/global.json` and `i18n/locales/de/global.json` (referenced in ThemePicker/CommandPalette):
- Keys used: `global.themes.${theme.id}`, `global.theme_open`, `global.theme_label`, `global.command_palette.*`, `global.language_english`, `global.language_german`, `global.cv`, `global.pages_group`, `global.category_company`, `global.category_personal`

**Key takeaway:** EN+DE parity (D-07) means adding variant theme keys to both `en/global.json` and `de/global.json`, plus any new UI copy keys. Changes are additive (reversible).

---

## Shared Patterns

### Authentication / Theme State
**Source:** `app/composables/usePortfolioTheme.ts` (lines 1-33) + `app/plugins/theme.client.ts` (lines 1-24)
**Apply to:** `ThemePicker.vue`, `CommandPalette.vue`, `app/layouts/default.vue`
```typescript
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
        // Ignore storage errors.
      }
    }
  }
}
```

### Error Handling
**Source:** `app/composables/useContentSearchIndex.ts` (lines 52-75) — try/catch in `resolveStoredThemeId` (lines 109-121)
**Apply to:** All composables and plugins
```typescript
try {
  saved = localStorage.getItem(THEME_STORAGE_KEY)
}
catch {
  saved = null
}
```

### Validation
**Source:** `schemas/content-frontmatter.ts` (lines 10-39)
**Apply to:** All content import and override files
```typescript
export const frontmatterSchema = z.looseObject({
  id: z.string().nonempty(),
  title: z.string().nonempty(),
  contact: z.array(z.object({
    type: z.enum(['email', 'linkedin', 'phone']),
    label: z.string(),
    value: z.string(),
    href: z.string(),
  })).optional(),
})
```

### Feature Flag Gating
**Source:** `app/layouts/default.vue` (lines 3-4, 19-20)
**Apply to:** Any component gated behind `discovery-tour` or `assistant-beta`
```typescript
const flags = await useFeatureFlags()
// ...
<ClientOnly>
  <TourTrigger v-if="flags['discovery-tour']" />
</ClientOnly>
```

### Toast/Dialog Sequencing (overlap fix)
**Source:** `app/components/layout/CommandPalette.vue` (lines 27-37)
**Apply to:** Mobile toast↔dialog overlap fix (D-05)
```typescript
function openPalette() {
  open.value = true
  nextTick(() => {
    inputRef.value?.inputRef?.focus()
  })
}

function closePalette() {
  open.value = false
  query.value = ''
}
```

### Nuxt UI v4 Semantic Tokens
**Source:** `app/app.config.ts` (lines 19-118) + `app/assets/style/main.css` (lines 105-260)
**Apply to:** All component restyling (D-06, D-09)
```css
[data-theme="neo"] {
  --ui-bg: var(--ui-color-neo-neutral-50);
  --ui-bg-elevated: var(--ui-color-neo-neutral-100);
  --ui-primary: var(--ui-color-neo-primary-500);
}
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `importer/overrides/de/` | config/data | file-I/O | Directory exists but contains no JSON override files; override pattern documented in RESEARCH.md but no in-repo example to copy |

---

## Metadata

**Analog search scope:** `app/`, `schemas/`, `importer/`, `i18n/locales/`
**Files scanned:** 16 (all key analog files read in full)
**Pattern extraction date:** 2026-12-25
**Git tracking gate:** All 23 analog paths verified as git-tracked via `git ls-files`