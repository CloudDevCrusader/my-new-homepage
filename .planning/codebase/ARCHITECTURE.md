<!-- refreshed: 2026-12-06 -->
# Architecture

**Analysis Date:** 2026-12-06

## System Overview

This is a **monorepo with two independent Nuxt 4 applications** plus reference portfolio material:

```text
┌──────────────────────────────────────────────────────────────────┐
│                     Root Repository                               │
│         (my-new-homepage — CloudDevCrusader)                      │
├──────────────────────────────┬──────────────────────────────────┤
│                              │                                  │
▼                              ▼                                  ▼
┌──────────────────────────┐  ┌──────────────────────────┐  ┌──────────────────┐
│   my-canvas/             │  │ markuswagner.cloud/      │  │  notion-export/  │
│ Portfolio App            │  │ Starter Template         │  │ Reference        │
│ (Full-featured)          │  │ (Simple Hub)             │  │ Material         │
└──────────────────────────┘  └──────────────────────────┘  └──────────────────┘
   │                            │
   ├─ app/                       ├─ app/
   ├─ server/                    ├─ assets/
   ├─ content/                   └─ components/
   ├─ i18n/
   └─ node_modules               └─ node_modules
```

## Component Responsibilities

| Component | Responsibility | File/Directory |
|-----------|----------------|-----------------|
| **my-canvas App** | Full portfolio with dynamic content, i18n, blog, contact form | `my-canvas/` |
| **markuswagner.cloud App** | Simple landing/template site with Nuxt UI | `markuswagner.cloud/` |
| **Page Router** | Nuxt file-based routing via `app/pages/` | `{app}/app/pages/` |
| **Components** | UI elements (layout, settings, project cards, etc.) | `{app}/app/components/` |
| **Content Layer** | Markdown-driven content via @nuxt/content | `my-canvas/content/` |
| **Server API** | H3 event handlers for backend logic | `my-canvas/server/` |
| **Composables** | Reusable Vue composition functions | `my-canvas/app/composables/` |
| **i18n** | Multi-language support (en/fr) | `my-canvas/i18n/` |
| **Assets** | Styles, icons, static resources | `{app}/app/assets/` |

---

## Layer Overview

### **my-canvas: Content-Driven Portfolio**

**Pattern:** Nuxt + Content + Server + i18n

**Layers (top to bottom):**

1. **UI Layer**
   - Entry: `my-canvas/app/app.vue`
   - Root page: `my-canvas/app/pages/[...slug].vue` (catch-all dynamic route)
   - Components by feature:
     - Layout: `my-canvas/app/components/layout/` (Navbar, Footer, ScrollToTop)
     - Content sections: `my-canvas/app/components/content/` (Home, Works, Writing, About, Contact)
     - Domain-specific: `my-canvas/app/components/home/`, `about/`, `project/`, `settings/`
   - Layout wrapper: `my-canvas/app/layouts/default.vue`

2. **Data & State Layer**
   - Content collections: Markdown files with Zod schema validation
     - Pages: `my-canvas/content/en/` and `my-canvas/content/fr/`
     - Articles: `my-canvas/content/en/articles/*.md`
     - Projects: `my-canvas/content/en/projects/*.json`
     - FAQ/Stack: `my-canvas/content/{en|fr}/faq.json`, `stack.json`
   - Config: `my-canvas/app/app.config.ts` (profile, socials, SEO, UI theming)
   - i18n locales: `my-canvas/i18n/locales/` (message catalogs)

3. **Business Logic Layer**
   - Composables: `my-canvas/app/composables/useClipboard.ts` (clipboard operations)
   - Utils: `my-canvas/app/utils/useNavigation.ts`, `useString.ts` (helpers)
   - Content query: Nuxt Content API via `queryCollection()` in pages

4. **Server Layer**
   - Email API: `my-canvas/server/emails/send.ts` (Resend integration)
   - Demo API: `my-canvas/server/api/hello.ts`
   - Sitemap: `my-canvas/server/routes/sitemap.xml.ts`
   - Type definitions: `my-canvas/server/tsconfig.json`

### **markuswagner.cloud: Nuxt UI Template**

**Pattern:** Nuxt + UI Components (minimal feature set)

**Layers:**

1. **UI Layer**
   - Entry: `markuswagner.cloud/app/app.vue` (UHeader, UMain, UFooter)
   - Pages: `markuswagner.cloud/app/pages/index.vue` (single landing page)
   - Components: `markuswagner.cloud/app/components/` (AppLogo, TemplateMenu)

2. **Configuration Layer**
   - App config: `markuswagner.cloud/app/app.config.ts` (basic SEO setup)
   - Styles: `markuswagner.cloud/app/assets/css/main.css`

---

## Data Flow

### **my-canvas: Dynamic Content Request**

```
1. User visits /en/works (or any path)
   └─ app/pages/[...slug].vue:line 8-10
      └─ Extracts slug from route.params

2. Query content collection
   └─ app/pages/[...slug].vue:line 12-14
      └─ useAsyncData() + queryCollection('content_en').path(path).first()
      └─ Loaded from content/*.md with Zod schema validation

3. Render page
   └─ app/pages/[...slug].vue:line 32-37
      └─ <ContentRenderer> component
      └─ Applies localeProperties (dir, lang)

4. Interactive features
   └─ app/pages/[...slug].vue:line 24-29 (keyboard shortcut)
      └─ Meta+O copies profile.email
      └─ Uses composable: useClipboard()
```

### **my-canvas: Email Contact Flow**

```
1. Contact form submission
   └─ app/components/content/Contact.vue (assumed)
      └─ POST /api/emails/send

2. Server endpoint
   └─ server/emails/send.ts:line 6-28
      └─ Parse body: { email, subject, message, phone, fullname }
      └─ Initialize Resend client
      └─ Send HTML email to contact@hrcd.fr

3. Response
   └─ Return { success } or { error }
```

### **markuswagner.cloud: Static Page Flow**

```
1. User visits /
   └─ app/pages/index.vue
      └─ Static template with UPageHero, UPageSection, UPageCTA

2. Render layout
   └─ app/app.vue (UApp wrapper)
      └─ UHeader, UMain, USeparator, UFooter

3. Navigation
   └─ GitHub link (external)
   └─ Color mode toggle (light/dark)
```

---

## Key Abstractions

### **Content Collection System (my-canvas)**

**What it represents:** Schema-validated, type-safe content sourced from Markdown and JSON files

**Location:** `my-canvas/content.config.ts`

**Pattern:**
```typescript
export const collections = {
  content_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: { include: 'en/**/*.md', exclude: ['en/articles/*.md'], prefix: '/en' },
      schema: commonContentSchema,
    }),
  ),
  articles_en: defineCollection(...),
  projects_en: defineCollection(...),
  // Duplicate for French (content_fr, articles_fr, projects_fr)
  stack: defineCollection(...),
  faq_en: defineCollection(...),
}
```

**Usage in pages:** `queryCollection('content_en').path(path).first()`

### **i18n Localization (my-canvas)**

**What it represents:** Multi-language support with prefix strategy (e.g., `/en/works`, `/fr/works`)

**Location:** `my-canvas/i18n/i18n.config.ts`, `my-canvas/i18n/locales/`

**Configuration:**
- Strategy: `prefix` (URL includes locale code)
- Locales: `en`, `fr`
- Browser detection with cookie fallback

---

## Entry Points

### **my-canvas Application**

**Primary Entry:**
- **File:** `my-canvas/app/app.vue`
- **Triggers:** Application bootstrap (Nuxt startup)
- **Responsibilities:**
  - Wraps app in `<Html>` with i18n locale
  - Provides `<UApp>` from Nuxt UI for theming
  - Loads `<NuxtLayout>` and `<NuxtPage>`
  - Renders `<Toaster>` for notifications
  - Background pattern decorator

**Routing Entry:**
- **File:** `my-canvas/app/pages/[...slug].vue`
- **Triggers:** Any path not matching specific routes
- **Responsibilities:**
  - Catch-all handler for all content routes
  - Queries @nuxt/content collection
  - Renders via ContentRenderer (Markdown to HTML)
  - Keyboard shortcuts (Meta+O for email copy)

**Server Endpoints:**
- **Email Send:** `my-canvas/server/emails/send.ts` → POST `/api/emails/send`
  - Triggered by contact form submission
  - Sends via Resend
  - Returns error/success

### **markuswagner.cloud Application**

**Entry:**
- **File:** `markuswagner.cloud/app/app.vue`
- **Triggers:** Application bootstrap
- **Responsibilities:**
  - UApp wrapper (Nuxt UI context)
  - UHeader with logo, menu, color mode toggle
  - UMain content area
  - USeparator and UFooter

**Page:**
- **File:** `markuswagner.cloud/app/pages/index.vue`
- **Triggers:** Route `/`
- **Responsibilities:**
  - Landing page with hero, features, CTA
  - Links to GitHub, Nuxt UI docs

---

## Architectural Constraints

- **Threading:** Single-threaded event loop (Node.js); Nitro server runs in-process
- **Global state:** Nuxt auto-imports composables; app config is singleton via `useAppConfig()`
- **Circular imports:** None detected; content system uses one-way dependency to collections
- **Package Manager:** pnpm (workspace-aware) with lockfiles: `pnpm-lock.yaml` per app
- **Environment Secrets:** Resend API key via `NUXT_PRIVATE_RESEND_API_KEY`; i18n cookie storage in browser
- **Content Schema Validation:** Zod schemas enforce structure at collection definition time

---

## Anti-Patterns

### **Unsafe DOM Manipulation (my-canvas)**

**What happens:** `useClipboard()` composable creates a temporary DOM `<input>`, selects it, runs `document.execCommand('copy')`, then removes it.

**Why it's wrong:**
- `execCommand('copy')` is deprecated; modern API is `navigator.clipboard.writeText()`
- DOM manipulation is fragile and doesn't work reliably in all contexts
- No error handling if clipboard write fails

**Do this instead:** Use native `navigator.clipboard.writeText()` for copy operations:
```typescript
// Recommended pattern for useClipboard
export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch (err) {
    console.error('Copy failed', err)
  }
}
```

### **Unvalidated Server Input (my-canvas)**

**What happens:** `server/emails/send.ts` reads body fields (email, subject, message, phone, fullname) and directly interpolates into HTML email without sanitization.

**Why it's wrong:**
- Email injection risk: attacker can inject `\r\n` to add headers
- XSS in email: HTML is rendered without escaping special characters
- No type validation; Zod not applied at handler level

**Do this instead:** Validate input with Zod, sanitize for HTML context:
```typescript
import DOMPurify from 'isomorphic-dompurify'
const schema = z.object({ email: z.string().email(), /* ... */ })
const body = schema.parse(await readBody(event))
// Escape HTML or use template library
html: `<li>Name: ${DOMPurify.sanitize(body.fullname)}</li>`
```

---

## Error Handling

**Strategy:** Catch-and-return for server handlers; error boundaries for pages via error.vue

**Patterns:**
- **Server errors:** `server/emails/send.ts` wraps try-catch, returns `{ error }`
- **Missing content:** `app/pages/[...slug].vue:line 11` throws 404 via `createError()`
- **Page fallback:** `app/error.vue` renders Nuxt error page

---

## Cross-Cutting Concerns

**Logging:**
- Not centralized; server uses console.error
- Client-side: none visible in current codebase

**Validation:**
- Content: Zod schemas in `content.config.ts` (compile-time)
- Server input: Body parsing only; no Zod schema wrapping handlers
- Type safety: TypeScript at build time

**Authentication:**
- None currently implemented
- Can be added via Nuxt server middleware or external provider (Auth.js, Supabase, etc.)

**SEO:**
- @nuxtjs/seo module in my-canvas
- useSeoMeta() in markuswagner.cloud
- Sitemap generation in my-canvas via `server/routes/sitemap.xml.ts`
- Open Graph metadata via collections schema

---

*Architecture analysis: 2026-12-06*
