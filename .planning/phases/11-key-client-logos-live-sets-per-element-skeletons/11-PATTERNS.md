# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons - Pattern Map

**Mapped:** 2026-12-28
**Files analyzed:** 25 (new + modified source/config/test files; generated `content/`, `public/notion/`, and `import-report.md` noted separately)
**Analogs found:** 24 / 25 (1 file has no exact existing analog: `HomeLiveSets.vue` click-to-load third-party iframe facade — closest role/guard analogs cited)

All analog paths below were verified git-tracked via `git ls-files`.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `schemas/content-frontmatter.ts` (modify) | config / schema | validation | self (`schemas/content-frontmatter.ts`) | exact |
| `app/utils/audioEmbeds.ts` (new) | utility | transform / validation | `app/utils/imageOptimization.ts` | exact |
| `importer/profile.ts` (modify) | service / parser | file-I/O & transform | self (`importer/profile.ts`) + `importer/assets.ts` | exact |
| `importer/run.ts` (modify) | service / pipeline | batch file-I/O | self (`importer/run.ts`) | exact |
| `app/components/home/KeyClients.vue` (new) | component | read / display | `app/components/home/Skills.vue` + `app/components/experience/TimelineItem.vue` | exact |
| `app/components/home/LiveSets.vue` (new) | component | event-driven / request-response | `app/components/home/Social.vue` + `app/components/ImageLightbox.vue` | role-match (no prior iframe facade) |
| `app/components/skeleton/SectionSkeleton.vue` (optional new) | component | display | `app/components/AssistantChatSkeleton.vue` | exact |
| `app/app.vue` (modify) | root shell | event-driven | self (`app/app.vue`) | exact |
| `app/components/content/Home.vue` (modify) | component (page layout) | composition | self (`app/components/content/Home.vue`) | exact |
| `app/components/home/Intro.vue` (modify) | component | async read | self (`app/components/home/Intro.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/home/Skills.vue` (modify) | component | async read | self (`app/components/home/Skills.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/home/Projects.vue` (modify) | component | async read | self (`app/components/home/Projects.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/project/ImportedList.vue` (modify) | component | async read / filter | self (`app/components/project/ImportedList.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/experience/Timeline.vue` (modify) | component | async read | self (`app/components/experience/Timeline.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/project/Detail.vue` (modify) | component | prop-driven display | self (`app/components/project/Detail.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/pages/cv.vue` (modify) | page | async read | self (`app/pages/cv.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/content/About.vue` (modify) | component | async read | self (`app/components/content/About.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `app/components/about/Certifications.vue` (modify) | component | async read | self (`app/components/about/Certifications.vue`) + `app/components/AssistantChatSkeleton.vue` | exact |
| `i18n/locales/en/global.json`, `i18n/locales/de/global.json` (modify) | config / dictionary | read | self (`i18n/locales/en/global.json`) | exact |
| `i18n/locales/en/legal.json`, `i18n/locales/de/legal.json` (modify) | config / dictionary | read | self (`i18n/locales/en/legal.json`) | exact |
| `tests/importer/profile.test.ts` (modify) | test | batch / transform | self (`tests/importer/profile.test.ts`) | exact |
| `tests/importer/schema.test.ts` (modify) | test | validation | self (`tests/importer/schema.test.ts`) | exact |
| `tests/unit/audio-embeds.test.ts` (new) | test | validation + i18n parity | `tests/unit/image-optimization.test.ts` | exact |
| `tests/e2e/motion.spec.ts` (modify) | test (E2E) | browser automation | self (`tests/e2e/motion.spec.ts`) | exact |
| `tests/e2e/phase11.spec.ts` (new) | test (E2E) | browser automation | `tests/e2e/phase7.spec.ts` + `tests/e2e/portfolio.spec.ts` | exact |
| `playwright.config.ts` (modify) | config | test runner | self (`playwright.config.ts`) | exact |

*Generated outputs (do not hand-edit; produced by `pnpm import:notion` and verified by `pnpm check:idempotent`):* `content/en/profile/profile.md`, `content/de/profile/profile.md`, 8 sanitized logo files in `public/notion/`, and `import-report.md`.

---

## Pattern Assignments

### 1. `schemas/content-frontmatter.ts` (config / schema, validation)

**Analog:** self (`schemas/content-frontmatter.ts`)

**Hard constraint** (enforced by `tests/importer/schema.test.ts:35-45`): only import `'zod'`, and keep `CONTENT_TYPES` equal to `['experience', 'education', 'skills', 'certifications', 'project', 'profile']`.

**Core schema extension pattern** (lines 1-10, 32-42):
```typescript
import { z } from 'zod'

export const LOCALES = ['en', 'de'] as const
export const CONTENT_TYPES = ['experience', 'education', 'skills', 'certifications', 'project', 'profile'] as const

// Only id and title are required (MODEL-02). Loose: unknown keys pass through.
export const frontmatterSchema = z.looseObject({
  id: z.string().nonempty(),
  title: z.string().nonempty(),
  // ...
  // Allowlisted contact entries (profile page only, D-02).
  contact: z.array(z.object({
    type: z.enum(['email', 'linkedin', 'phone']),
    label: z.string(),
    value: z.string(),
    href: z.string(),
  })).optional(),
})

export type Frontmatter = z.infer<typeof frontmatterSchema>
```
Follow the exact `z.array(z.object({ ... })).optional()` style for `clients` (`id`, `name`, `logo`) and `audioEmbeds` (`id`, `provider: z.enum(['soundcloud', 'mixcloud'])`, `title`, `embedUrl`, `externalUrl`).

---

### 2. `app/utils/audioEmbeds.ts` (utility, transform / validation)

**Analog:** `app/utils/imageOptimization.ts`

**Pure allowlist helper pattern** (lines 1-24):
```typescript
import { stripControlAndSpace } from './useString'

/**
 * Validate and normalize a local image path.
 * Rejects empty strings, external HTTP(S) URLs, protocol-relative URLs,
 * and dangerous or arbitrary URI schemes (even when obfuscated with whitespace/control chars).
 */
export function sanitizeLocalImageSrc(rawSrc?: string): string | undefined {
  const raw = rawSrc?.trim() ?? ''
  if (!raw)
    return undefined

  const normalized = stripControlAndSpace(raw)
  if (!normalized)
    return undefined

  if (/^https?:\/\//i.test(normalized) || raw.startsWith('//') || normalized.startsWith('//'))
    return undefined

  if (/^(?:javascript|vbscript|data|file):/i.test(normalized) || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized))
    return undefined

  return raw
}
```
Copy this pure, zero-Nuxt-dependency function style in `app/utils/audioEmbeds.ts` (using `new URL(...)`, `protocol === 'https:'`, exact hostname `Set` check against `w.soundcloud.com` and `player-widget.mixcloud.com`) so it runs identically under Vitest (`environment: 'node'`), `tsx` (if reused by `importer/`), and Nuxt runtime.

---

### 3. `importer/profile.ts` (service / parser, file-I/O & transform)

**Analogs:** self (`importer/profile.ts`) + `importer/assets.ts`

**Section-scanning pattern** (lines 8-14):
```typescript
function section(lines: string[], start: RegExp, stop: RegExp): string[] {
  const from = lines.findIndex(l => start.test(l))
  if (from < 0) return []
  const out: string[] = []
  for (let i = from + 1; i < lines.length && !stop.test(lines[i]!); i++) out.push(lines[i]!)
  return out
}
```
**Asset registration pattern** (`importer/assets.ts` lines 21-33):
```typescript
function register(ref: string, pageDir: string, ctx: AssetCtx): string {
  const src = resolveAsset(ref, pageDir, ctx.exportDir)
  const dest = destFor(src, ctx)
  const prev = ctx.assets.get(dest)
  if (prev && prev !== src) throw new Error(`Asset name collision: ${dest}`)
  ctx.assets.set(dest, src)
  return `/notion/${dest}`
}

/** Register one asset ref (any file) and return its /notion/ URL; throws when unresolved. */
export function registerAsset(ref: string, pageDir: string, ctx: AssetCtx): string {
  return register(ref, pageDir, ctx)
}
```
Reuse `section()` to slice `# Key Clients: Our Success Stories` (stop at `/^# /`) and `### My Sound` (stop at `/^---$|^#{1,3} /`, excluding `## Life Progress` / `indify.co`). Reuse `registerAsset(ref, root.exportDir, ctx)` for all 8 logo refs. Note: `sanitiseSegment` converts underscores to hyphens (`landeshauptstadt_stuttgart_logo.jpeg` -> `/notion/landeshauptstadt-stuttgart-logo.jpeg`), and SoundCloud's 10-digit ID `1631144494` must stay strictly inside `https://` URLs (`tests/importer/pii.test.ts`).

---

### 4. `importer/run.ts` (service / pipeline, batch file-I/O)

**Analog:** self (`importer/run.ts`)

**Profile extraction wiring** (lines 65-69):
```typescript
  const rootText = matter(fs.readFileSync(root.file, 'utf8')).content
  const allowlist = JSON.parse(fs.readFileSync(opts.allowlistFile ?? DEFAULT_ALLOWLIST, 'utf8')) as ContactEntry[]
  const profile = extractProfile(rootText, allowlist)
  pages.push({ type: profile.type, data: profile.data, body: clean(profile.body) })
```
**Asset-pruning retention loop** (lines 173-196):
```typescript
  const referenced = new Set<string>()
  const collectRefs = (text: string) => {
    for (const match of text.matchAll(/\/notion\/[^\s)"'\]]+/g)) {
      referenced.add(match[0].slice('/notion/'.length))
    }
  }
  for (const page of [...pages, ...dePages]) {
    collectRefs(page.body)
    if (typeof page.data.logo === 'string' && page.data.logo.startsWith('/notion/')) {
      referenced.add(page.data.logo.slice('/notion/'.length))
    }
    if (Array.isArray(page.data.images)) {
      for (const img of page.data.images) {
        if (typeof img === 'string' && img.startsWith('/notion/')) {
          referenced.add(img.slice('/notion/'.length))
        }
      }
    }
  }
  for (const dest of [...ctx.assets.keys()]) {
    if (!referenced.has(dest)) ctx.assets.delete(dest)
  }
```
Extend this loop to also collect `client.logo` from `page.data.clients`. Keep `splitRoot()`'s 4-chunk `MAP` untouched (`tests/importer/importer.test.ts:74`).

---

### 5. `app/components/home/KeyClients.vue` (component, read / display)

**Analogs:** `app/components/home/Skills.vue` (section shell + `useAsyncData` on profile) + `app/components/experience/TimelineItem.vue` (white logo plate + non-zoomable `ZoomableImage`)

**Section shell pattern** (`app/components/home/Skills.vue` lines 1-24):
```vue
<script setup lang="ts">
const { locale } = useI18n()

const { data: skills } = await useAsyncData(`home-skills-${locale.value}`, async () => {
  const rows = await queryImportedList('skills', locale.value)
  return rows[0] ?? null
})
</script>

<template>
  <section
    v-if="skills"
    data-aos="fade-up"
    data-aos-id="skills"
    class="flex w-full flex-col gap-4"
  >
    <h2 class="font-newsreader italic text-white-shadow text-2xl">
      {{ skills.title }}
    </h2>
    <!-- ... -->
  </section>
</template>
```
**Logo plate + non-zoomable image pattern** (`app/components/experience/TimelineItem.vue` lines 59-79):
```vue
        <div
          v-if="logo"
          data-testid="experience-logo-badge"
          :data-badge-tone="isDarkBadgeLogo ? 'dark' : 'light'"
          :class="[
            'flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border p-2 sm:h-16',
            isDarkBadgeLogo
              ? 'border-white/15 bg-[#181825]'
              : 'border-black/10 bg-white dark:border-white/15',
          ]"
        >
          <ZoomableImage
            :src="logo"
            :alt="role.company ?? role.title"
            :thumb-width="192"
            :quality="80"
            loading="eager"
            :zoomable="false"
            img-class="max-h-full max-w-full object-contain"
          />
        </div>
```
**Phase 11 adaptations (avoid breaking `tests/e2e/portfolio.spec.ts:42-53`):**
- Use `<ul>` / `<li>` (NOT `<ol>`).
- Use `data-testid="client-logo-plate"` (NOT `experience-logo-badge`).
- Keep `:zoomable="false"` (NOT a `zoomable-image-trigger`).
- Use `bg-white` plates (`h-24`, `max-h-14 w-auto max-w-full object-contain`), `grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4 print:gap-2` per `11-UI-SPEC.md`.

---

### 6. `app/components/home/LiveSets.vue` (component, event-driven / request-response)

**Analogs:** `app/components/home/Social.vue` (typed `Frontmatter` import + runtime allowlist guard + safe external link) + `app/components/ImageLightbox.vue` (grid-stacked `<USkeleton>` while media loads)

**Typed Frontmatter + allowlist guard pattern** (`app/components/home/Social.vue` lines 1-32):
```typescript
import type { Frontmatter } from '~~/schemas/content-frontmatter'

type ContactEntry = NonNullable<Frontmatter['contact']>[number]

const props = defineProps<{
  contacts?: ContactEntry[]
}>()

// T-04-09: only render the allowlisted link scheme for each contact type.
function safeHref(contact: ContactEntry): string | undefined {
  if (contact.type === 'email' && contact.href.startsWith('mailto:'))
    return contact.href
  // ...
  return undefined
}
```
**Overlay loading skeleton pattern** (`app/components/ImageLightbox.vue` lines 64-79):
```vue
          <div class="grid place-items-center">
            <USkeleton
              v-if="isLoading"
              as="span"
              data-testid="image-lightbox-skeleton"
              role="presentation"
              aria-hidden="true"
              class="pointer-events-none col-start-1 row-start-1 h-[55dvh] w-[min(88vw,48rem)] max-w-full animate-pulse rounded-xl motion-reduce:animate-none print:animate-none"
            />
            <img
              v-if="fullSrc"
              ...
              class="col-start-1 row-start-1 ..."
```
Apply the same stacked grid overlay (`col-start-1 row-start-1`) inside the fixed slot heights (`h-[300px]` SoundCloud, `h-[180px] sm:h-[120px]` Mixcloud) so clicking `Load {provider} player` mounts the sandboxed `<iframe>` with zero CLS and shows inline `<USkeleton>` (`print:hidden`) until `@load` clears it. Validate `embedUrl` / `externalUrl` via `app/utils/audioEmbeds.ts`. Use `<ul>` (NOT `<ol>`).

---

### 7. Per-Element Skeleton Pattern (SKEL-01)

**Analog:** `app/components/AssistantChatSkeleton.vue` (lines 1-26)
```vue
<template>
  <div
    data-testid="assistant-chat-skeleton"
    aria-hidden="true"
    class="flex w-full max-w-[90%] flex-col gap-2 rounded-2xl rounded-tr-none bg-elevated p-3 ring ring-default"
  >
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-3 w-11/12 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:animate-none"
    />
    <!-- ... -->
  </div>
</template>
```
**Phase 11 refinement (per `11-UI-SPEC.md`):**
- Always use `print:hidden` (not `print:animate-none`) on skeleton wrappers and `<USkeleton>` elements.
- Always use `motion-reduce:animate-none`, `bg-accented`, `as="span" role="presentation" aria-hidden="true"`.
- Wrap each loading state in a container with `aria-busy="true"` and `<span role="status" aria-live="polite" class="sr-only">{{ t('global.section_loading') }}</span>`.
- Never use off-scale `p-3` / `gap-3` / `space-y-3` (`ml-1.5` and `size-3` allowed solely in `app/components/experience/Timeline.vue` skeleton mirror).
- Never convert top-level `await useAsyncData(...)` to `lazy: true` (SSG fidelity). Gate `routeLoading` display to client-side only so SSR/SSG/no-JS always output full real content.

**Target files applying this pattern:**
- `app/app.vue` (lines 25-88): DELETE `[data-route-mask]` and `[data-testid="route-loading-skeleton"]`; keep `const routeLoading = useState<boolean>('route-loading', () => false)` and the standalone `sr-only` `role="status" aria-live="polite"` live region (lines 81-87). Keep `app/plugins/route-loading.client.ts` untouched (`tests/unit/transitions.test.ts:101-102`).
- `app/components/content/Home.vue` (lines 27-41): insert `<USeparator />` + `<HomeKeyClients />` after `<HomeSkills />`, and `<USeparator />` + `<HomeLiveSets />` after `<HomeProjects />`.
- `app/components/home/Intro.vue`, `Skills.vue`, `Projects.vue`, `app/components/project/ImportedList.vue`, `app/components/experience/Timeline.vue`, `app/components/project/Detail.vue`, `app/pages/cv.vue`, `app/components/content/About.vue`, `app/components/about/Certifications.vue`: add inline geometry-matched `<USkeleton>` branches matching the table in `11-UI-SPEC.md`.
- **Root-element rule for `app/pages/cv.vue`** (`tests/unit/transitions.test.ts:112-123`): keep `<div class="portfolio-shell print:m-0 print:max-w-none print:p-0">` unconditional — place `v-if`/`v-else` inside it, never on the root element.

---

### 8. `i18n/locales/{en,de}/global.json` & `legal.json` (config / dictionary)

**Analog:** self (`i18n/locales/en/global.json` lines 22, 63-111; `i18n/locales/en/legal.json` lines 77-80)

Nested namespace convention inside `global.json` (keeps `i18n/locales/messages.ts` untouched):
```json
  "route_loading": "Loading page",
  "content_search": { ... },
  "assistant": { ... },
  "themes": { ... }
```
Add `"section_loading"` alongside `"route_loading"`, plus nested `"clients": { ... }` and `"sound": { ... }` objects in both EN and DE `global.json` with 100% key parity. Update `legal.datenschutz.external_links.body` in both EN and DE `legal.json` (lines 77-80) to state SoundCloud and Mixcloud players load only after explicit click consent.

---

### 9. `tests/unit/audio-embeds.test.ts` (new test)

**Analog:** `tests/unit/image-optimization.test.ts` (lines 1-87)

**Imports & structure:**
```typescript
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  isOptimizableRasterImage,
  sanitizeLocalImageSrc,
} from '../../app/utils/imageOptimization'

const ROOT = path.resolve(import.meta.dirname, '../..')
```
**i18n parity assertion pattern** (lines 65-87):
```typescript
  it('defines all lightbox keys with non-empty strings in both EN and DE global.json', () => {
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(
        fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'),
      ) as Record<string, unknown>

      for (const key of REQUIRED_KEYS) {
        expect(typeof json[key], `${locale}.global.${key} should be a string`).toBe('string')
        expect((json[key] as string).trim().length, `${locale}.global.${key} should be non-empty`).toBeGreaterThan(0)
      }
      expect(json.lightbox_open_with_alt).toContain('{alt}')
    }
  })
```
Mirror this exact structure to test `app/utils/audioEmbeds.ts` (allowlist, HTTPS scheme, Mixcloud `externalUrl`, `indify.co` / `javascript:` / bypass rejection) and EN/DE parity for `global.section_loading`, `global.clients.*`, `global.sound.*`, and `legal.datenschutz.external_links.body`.

---

### 10. `tests/importer/profile.test.ts` & `tests/importer/schema.test.ts` (modify existing tests)

**Analogs:** self

- `tests/importer/profile.test.ts` (lines 1-59): reuse `INPUT`, `ALLOWLIST`, `allow`, `rootText`, `tmp`, `matter`, `extractProfile`, `runImport` to assert all 8 extracted clients (proper-noun labels, sanitized Stuttgart logo path `/notion/landeshauptstadt-stuttgart-logo.jpeg`, presence in `out/public/notion/` and `content/de/profile/profile.md`), both `audioEmbeds` (SoundCloud & Mixcloud), exclusion of `indify.co`, and rejection of disallowed hosts.
- `tests/importer/schema.test.ts` (lines 10-31): add assertions accepting optional `clients` and `audioEmbeds`, rejecting malformed entries, and keeping `CONTENT_TYPES` and single `zod` import tests untouched.

---

### 11. `tests/e2e/phase11.spec.ts`, `tests/e2e/motion.spec.ts` & `playwright.config.ts` (E2E tests & runner config)

**Analogs:** `tests/e2e/phase7.spec.ts` (phase-scoped E2E layout) + `tests/e2e/portfolio.spec.ts` (image `naturalWidth` / EN+DE checks) + `tests/e2e/motion.spec.ts` (slow-nav route delay & project gating)

**Project-gating & route-delay pattern** (`tests/e2e/motion.spec.ts` lines 536-548):
```typescript
  test('route mask is visible while a navigation is in flight and hidden after it resolves', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'requires the client router')
    test.skip(testInfo.project.name === 'mobile', 'uses the desktop navbar')

    // Hold the route payload so the in-flight window is observable.
    await page.route('**/en/about/**', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 1200))
      await route.continue()
    })
    await page.route('**/en/about', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 1200))
      await route.continue()
    })
```
**Image load check pattern** (`tests/e2e/portfolio.spec.ts` line 61):
```typescript
const loaded = await img.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)
```
**Runner `testMatch` update** (`playwright.config.ts` lines 43, 52):
```typescript
testMatch: /(?:motion|discovery-tour|command-palette)\.spec\.ts/,
```
Add `phase11` to both `reduced-motion` and `no-js` `testMatch` regexes so D-07 runs across all 4 projects (`desktop`, `mobile`, `reduced-motion`, `no-js`).

---

## Shared Patterns

### Inline Accessible Skeleton Styling
**Source:** `app/components/AssistantChatSkeleton.vue` + `11-UI-SPEC.md`
**Apply to:** `HomeIntro`, `HomeSkills`, `HomeKeyClients`, `HomeProjects`, `HomeLiveSets`, `ImportedList`, `ExperienceTimeline`, `ProjectDetail`, `cv.vue`, `About.vue`, `Certifications.vue`
- `<USkeleton as="span" role="presentation" aria-hidden="true" class="block ... animate-pulse rounded-... bg-accented motion-reduce:animate-none print:hidden" />`
- Enclosing loading container sets `aria-busy="true"` and includes `<span role="status" aria-live="polite" class="sr-only">{{ t('global.section_loading') }}</span>`.

### URL / Host Allowlist Guard (Defense in Depth)
**Source:** `app/utils/imageOptimization.ts` + `app/components/home/Social.vue`
**Apply to:** `importer/profile.ts`, `app/utils/audioEmbeds.ts`, `app/components/home/LiveSets.vue`
- Parse with `new URL(...)`, require `protocol === 'https:'`, match exact lowercase `hostname` against `Set(['w.soundcloud.com', 'player-widget.mixcloud.com'])`. Never use `.includes('soundcloud')`.

### Existing Home E2E Non-Regression Contract
**Source:** `tests/e2e/portfolio.spec.ts` (lines 42-53)
**Apply to:** `app/components/home/KeyClients.vue`, `app/components/home/LiveSets.vue`
- Do NOT render `data-testid="zoomable-image-trigger"` (must remain count `1` — hero avatar only).
- Do NOT render `data-testid="experience-logo-badge"` (must remain count `3` — experience teaser only).
- Do NOT use `<ol>` (must remain count `3` `section ol > li` — experience teaser only).

### Theme-Safe Logo Plates & Print Safety
**Source:** `app/components/experience/TimelineItem.vue` + `11-UI-SPEC.md`
**Apply to:** `app/components/home/KeyClients.vue`
- Fixed `bg-white` plates with `border border-default ring-1 ring-black/5` ensure crisp legibility across all 8 themes (`dracula`, `neo`, `light`, `dark`, 4 Catppuccin themes) and print (`print:break-inside-avoid print:border-neutral-300 print:bg-white print:shadow-none print:ring-0`).

### Unconditional Single Page Root Element
**Source:** `tests/unit/transitions.test.ts` (lines 112-123)
**Apply to:** `app/pages/cv.vue`
- Never attach `v-if` to the root element of any file in `app/pages/`.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `app/components/home/LiveSets.vue` (facade + `<iframe>` consent lifecycle) | component | event-driven / request-response | No prior third-party click-to-load `<iframe>` facade exists in the repo. Combine `app/components/home/Social.vue` (typed Frontmatter + allowlist guard), `app/components/ImageLightbox.vue` (grid-stacked loading `<USkeleton>`), and the exact slot/sandbox/print contract in `11-UI-SPEC.md` and `11-RESEARCH.md`. |

## Metadata

**Analog search scope:** `schemas/`, `importer/`, `app/`, `app/components/`, `app/pages/`, `app/plugins/`, `app/utils/`, `i18n/locales/`, `tests/importer/`, `tests/unit/`, `tests/e2e/`, `playwright.config.ts`
**Files scanned:** 33 tracked files read/verified via `git ls-files`
**Pattern extraction date:** 2026-12-28
