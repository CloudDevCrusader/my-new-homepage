# Phase 12: Posts & Real-Time Comments - Pattern Map

**Mapped:** 2026-12-28
**Files analyzed:** 25 new / modified files (plus 10 regression-guard test files audited)
**Analogs found:** 21 / 25 exact or role-match (4 net-new Upstash/SSE/moderation units with partial analogs)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `schemas/post-frontmatter.ts` (new) | schema / model | transform | `schemas/content-frontmatter.ts` | exact |
| `schemas/comments.ts` (new) | schema / validation | request-response | `schemas/contact.ts` | exact |
| `content.config.ts` (mod) | config | file-I/O | `content.config.ts` (lines 1-57) | exact (self) |
| `content/{en,de}/posts/*.md` (new) | content | file-I/O | `content/en/project/apollo-kpi-dashboard.md` | exact |
| `app/composables/usePosts.ts` (new) | composable / service | CRUD (read-only) | `app/composables/useImported.ts` | exact |
| `app/composables/useComments.ts` (new) | composable / store | streaming (SSE) + CRUD | `app/composables/usePortfolioAssistant.ts` | role-match |
| `app/composables/useContentSearchIndex.ts` (mod) | composable / service | transform | `app/composables/useContentSearchIndex.ts` | exact (self) |
| `app/pages/posts/index.vue` (new) | page / route | CRUD (read-only) | `app/pages/writing/index.vue` | exact |
| `app/pages/posts/[slug].vue` (new) | page / route | request-response | `app/pages/writing/[slug].vue` | exact |
| `app/components/post/List.vue` (new) | component | CRUD (read-only) | `app/components/project/ImportedList.vue` | exact |
| `app/components/post/Detail.vue` (new) | component | request-response | `app/components/project/Detail.vue` | exact |
| `app/components/comments/Section.vue` (new) | component | streaming (SSE) + CRUD | `app/components/content/Contact.vue`, `app/components/home/LiveSets.vue` | role-match |
| `app/components/comments/Form.vue` (new) | component | request-response | `app/components/content/Contact.vue` | exact |
| `app/components/comments/Item.vue` (new) | component | transform (plain-text render) | `app/components/AssistantMessage.vue` (contrast: NO markdown/HTML) | partial |
| `app/components/layout/Navbar.vue` / `Footer.vue` / `app/utils/useNavigation.ts` (mod) | layout / config | static nav | self | exact (self) |
| `app/components/home/Projects.vue` or `app/components/content/Home.vue` (optional mod) | component | CRUD (read-only) | `app/components/home/Projects.vue` | exact (self) |
| `app/utils/analytics.ts` (optional mod) | utility | event-driven | `app/utils/analytics.ts` | exact (self) |
| `server/utils/commentsStore.ts` (new) | service / storage | CRUD (Upstash Redis REST) | `server/utils/flags.ts` (not read in full; see `server/utils/rateLimit.ts` + `server/emails/send.ts`) | partial |
| `server/utils/commentsModeration.ts` (new) | utility / guardrails | transform | `server/emails/send.ts` + `schemas/contact.ts` | partial |
| `server/comments/list.get.ts` (new) | handler | request-response | `server/api/flags.get.ts` + `server/emails/send.ts` | role-match |
| `server/comments/create.post.ts` (new) | handler | request-response | `server/emails/send.ts` | exact |
| `server/comments/stream.get.ts` (new) | handler | streaming (SSE) | `server/assistant/chat.ts` (ReadableStream pattern) | role-match |
| `nuxt.config.ts` (mod) | config | build/runtime config | `nuxt.config.ts` (lines 48-68, 114-135, 198-215) | exact (self) |
| `i18n/locales/{en,de}/posts.json` (or `comments.json`) + `i18n/locales/messages.ts` + `i18n/locales/{en,de}/navigation.json` + `i18n/locales/{en,de}/legal.json` (mod) | i18n | static messages | `i18n/locales/en/contact.json`, `i18n/locales/en/legal.json`, `i18n/locales/messages.ts` | exact |
| `.env.example` (mod) | config docs | static | `.env.example` (lines 1-36) | exact (self) |
| `tests/server/comments.test.ts` (new) | test (Vitest) | unit / handler | `tests/server/emails.test.ts` | exact |
| `tests/unit/posts-i18n.test.ts` (new) | test (Vitest) | unit / parity | `tests/unit/audio-embeds.test.ts` (lines 110-170) | exact |
| `tests/e2e/phase12.spec.ts` (new) | test (Playwright) | e2e (static + mocked SSE) | `tests/e2e/phase11.spec.ts`, `tests/e2e/navigation-and-i18n.spec.ts` | exact |

> **Important architectural finding:** Do **NOT** add `'posts'` to `CONTENT_TYPES` in `schemas/content-frontmatter.ts`. Three existing importer tests lock `CONTENT_TYPES` to the 6 Notion-imported types (`tests/importer/schema.test.ts:81`, `tests/importer/phase4-sections.test.ts:83-99`, `tests/importer/collections.test.ts`). Keep `posts_en` / `posts_de` as separate Nuxt Content collections in `content.config.ts` using their own `schemas/post-frontmatter.ts`.

---

## Pattern Assignments

### 1. `schemas/post-frontmatter.ts` (schema, transform)

**Analog:** `schemas/content-frontmatter.ts` (lines 1-63)

**Dependency-free Zod v4 module pattern** (lines 1-14):
```typescript
// Shared frontmatter schema for the Notion importer and content.config.ts.
// Keep this module dependency-free except for zod so it loads under tsx,
// vitest and Nuxt's jiti.
import { z } from 'zod'

export const LOCALES = ['en', 'de'] as const
```

**Schema style** (lines 10-24): uses `z.looseObject(...)` (Zod v4), `.nonempty()` for required strings, `.optional()` for optional metadata (`description`, `date`, `tags`, `images`, `author`, `draft`, etc.). Re-export `type PostFrontmatter = z.infer<typeof postFrontmatterSchema>`.

**Frontmatter conventions from `content/en/project/apollo-kpi-dashboard.md` (lines 1-23):**
```yaml
---
id: apollo-kpi-dashboard
title: Apollo KPI Dashboard
type: project
order: 1
description: >-
  Management Tool, collecting KPIS for each store...
tags:
  - C#
---
```
For posts, keep `title`, `description`, `date` (ISO `YYYY-MM-DD`), optional `tags: string[]`, optional `updated`, optional `draft: boolean`, optional `cover` / `images` (validated to local paths only — no external unvetted hotlinks).

---

### 2. `schemas/comments.ts` (schema, request-response)

**Analog:** `schemas/contact.ts` (lines 1-48)

**Localized Zod v4 factory pattern** (lines 1-48):
```typescript
// Shared Zod v4 contact form schema used by Contact.vue and POST /api/emails/send.
import { z } from 'zod'

export interface ContactValidationMessages {
  fullname?: string
  email?: string
  subject?: string
  message?: string
}

const noHeaderNewlines = (value: string) => !/[\r\n]/.test(value)

export function createContactSchema(messages: ContactValidationMessages = {}) {
  return z.object({
    fullname: z
      .string()
      .trim()
      .min(3, messages.fullname)
      .max(120)
      .refine(noHeaderNewlines, 'Invalid characters'),
    // ...
  })
}

export const contactRequestSchema = createContactSchema()

export type ContactRequest = z.infer<typeof contactRequestSchema>
```
**Apply to Phase 12:**
- Export `createCommentSchema(messages?: CommentValidationMessages)` so both `Form.vue` (with translated `$t(...)` errors) and `server/comments/create.post.ts` share the exact same Zod v4 constraints.
- Include `slug` (strict allowlist regex matching post slugs, e.g. `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`), `authorName` (trimmed, min/max, no newlines/control chars), `body` (trimmed plain text, min/max), and optional honeypot field (e.g. `website: z.string().max(0).optional()` or check silently on server to return fake 201 / drop or reject).
- Use `z.enum(['en', 'de']).default('en')` if locale is passed (matches `schemas/assistant.ts:7`).
- Never use `z.string().email()` (deprecated in Zod v4; use `z.email()` as in `schemas/contact.ts:22`).

---

### 3. `content.config.ts` (config, file-I/O)

**Analog:** `content.config.ts` (lines 1-57)

**Existing collection & exclusion pattern** (lines 15-56):
```typescript
const importedCollections = Object.fromEntries(
  LOCALES.flatMap(locale =>
    CONTENT_TYPES.map(type => [
      `${type}_${locale}`,
      defineCollection({
        type: 'page',
        source: {
          include: `${locale}/${type}/*.md`,
          prefix: `/${type}`,
        },
        schema: collectionSchema,
      }),
    ]),
  ),
)

const importedExcludes = (locale: string) => CONTENT_TYPES.map(type => `${locale}/${type}/**`)

export const collections = {
  ...importedCollections,
  content_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'en/**/*.md',
        exclude: [...importedExcludes('en')],
        prefix: '/en',
      },
      schema: commonContentSchema,
    }),
  ),
  // ...
}
```
**Critical constraint (`tests/importer/collections.test.ts:31-35`):**
That test asserts `content.config.ts` literally contains ``exclude: [...importedExcludes('en')]`` and ``exclude: [...importedExcludes('de')]``.
To exclude `${locale}/posts/**` from `content_en` and `content_de` **without breaking `collections.test.ts`**, include `${locale}/posts/**` *inside* the `importedExcludes` helper:
```typescript
const importedExcludes = (locale: string) => [
  ...CONTENT_TYPES.map(type => `${locale}/${type}/**`),
  `${locale}/posts/**`,
]
```
And define `posts_en` / `posts_de` as separate collections using `LOCALES.map(...)` and `prefix: '/posts'`:
```typescript
const postCollections = Object.fromEntries(
  LOCALES.map(locale => [
    `posts_${locale}`,
    defineCollection({
      type: 'page',
      source: {
        include: `${locale}/posts/*.md`,
        prefix: '/posts',
      },
      schema: postFrontmatterSchema,
    }),
  ]),
)
```
Then spread `...postCollections` alongside `...importedCollections` in `export const collections`.

---

### 4. `app/composables/usePosts.ts` (composable, read-only CRUD)

**Analog:** `app/composables/useImported.ts` (lines 1-89)

**Allowlisted locale resolution (T-04-04)** (lines 10-19):
```typescript
function resolveLocale(locale: string) {
  return (LOCALES as readonly string[]).includes(locale) ? locale : 'en'
}

function collectionName(type: ImportedType, locale: string) {
  const safeType = (CONTENT_TYPES as readonly string[]).includes(type) ? type : 'project'
  const safeLocale = resolveLocale(locale)
  return `${safeType}_${safeLocale}` as keyof Collections
}
```

**EN/DE fallback parity pattern for lists** (lines 28-45):
```typescript
export async function queryImportedListWithSource(
  type: ImportedType,
  locale: string,
  filter?: (page: ImportedPage) => boolean,
): Promise<ImportedListResult> {
  const safeLocale = resolveLocale(locale)
  const applyFilter = (items: ImportedPage[]) => (filter ? items.filter(filter) : items)
  if (safeLocale === 'en') {
    const english = applyFilter(await (queryCollection(collectionName(type, 'en')).all() as unknown as Promise<ImportedPage[]>))
    return { rows: sortRows(english), hasFallback: false }
  }

  const localized = await (queryCollection(collectionName(type, safeLocale)).all() as unknown as Promise<ImportedPage[]>)
  const english = applyFilter(await (queryCollection(collectionName(type, 'en')).all() as unknown as Promise<ImportedPage[]>))
  const localizedById = new Map(localized.map(page => [pageId(page), page]))
  const rows = english.map(page => localizedById.get(pageId(page)) ?? page)
  return { rows: sortRows(rows), hasFallback: rows.some((page, index) => page === english[index]) }
}
```
Note: Sort posts in JS by `date` descending (not SQL `.order()`), matching `useImported.ts:47-51` comment about generated collection types exposing only built-in page fields. Also track `sourceLocale` per row (for `noindex, follow` fallback on DE posts without a DE translation, and for DE-only posts if any exist).

**Single-item fallback pattern** (lines 57-64):
```typescript
async function queryWithFallback<T>(type: ImportedType, locale: string, run: (name: keyof Collections) => Promise<T | null>) {
  const safeLocale = resolveLocale(locale)
  const localized = await run(collectionName(type, safeLocale))
  if (localized || safeLocale === 'en')
    return { value: localized, sourceLocale: safeLocale }
  return { value: await run(collectionName(type, 'en')), sourceLocale: 'en' }
}
```
Guard slug before building collection path `/posts/${slug}` (matching `useImported.ts:66-76`).

---

### 5. `app/composables/useComments.ts` (composable, streaming SSE + CRUD)

**Analog:** `app/composables/usePortfolioAssistant.ts` (lines 1-30)

**Runtime config gating pattern** (lines 7-11):
```typescript
export function usePortfolioAssistant() {
  const { locale } = useI18n()
  const runtimeConfig = useRuntimeConfig()
  const enabled = String(runtimeConfig.public.assistantEnabled) === 'true'
  const input = ref('')
```
**Apply to Phase 12:**
- Gate all network calls (`$fetch('/api/comments/...')` and `new EventSource('/api/comments/stream?...')`) behind `const enabled = Boolean(runtimeConfig.public.commentsEnabled)` (and `String(...) === 'true'` defense against stringified env values).
- When `enabled` is `false` (static GitHub Pages builds OR unset Upstash env vars), return `status: 'disabled'` immediately with **zero** `fetch` or `EventSource` calls so there are zero 404 network errors or console errors (`tests/e2e/helpers.ts` `attachPageDiagnostics` enforces clean console + zero failed responses!).
- Guard `EventSource` creation to client-side only (`onMounted` / `if (import.meta.client)`) and close it in `onBeforeUnmount` and when `slug` changes.
- Deduplicate incoming SSE comment events by `comment.id` (since the submitting client receives both the `POST` response and the SSE broadcast).
- Handle reconnect backoff / graceful fallback to manual refresh or read-only mode if SSE disconnects repeatedly (Vercel Serverless fluid compute closes long-lived streams cleanly).

---

### 6. `app/pages/posts/index.vue` & `app/pages/posts/[slug].vue` (pages, route)

**Analogs:** `app/pages/writing/index.vue` (lines 1-35) and `app/pages/writing/[slug].vue` (lines 1-33)

**List page pattern** (`app/pages/writing/index.vue:1-35`):
```vue
<script setup lang="ts">
const { locale, t } = useI18n()
const { data: projects } = await useAsyncData(`writing-list-source-${locale.value}`, () =>
  queryImportedProjectsWithSource(locale.value, 'personal'),
)

useSeoMeta({
  title: () => t('navigation.writing'),
  description: () => t('global.app_description'),
  robots: () => projects.value?.hasFallback ? 'noindex, follow' : 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <header class="flex flex-wrap items-baseline gap-2">
      <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
        {{ t('navigation.writing') }}
      </h1>
      <UBadge
        v-if="projects?.rows.length"
        :label="String(projects.rows.length)"
        color="primary"
        variant="subtle"
        size="sm"
        class="font-mono"
      />
    </header>
    <USeparator />
    <ProjectImportedList kind="personal" base="/writing" />
  </section>
</template>
```

**Detail page pattern** (`app/pages/writing/[slug].vue:1-33`):
```vue
<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const slug = computed(() => String(route.params.slug ?? ''))

const { data: result } = await useAsyncData(
  () => `writing-${locale.value}-${slug.value}`,
  () => queryImportedProjectWithSource(locale.value, slug.value, 'personal'),
  { watch: [locale, slug] },
)

if (!result.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const page = computed(() => result.value?.page)
const sourceLocale = computed(() => result.value?.sourceLocale)
</script>

<template>
  <div>
    <FolioMeta
      v-if="page"
      :page
      :is-writing="true"
      :noindex="locale !== 'en' && sourceLocale === 'en'"
    />
    <ProjectDetail v-if="page" :page back-to="/writing" />
  </div>
</template>
```
**Note on `FolioMeta.vue` (`app/components/FolioMeta.vue:5-9`):**
`page` prop is typed `ContentEnCollectionItem | ContentDeCollectionItem | ImportedPage`. Update the union to include `PostPage` (or widen `page` to include optional `title`/`description`).
Also note `tests/e2e/catalog-seo-a11y.spec.ts:119-124`: detail routes must render a single `<h1>` inside `<article><header><h1>` and top-level list routes must render a single `<h1>`.

---

### 7. `app/components/post/List.vue` & `app/components/post/Detail.vue` (components)

**Analogs:** `app/components/project/ImportedList.vue` (lines 1-276) and `app/components/project/Detail.vue` (lines 1-255)

**Exact skeleton pattern** (`ImportedList.vue:79-135`, `Detail.vue:58-137`, `LiveSets.vue:105-153`):
```vue
    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-posts"
      aria-busy="true"
      class="flex flex-col gap-6 print:hidden"
    >
      <span
        role="status"
        aria-live="polite"
        class="sr-only"
      >{{ t('global.section_loading') }}</span>
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block h-6 w-20 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      ...
    </div>
```
Always pair with `const hydrated = ref(false); onMounted(() => { hydrated.value = true }); const routeLoading = useState<boolean>('route-loading', () => false); const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))` so SSR / no-JS renders zero skeletons (`tests/e2e/phase11.spec.ts:94`).

**Tag filter bar pattern** (`ImportedList.vue:142-186`):
- `role="group"`, `:aria-label="t('global.filter_by_tag')"`, `data-testid="tag-filter-bar"`
- `UButton` pills with `size="xs"`, `:color="selectedTag === tag ? 'primary' : 'neutral'"`, `:variant="selectedTag === tag ? 'solid' : 'subtle'"`, `:aria-pressed="..."`, `data-testid="tag-filter-${tag}"`, and collapse toggle past `MAX_VISIBLE_TAGS = 10`
- `TransitionGroup name="list-fade" tag="ul" class="portfolio-grid"`
- Empty states use `<UEmpty icon="lucide:search-x" ... />` and `<UEmpty icon="lucide:folder-open" ... />`
- Cards use `<UCard variant="subtle" ...>` inside `<NuxtLink :to="localePath(...)" class="group block h-full rounded-xl focus-inset-ring">` (note `focus-inset-ring` for cards with `overflow-hidden`).

**Detail header & prose pattern** (`Detail.vue:144-249`):
- `<UBreadcrumb :items="breadcrumbItems" />` + back `<UButton variant="link" color="neutral" leading-icon="lucide:arrow-left" />`
- `<h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">`
- Date in `<p class="font-mono text-xs uppercase tracking-wider text-muted">`
- Tags as `<UBadge color="neutral" variant="subtle" size="sm" />`
- Body inside `<div class="portfolio-prose"><ContentRenderer :value="page" /></div>`
- Mount `<CommentsSection :slug="slug" />` below the article content with `<USeparator />` and `print:hidden` for the comment form (optional print-friendly display for existing comments).

---

### 8. `app/components/comments/Section.vue`, `Form.vue`, `Item.vue` (components)

**Analogs:** `app/components/content/Contact.vue` (lines 1-262), `app/components/home/LiveSets.vue` (lines 1-311), `app/components/AssistantFallbackSlideover.vue` (lines 38-47)

**Form & validation pattern** (`Contact.vue:11-62, 108-206`):
```vue
<UAlert
  v-if="!isResendEnabled"
  color="info"
  variant="subtle"
  icon="lucide:info"
  :description="$t('contact.disabled')"
/>

<UCard variant="subtle">
  <UForm :state :schema class="flex w-full flex-col gap-4" @submit="onSubmit">
    <UFormField :label="..." name="authorName" required>
      <UInput v-model="state.authorName" type="text" icon="lucide:user" class="w-full" />
    </UFormField>
    <UFormField :label="..." name="body" required>
      <UTextarea v-model="state.body" autoresize class="w-full" :rows="4" />
    </UFormField>
    <UButton :loading :disabled="!enabled" color="primary" type="submit" trailing-icon="lucide:send" block>
      ...
    </UButton>
  </UForm>
</UCard>
```
**Honeypot field pattern:** Render an off-screen/visually-hidden field (`tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"`, CSS `sr-only` or `hidden`) bound to `state.website` (not `v-if="false"` so naive bots still fill it). Never label it in a way screen readers expose.

**Toast & error handling pattern** (`Contact.vue:52-60`):
- `const toast = useToast()`
- Handle HTTP `429` specifically (show localized rate-limit feedback using `Retry-After` if available) and `400`/`503`/`500` with clean localized EN/DE messages via `toast.add({ title: ..., color: 'error' })` or inline `<UAlert role="alert" color="error" variant="subtle" />`.

**XSS-safe plain-text rendering (`Item.vue`):**
- **NEVER** use `v-html` or Markdown rendering (`AssistantMessage.vue` uses `comark` for trusted AI output — do NOT copy that for anonymous user comments!).
- Render strictly via Vue mustache interpolation (`{{ comment.authorName }}`, `{{ comment.body }}`) inside `<p class="whitespace-pre-wrap break-words text-sm leading-relaxed text-toned">`. Vue automatically escapes `<`, `>`, `&`, `"`, `'`.
- Display timestamp with `<time :datetime="comment.createdAt">` formatted using `Intl.DateTimeFormat(locale.value === 'de' ? 'de-DE' : 'en-US', ...)`.

**Graceful degraded/static state:**
- When `!enabled` (GitHub Pages or Upstash unset), render `<UAlert color="info" variant="subtle" icon="lucide:info" :title="..." :description="..." />` — clear EN/DE unavailable/read-only notice, zero failed HTTP calls, zero console errors.

---

### 9. Server Handlers & Upstash Redis Pattern

**Analogs:**
- `server/emails/send.ts` (lines 1-111) — POST handler with rate limiting, lazy SDK init, Zod v4 validation, `createError`, `isHttpError` rethrow, opaque 500 logging
- `server/utils/rateLimit.ts` (lines 1-124) — HMAC-SHA256 IP hashing (`hashIp`), client IP extraction (`x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for` → `socket.remoteAddress`), `setResponseHeader(event, 'Retry-After', ...)` (works on both h3@1.x and Vitest's h3@2.x!)
- `server/assistant/chat.ts` (lines 1-116) — `ReadableStream` SSE/streaming pattern, config check returning `503`
- `server/api/flags.get.ts` (lines 1-21) — `eventHandler` GET pattern

**Exact POST handler structure** (`server/emails/send.ts:34-110`):
```typescript
function isHttpError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'statusCode' in err
}

export default defineEventHandler(async (event: H3Event) => {
  // 1. Per-IP sliding-window rate limit
  contactRateLimiter.enforce(event)

  // 2. Verify service configuration (lazy init — never crash at import time!)
  const config = useRuntimeConfig(event)
  const apiKey = (config.resendApiKey as string | undefined) || process.env.NUXT_PRIVATE_RESEND_API_KEY || ''
  if (!apiKey) {
    throw createError({ statusCode: 503, statusMessage: 'Contact service not configured' })
  }

  // 3. Parse and validate request body
  let body: unknown
  try {
    body = await readBody(event)
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact request' })
  }

  const parsed = contactRequestSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact request' })
  }
  // ...
  try {
    // Upstream call
  }
  catch (err) {
    if (isHttpError(err))
      throw err
    console.error('[emails/send] Unexpected error sending contact email')
    throw createError({ statusCode: 500, statusMessage: 'Failed to send message' })
  }
})
```

**Conditional route registration (`nuxt.config.ts:198-215`):**
```typescript
    'nitro:config': (config) => {
      if (process.env.NUXT_PRIVATE_RESEND_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/emails/send',
          handler: '~~/server/emails/send.ts',
        })
      }
      if (process.env.NUXT_PRIVATE_AI_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/assistant',
          handler: '~~/server/assistant/chat.ts',
        })
      }
    },
```
**Apply to Phase 12:**
- Put comment handlers in `server/comments/` (NOT `server/api/`!) and register them conditionally in `nuxt.config.ts` `nitro:config` when Upstash Redis env vars (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — or `NUXT_PRIVATE_UPSTASH_REDIS_REST_*` / Vercel Marketplace `KV_REST_API_*` fallback; decide cleanly in plan) are set and `!isGithubPages`.
- This guarantees GitHub Pages builds (`pnpm generate` with `NITRO_PRESET=github_pages`) omit comment server endpoints completely, matching `server/emails/send.ts` and `server/assistant/chat.ts`.
- Also expose `public.commentsEnabled` boolean in `runtimeConfig.public` (matching `resend` and `assistantEnabled` at `nuxt.config.ts:61-62`).
- Note on `server/comments/stream.get.ts`: use `setResponseHeaders` for `content-type: text/event-stream; charset=utf-8`, `cache-control: no-store, no-transform`, `connection: keep-alive`, `x-accel-buffering: no`, and return a `ReadableStream` that polls Upstash Redis for new comments after `Last-Event-ID` / cursor timestamp, sends heartbeat comments (`: ping\n\n`), and cleanly stops on `event.node.req.on('close', ...)` + bounded max stream duration compatible with Vercel Serverless fluid compute.
- Rate limiting: reuse HMAC-SHA256 IP hashing from `server/utils/rateLimit.ts` (GDPR-safe — no raw IPs stored!). Either add a Redis-backed sliding-window/fixed-window limiter in `server/utils/commentsStore.ts` using Upstash Redis `INCR`/`EXPIRE` (works across Vercel isolates!) with fallback to `createRateLimiter` in tests.
- All `/api/**` routes automatically inherit `'cache-control': 'no-store'` from `nuxt.config.ts:106-110`.

---

### 10. `app/components/layout/Navbar.vue`, `Footer.vue`, `app/utils/useNavigation.ts`

**Analogs:** self (`app/components/layout/Navbar.vue`, `app/components/layout/Footer.vue`, `app/utils/useNavigation.ts`)

- `useNavigation.ts:3-45`: `Navigation.key` is a literal union `'home' | 'experience' | 'about' | 'cv' | 'contact'`.
- `Navbar.vue:37-50`: `isActive(to)` highlights `'experience'` for `/experience`, `/works/*`, and `/writing/*`. If `/posts` is nested under Experience, extend `isActive` to check `postsTarget` too. If added as a top-level item, verify 375px mobile width does not overflow (`tests/e2e/navigation-and-i18n.spec.ts:75-78`) and keep the 5 existing `a#<id>` selectors intact.
- `Footer.vue:10-32`: `<nav :aria-label="$t('legal.footer_nav_label')">` — `tests/e2e/catalog-seo-a11y.spec.ts:116` asserts `footer nav` count is `1`, so keep links inside that single `<nav>`.

---

### 11. `i18n/locales/` & `.env.example`

**Analogs:** `i18n/locales/messages.ts` (lines 1-43), `i18n/locales/en/contact.json` (lines 1-41), `i18n/locales/en/legal.json` (lines 1-97), `.env.example` (lines 1-36)

- Add a dedicated namespace (e.g. `i18n/locales/{en,de}/posts.json` and/or `comments.json`) and register it for both `en` and `de` in `i18n/locales/messages.ts` (same pattern as `tour.json` and `legal.json`).
- **Do NOT add keys inside `global.errors`** — `tests/unit/errorHandling.test.ts:160` asserts the exact sorted key list of `global.errors`!
- Add `posts` key to both `i18n/locales/en/navigation.json` and `i18n/locales/de/navigation.json`.
- Update `i18n/locales/{en,de}/legal.json` `datenschutz` to disclose anonymous comments storage in Upstash Redis and IP-hashed rate limiting (GDPR transparency) — **keep** `'SoundCloud'` and `'Mixcloud'` inside `datenschutz.external_links.body` (`tests/unit/audio-embeds.test.ts:160-167`).
- Document Upstash Redis env vars as commented-out optional entries in `.env.example`, matching lines 1-10.

---

### 12. Test Patterns

#### Vitest Server Handler Test
**Analog:** `tests/server/emails.test.ts` (lines 1-209)
- File must end in `.test.ts` (`vitest.config.ts:5`: `include: ['tests/**/*.test.ts', 'tests/assistant/**/*.spec.ts']`).
- Mock `h3`'s `readBody` / `setResponseHeader` while preserving `actual` via `importOriginal`.
- Build synthetic `H3Event` with both `node.req`/`node.res` and Web `req`/`res` `Headers` so helpers work under h3@1.x and h3@2.x (`tests/server/emails.test.ts:39-56`).
- Stub `globalThis.useRuntimeConfig` in `beforeEach` and restore in `afterEach`.
- Test: unconfigured `503` without crashing at import time, Zod `400` rejections, honeypot silent drop/rejection, profanity/link guardrails, happy path persistence, upstream error `502`/`500` without leaking internals, `429` + `Retry-After` header, and hashed IP (assert raw IP string never passed to Redis mock).

#### Vitest i18n Parity Test
**Analog:** `tests/unit/audio-embeds.test.ts` (lines 110-170)
- Load both `en` and `de` JSON files from `i18n/locales/{en,de}/...` via `fs.readFileSync`.
- Assert identical key sets, non-empty trimmed strings, and matching `{interpolation}` tokens across EN and DE.

#### Playwright E2E Test
**Analogs:** `tests/e2e/phase11.spec.ts` (lines 1-270) and `tests/e2e/navigation-and-i18n.spec.ts` (lines 1-157)
- `playwright.config.ts:55` serves the **static build** (`node scripts/serve-static.mjs`), so `/api/**` routes are absent by default:
  - Test static GitHub Pages graceful degradation directly with `attachPageDiagnostics(page)` asserting zero console errors and zero failed `/api/**` requests.
  - Test live comment submission, XSS payload escaping (e.g. `<img src=x onerror=alert(1)>` rendered as text, zero `<img>` injected), validation errors, `429` feedback, and SSE real-time append using `page.route('**/api/comments/**', ...)`.
- Gate desktop-only / mobile-only assertions with `test.skip(testInfo.project.name !== 'desktop', ...)`.
- Reuse `assertNoHorizontalOverflow` and `assertCleanRouteRender` from `tests/e2e/helpers.ts`.

---

## Shared Patterns

### Graceful Degradation (Static & Unconfigured Builds)
**Sources:** `nuxt.config.ts:52-68, 198-215`, `app/composables/usePortfolioAssistant.ts:10`, `app/components/content/Contact.vue:108-115`
**Apply to:** `useComments.ts`, `CommentsSection.vue`, `CommentsForm.vue`, `server/comments/*`
- Conditionally register server handlers in `nuxt.config.ts` `nitro:config`.
- Expose boolean `runtimeConfig.public.commentsEnabled`.
- Return `503` inside handlers if env vars are missing at runtime (lazy init; never throw on import).
- Client skips all network calls when `!commentsEnabled` and shows clear EN/DE `<UAlert>` notice.

### Security & GDPR Hygiene
**Sources:** `server/utils/rateLimit.ts:47-49`, `server/emails/send.ts:26-28`, `app/components/mdc/ProseA.vue:22-24`
**Apply to:** `server/utils/commentsStore.ts`, `server/comments/*`, `app/components/comments/Item.vue`
- Hash client IPs with HMAC-SHA256 (`createHmac('sha256', namespace).update(ip).digest('hex').slice(0, 32)`); never persist raw IPs.
- Extract IP preferring `x-vercel-forwarded-for`, then `x-real-ip`, then first `x-forwarded-for`.
- Plain-text rendering only (`{{ ... }}`); zero `v-html`.
- No raw upstream error messages in HTTP responses.

### Skeleton & Motion / Print Contract
**Sources:** `app/components/project/ImportedList.vue:79-135`, `app/components/project/Detail.vue:58-137`, `app/components/home/LiveSets.vue:105-153`
**Apply to:** `app/components/post/List.vue`, `app/components/post/Detail.vue`, `app/components/comments/Section.vue`
- `data-testid="section-skeleton-..."`, `aria-busy="true"`, `print:hidden`
- Screen-reader `<span role="status" aria-live="polite" class="sr-only">{{ t('global.section_loading') }}</span>`
- `<USkeleton as="span" role="presentation" aria-hidden="true" class="block ... animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden" />`
- Gate skeleton with `hydrated.value && routeLoading.value` (plus `status === 'pending'`) so no-JS/SSR and print never display skeletons.

### Existing Test Invariants (Regression Guardrails)

| Test File | Exact Assertion | How Phase 12 Avoids Breaking It |
|-----------|-----------------|----------------------------------|
| `tests/importer/schema.test.ts:81` | `expect([...CONTENT_TYPES]).toEqual(['experience', 'education', 'skills', 'certifications', 'project', 'profile'])` | Do NOT add `'posts'` to `CONTENT_TYPES`; create `schemas/post-frontmatter.ts` |
| `tests/importer/schema.test.ts:89` | `schemas/content-frontmatter.ts` imports only `'zod'` | Leave `schemas/content-frontmatter.ts` untouched |
| `tests/importer/phase4-sections.test.ts:83-99` | Loops `CONTENT_TYPES` checking exact files in `content/{en,de}/<type>` | Keep `'posts'` out of `CONTENT_TYPES` |
| `tests/importer/collections.test.ts:31-35` | `content.config.ts` literally contains ``exclude: [...importedExcludes('en')]`` and ``exclude: [...importedExcludes('de')]`` | Add `` `${locale}/posts/**` `` *inside* the `importedExcludes()` helper, keeping the `exclude:` line verbatim |
| `tests/unit/errorHandling.test.ts:160` | Exact 14 keys in `global.errors` in both EN and DE | Put post/comment strings in new `posts.json` / `comments.json` namespace (not `global.errors`) |
| `tests/unit/audio-embeds.test.ts:160-167` | `legal.json` `datenschutz.external_links.body` contains `'SoundCloud'` and `'Mixcloud'` in EN and DE | Preserve both strings when adding comments/Redis disclosure to `legal.json` |
| `tests/unit/cache-rules.test.ts:18-100` | Exact `routeRules` values (`/api/**` = `'no-store'`, no HTML/root rules, no unhashed `immutable`) | Leave `routeRules` untouched; `/api/comments/**` automatically inherits `no-store` |
| `tests/assistant/corpus.spec.ts:57-68` | `KNOWN_ROUTES.en` length matches the 6 imported dirs + `/en/contact`; regex matches `^/en/(contact|cv|experience|works|writing)` | Do not add posts to `importer/corpus.ts` unless updating this test intentionally |
| `tests/e2e/navigation-and-i18n.spec.ts:24-79` | Walks `a#home`, `a#experience`, `a#about`, `a#cv`, `a#contact`; checks mobile 375px navbar fits inside viewport | Keep existing nav IDs; verify 375px width if adding a navbar link |
| `tests/e2e/catalog-seo-a11y.spec.ts:75-124` | `de-DE.xml` excludes `noindex` fallback routes; `footer nav` count === `1`; single `<h1>` per page (`article > header > h1` on details) | Ensure fallback DE posts emit `noindex, follow`; keep footer links in the existing `<nav>` |
| `vitest.config.ts:5` | Vitest includes `tests/**/*.test.ts` and `tests/assistant/**/*.spec.ts` | Name new unit/server tests `*.test.ts` and Playwright tests `tests/e2e/*.spec.ts` |

---

## No Analog Found

Files with no direct existing analog in the repo (planner should specify carefully using Phase 12 `12-CONTEXT.md` + Upstash Redis / SSE best practices):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `server/utils/commentsStore.ts` | service / storage | CRUD (Upstash Redis REST) | No Redis or database persistence layer exists in the repo yet (`@upstash/redis` is not yet installed in `package.json`) |
| `server/utils/commentsModeration.ts` | utility / guardrails | transform | No profanity/link moderation guardrail utility exists yet (only HTML escaping in `server/emails/send.ts` and Zod validation in `schemas/contact.ts`) |
| `server/comments/stream.get.ts` | handler | streaming (SSE) | Existing streaming endpoint (`server/assistant/chat.ts`) uses AI SDK `createUIMessageStreamResponse` for POST, not raw `text/event-stream` GET SSE with heartbeat/reconnect |
| `app/components/comments/Item.vue` | component | transform (plain-text render) | Existing `AssistantMessage.vue` parses Markdown with `comark`; comments require strict plain-text interpolation only (zero `v-html`, zero Markdown parser) |

---

## Metadata

**Analog search scope:** `schemas/`, `content.config.ts`, `nuxt.config.ts`, `app/composables/`, `app/pages/`, `app/components/`, `app/utils/`, `server/`, `i18n/locales/`, `tests/`, `.env.example`, `.github/workflows/pages.yml`, `package.json`, `vitest.config.ts`, `playwright.config.ts`
**Files scanned:** ~42 files read / grepped across tracked git source
**Pattern extraction date:** 2026-12-28
