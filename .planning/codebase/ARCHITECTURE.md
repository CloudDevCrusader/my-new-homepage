---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
<!-- refreshed: 2026-12-21 -->
# Architecture

**Analysis Date:** 2026-12-21

## System Overview

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                 Build-Time / Offline Ingestion Pipeline                    │
├──────────────────────┬───────────────────────┬────────────────────────────┤
│   Notion Export      │  Offline Importer     │  German Overrides & Config │
│  `notion-export/`    │  `importer/run.ts`    │  `importer/overrides/de/`  │
│  (read-only source)  │  `importer/cli.ts`    │  `importer/contact-allow*` │
└──────────┬───────────┴───────────┬───────────┴──────────────┬─────────────┘
           └───────────────────────┼──────────────────────────┘
                                   ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                Generated & Authored Build Artifacts                        │
├──────────────────────┬───────────────────────┬────────────────────────────┤
│  Localized Markdown  │  Static Public Assets │  AI Corpus & Route Lists   │
│  `content/{en,de}/`  │  `public/notion/`     │  `server/assistant/        │
│  `content.config.ts` │  `public/llms*.txt`   │   corpus.generated.ts`     │
└──────────┬───────────┴───────────┬───────────┴──────────────┬─────────────┘
           │                       │                          │
           ▼                       ▼                          ▼
┌───────────────────────────────────────────────────────────────────────────┐
│               Nuxt 4 Application (`app/`, `nuxt.config.ts`)               │
├──────────────────────┬───────────────────────┬────────────────────────────┤
│  Pages & Layouts     │  Composables & Utils  │  Client Plugins            │
│  `app/pages/`        │  `app/composables/`   │  `app/plugins/*.client.ts` │
│  `app/layouts/`      │  `app/utils/`         │  (theme, AOS, route mask)  │
│  `app/components/`   │  `schemas/` (Zod v4)  │                            │
└──────────┬───────────┴───────────┬───────────┴──────────────┬─────────────┘
           │                       │                          │
           ▼                       │                          ▼
┌──────────────────────────────┐   │   ┌────────────────────────────────────┐
│  Nuxt Content v3 (SQLite)    │   │   │ Conditional Nitro Server Handlers  │
│  14 typed collections        │   │   │ (registered via `nitro:config`)    │
│  Prerendered -> `.output/`   │   │   │ - `POST /api/assistant`            │
│  PDF export -> `public/cv/`  │   │   │   `server/assistant/chat.ts`       │
└──────────────────────────────┘   │   │ - `POST /api/emails/send`          │
                                   │   │   `server/emails/send.ts`          │
                                   │   └──────────────────┬─────────────────┘
                                   │                      ▼
                                   │   ┌────────────────────────────────────┐
                                   └──►│ External Services                  │
                                       │ - Google Gemini (`@ai-sdk/google`) │
                                       │ - Resend (`resend`)                │
                                       │ - Vercel Analytics / Speed Insights│
                                       │ - Calendly (`nuxt-calendly`)       │
                                       └────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root App Shell | Mounts `<UApp>`, animated background, scroll-to-top, active layout, and route-loading mask | `app/app.vue` |
| Default Layout | Attaches SEO i18n `<head>`, fixed theme picker, language toggle, navbar, `<ClientOnly>` AI drawer, and footer | `app/layouts/default.vue` |
| Nuxt Configuration | Configures modules, i18n prefix routing, prerender seed routes, runtimeConfig, and conditional Nitro API hooks | `nuxt.config.ts` |
| Content Collections | Defines 12 imported Notion collections (`<type>_<locale>`) plus 2 MDC page collections (`content_en`, `content_de`) | `content.config.ts` |
| Shared Schemas | Single source of truth for Zod v4 frontmatter (`frontmatterSchema`) and assistant request/citation/answer schemas | `schemas/content-frontmatter.ts`, `schemas/assistant.ts` |
| Imported Content Composable | Allowlisted collection querying with deterministic EN fallback and `hasFallback` tracking for SEO `noindex` | `app/composables/useImported.ts` |
| Offline Notion Importer | Deterministic ETL from `notion-export/` + `importer/overrides/de/` to `content/`, `public/notion/`, `public/llms*.txt`, and `corpus.generated.ts` | `importer/cli.ts`, `importer/run.ts` |
| AI Assistant Backend | Per-IP rate limiting, input validation, grounded prompt assembly, model factory, and streaming citation allowlist filtering | `server/assistant/chat.ts`, `server/assistant/guardrails.ts`, `server/assistant/prompt.ts`, `server/assistant/provider.ts`, `server/assistant/citations.ts` |
| AI Assistant Frontend | Chat state (`@ai-sdk/vue`), slideover UI, EU AI Act Art. 50 disclosure, and AST-sanitized Markdown rendering | `app/composables/usePortfolioAssistant.ts`, `app/components/AssistantDrawer.vue`, `app/components/AssistantMessage.vue`, `app/utils/assistantMarkdown.ts` |
| Contact Email Handler | Sends contact form submissions via Resend when `NUXT_PRIVATE_RESEND_API_KEY` is configured | `server/emails/send.ts` |
| Theme Engine | Manages 5 themes (`dracula`, `emerald`, `nord`, `sunset`, `daylight`), Nuxt UI color overrides, color mode, and `localStorage` | `app/utils/themes.ts`, `app/composables/usePortfolioTheme.ts`, `app/plugins/theme.client.ts` |
| Motion & Navigation Coordination | Coordinates View Transitions, delayed route-loading mask, and above-the-fold AOS reveal suppression | `app/plugins/route-loading.client.ts`, `app/plugins/aos-refresh.client.ts` |
| CV Print & PDF Generator | Renders printable EN/DE CV sheet and generates static A4 PDFs via headless Playwright Chromium | `app/pages/cv.vue`, `scripts/generate-cv-pdf.mjs` |
| Assistant Eval Harness | Runs Promptfoo structured grounding evaluations directly against `generateGroundedAnswer()` | `evals/generate-grounded-answer.ts`, `server/assistant/generate.ts` |

## Pattern Overview

**Overall:** Static-first Nuxt 4 content application backed by a deterministic offline ETL importer, paired with opt-in serverless Nitro endpoints for AI Q&A and email delivery.

**Key Characteristics:**
- **Offline ETL + Static Prerendering:** Portfolio records originate in a read-only Notion export (`notion-export/`), are transformed deterministically by `importer/run.ts` into validated Markdown and TypeScript artifacts, and are statically prerendered via `nuxt generate` into `.output/public`.
- **Feature-Flagged Serverless Endpoints:** API routes live outside `server/api/` and are conditionally registered in `nuxt.config.ts` (`hooks['nitro:config']`) only when their private API keys exist. Static targets (such as GitHub Pages) omit the handlers and gracefully degrade in the UI via `runtimeConfig.public`.
- **Single-Schema Validation Boundary:** `schemas/content-frontmatter.ts` is kept dependency-free (Zod only) so the importer (`tsx`), test runner (`vitest`), and Nuxt Content (`jiti`) all validate against identical frontmatter definitions.
- **Locale-Prefixed Routing with Deterministic EN Fallback:** Every user-facing route is prefixed with `/en` or `/de` (`i18n.strategy: 'prefix'`). Imported collections fall back to English records when German overrides are absent, and pages surface `hasFallback` to emit `robots: noindex, follow`.
- **Defense-in-Depth Rendering:** Untrusted Markdown from both imported Notion files (`app/components/mdc/ProseA.vue`, `app/components/mdc/ProseImg.vue`) and streamed LLM responses (`server/assistant/citations.ts`, `app/utils/assistantMarkdown.ts`) passes through scheme and route allowlists before reaching the DOM.

## Layers

**Offline Ingestion & Artifact Generation Layer:**
- Purpose: Convert read-only Notion markdown/CSV exports and German overrides into validated, PII-screened application content, static media, `llms.txt` discovery docs, and the assistant corpus.
- Location: `importer/`
- Contains: Discovery (`discover.ts`), heading/role splitters (`split.ts`, `experience.ts`, `profile.ts`), CSV merger (`csv.ts`, `merge.ts`), asset/link rewriters (`assets.ts`, `links.ts`, `clean.ts`, `slug.ts`), override loader (`overrides.ts`), writers (`write.ts`, `llms.ts`, `corpus.ts`, `report.ts`), and CLI entrypoint (`cli.ts`).
- Depends on: `schemas/content-frontmatter.ts`, `notion-export/`, `importer/contact-allowlist.json`, `importer/overrides/de/`.
- Used by: Build/authoring workflow (`pnpm import:notion`), producing inputs consumed by `content.config.ts`, `nuxt.config.ts`, `server/assistant/`, and `public/`.

**Schema & Contract Layer:**
- Purpose: Define runtime-validated data contracts shared across CLI, server, client, and eval pipelines.
- Location: `schemas/`
- Contains: `schemas/content-frontmatter.ts` (`LOCALES`, `CONTENT_TYPES`, `frontmatterSchema`, `collectionSchema`) and `schemas/assistant.ts` (`assistantRequestSchema`, `citationSchema`, `groundedAnswerSchema`).
- Depends on: `zod` (v4).
- Used by: `content.config.ts`, `importer/write.ts`, `importer/run.ts`, `app/composables/useImported.ts`, `server/assistant/chat.ts`, `server/assistant/generate.ts`.

**Content & Localization Layer:**
- Purpose: Store localized MDC pages, imported portfolio records, and UI copy dictionaries.
- Location: `content/`, `i18n/`, `content.config.ts`
- Contains: Hand-authored MDC pages (`content/{en,de}/{1.index,4.about,5.contact}.md`), importer-generated collections (`content/{en,de}/{experience,education,skills,certifications,project,profile}/*.md`), and JSON i18n catalogs (`i18n/locales/{en,de}/*.json` aggregated in `i18n/locales/messages.ts`).
- Depends on: `schemas/content-frontmatter.ts`, `@nuxt/content`, `@nuxtjs/seo/content`, `@nuxtjs/i18n`.
- Used by: `app/pages/`, `app/components/`, `app/composables/useImported.ts`.

**Presentation & Page Layer:**
- Purpose: Render localized portfolio views, interactive theme/language controls, contact form, printable CV, and AI assistant drawer.
- Location: `app/pages/`, `app/layouts/`, `app/components/`, `app/assets/`
- Contains: Route pages (`[...slug].vue`, `experience.vue`, `cv.vue`, `works/`, `writing/`, `impressum.vue`, `datenschutz.vue`), MDC page wrappers (`app/components/content/`), domain components (`home/`, `about/`, `experience/`, `project/`, `settings/`, `layout/`, `mdc/`), and Tailwind CSS v4 + Nuxt UI theme tokens (`app/assets/style/main.css`).
- Depends on: `app/composables/`, `app/utils/`, `@nuxt/ui`, `@nuxt/content`, `@nuxtjs/mdc`, `@nuxtjs/i18n`.
- Used by: Nuxt router and Nitro static prerenderer.

**Client State, Composables & Plugins Layer:**
- Purpose: Encapsulate data fetching, URL base-path resolution, chat transport, theming, and client lifecycle coordination.
- Location: `app/composables/`, `app/utils/`, `app/plugins/`
- Contains: `useImported.ts`, `usePortfolioAssistant.ts`, `usePortfolioTheme.ts`, `useAssetPath.ts`, `useClipboard.ts`, `assistantMarkdown.ts`, `themes.ts`, `useNavigation.ts`, `useString.ts`, and client-only plugins (`theme.client.ts`, `route-loading.client.ts`, `aos-refresh.client.ts`).
- Depends on: Nuxt auto-imports, `@nuxt/content`, `@ai-sdk/vue`, `@nuxtjs/mdc`, `aos`, `ufo`.
- Used by: `app/app.vue`, `app/layouts/default.vue`, `app/pages/`, `app/components/`.

**Conditional Server / Nitro Layer:**
- Purpose: Handle runtime POST requests for the grounded AI assistant and Resend contact email delivery.
- Location: `server/assistant/`, `server/emails/`
- Contains: Streaming chat handler (`chat.ts`), structured eval generator (`generate.ts`), guardrails (`guardrails.ts`), system prompt builder (`prompt.ts`), model factory (`provider.ts`), citation stream filter (`citations.ts`), generated corpus (`corpus.generated.ts`), and Resend handler (`server/emails/send.ts`).
- Depends on: `h3`, `ai`, `@ai-sdk/google`, `resend`, `schemas/assistant.ts`, Nitro `useRuntimeConfig`.
- Used by: `nuxt.config.ts` (`nitro:config` hook), `app/composables/usePortfolioAssistant.ts`, `app/components/content/Contact.vue`, `evals/generate-grounded-answer.ts`.

## Data Flow

### Primary Request Path (Localized Portfolio Page)

1. User navigates to a localized route (e.g., `/en`, `/de/works/apollo-kpi-dashboard`, `/en/cv`, `/de/about`).
2. Route resolves to either a dedicated page (`app/pages/works/[slug].vue`, `app/pages/cv.vue`, `app/pages/experience.vue`, `app/pages/writing/[slug].vue`, `app/pages/impressum.vue`, `app/pages/datenschutz.vue`) or the catch-all MDC page (`app/pages/[...slug].vue`).
3. Page calls `useAsyncData()` backed by either `queryCollection('content_<locale>')` (`app/pages/[...slug].vue:12`) or `useImported.ts` helpers (`queryImportedListWithSource`, `queryImportedProjectWithSource` in `app/composables/useImported.ts:28-71`).
4. For non-English locales, `useImported.ts` merges localized records over English base records by normalized path ID (`app/composables/useImported.ts:35-39`) and sets `hasFallback` / `sourceLocale`.
5. Missing records throw `createError({ statusCode: 404 })`, handled by `app/error.vue`.
6. Metadata is emitted via `app/components/FolioMeta.vue` or `useSeoMeta()` (setting `noindex, follow` on fallback DE pages), and Markdown bodies render via `<ContentRenderer>` using safe prose overrides (`app/components/mdc/ProseA.vue`, `app/components/mdc/ProseImg.vue`).
7. On client navigation, `app/plugins/route-loading.client.ts` coordinates the 150ms delayed route mask with View Transitions, and `app/plugins/aos-refresh.client.ts` (`enforce: 'pre'`) settles above-the-fold `[data-aos]` elements before snapshot capture.

### Offline Content Ingestion Flow (`pnpm import:notion`)

1. `importer/cli.ts:12` invokes `runImport({ input: './notion-export', out: '.' })`.
2. `importer/run.ts:57` locates the root Notion portfolio Markdown and asset folder via `discoverRoot()`.
3. Root content is split into `profile` (with PII stripped via `importer/contact-allowlist.json`), `experience` roles (`splitExperience`), `education`, `skills`, and `certifications` (`importer/run.ts:65-89`).
4. CSV databases (`discoverCsvs`) are parsed and merged with company/personal project subpages (`discoverProjects`) by normalized title (`importer/run.ts:92-136`).
5. `resetGenerated()` clears `content/{en,de}/<type>` and `public/notion/`, then `writePage()` validates every record with `frontmatterSchema.parse()` and writes English Markdown (`importer/run.ts:138-140`, `importer/write.ts:16-26`).
6. German overrides in `importer/overrides/de/` are loaded and merged over matching English records (`importer/run.ts:141-155`), failing fast if an override references a non-existent English ID.
7. `writeLlmsArtifacts()` writes deterministic `public/llms.txt` and `public/llms-full.txt` (`importer/run.ts:158`).
8. `writeCorpusManifest()` emits PII-screened EN+DE `PORTFOLIO_CORPUS_MD` and `KNOWN_ROUTES` to `server/assistant/corpus.generated.ts`, enforcing a 40 KB green / 100 KB hard size budget (`importer/run.ts:166`, `importer/corpus.ts:119-128`).
9. Referenced media assets are copied into `public/notion/` and `import-report.md` is written (`importer/cli.ts:15`).

### AI Assistant Streaming Q&A Flow

1. User opens `<AssistantDrawer>` (`app/components/AssistantDrawer.vue`, mounted client-only in `app/layouts/default.vue:16-18`) and submits a question via `usePortfolioAssistant().submitQuestion()` (`app/composables/usePortfolioAssistant.ts:20-25`).
2. `@ai-sdk/vue` `useChat` sends `POST /api/assistant` with `{ messages, locale }` via `DefaultChatTransport`.
3. `server/assistant/chat.ts:47` runs `enforceRateLimit(event)` (5 req/1 min burst, 15 req/10 min window per salted IP hash in `server/assistant/guardrails.ts:36-70`).
4. Request body is validated with `assistantRequestSchema` (`schemas/assistant.ts:5`), then history is bounded via `trimAndValidateMessages()` (max 12 messages, 500 chars/turn, 6,000 chars total, no ASCII control chars).
5. `buildSystemPrompt(locale)` (`server/assistant/prompt.ts:6`) constructs a cache-friendly prompt containing grounding rules, `<portfolio_corpus>`, and `<allowed_routes>`.
6. `streamText()` calls `createAssistantModel(config)` (`server/assistant/provider.ts:18`, Google Gemini `gemini-2.5-flash`, temperature 0.2, max 700 output tokens, 15s timeout, thinking budget 0).
7. `filterCitationStream()` (`server/assistant/chat.ts:17-45`, `server/assistant/citations.ts:57-76`) incrementally filters every streamed `text-delta`, stripping images and downgrading any link outside `KNOWN_ROUTE_PATHS[locale]` to plain text before bytes reach the browser.
8. Client `<AssistantMessage>` (`app/components/AssistantMessage.vue:42-66`) re-parses and AST-sanitizes the Markdown via `parseAssistantMarkdown()` (`app/utils/assistantMarkdown.ts:205-220`) against `runtimeConfig.public.assistantRoutes`, rendering internal links exclusively via `NuxtLink`.

### CV PDF Generation Flow (`pnpm generate:cv`)

1. `pnpm generate` prerenders `/en/cv` and `/de/cv` into `.output/public/{en,de}/cv.html`.
2. `scripts/generate-cv-pdf.mjs:159` verifies the prerendered HTML files exist and starts a local ephemeral HTTP server bound to `127.0.0.1`.
3. Headless Playwright Chromium navigates to `/en/cv` and `/de/cv`, enables `media: 'print'`, awaits `document.fonts.ready` and image completion, renders A4 PDFs, and validates `%PDF-` header + minimum size (`>= 5120` bytes) before saving to `public/cv/markus-wagner-cv-{en,de}.pdf`.

**State Management:**
- **Server/SSR Shared State:** Nuxt `useState` for `portfolio-theme` (`app/composables/usePortfolioTheme.ts:2`) and `route-loading` (`app/app.vue:6`, `app/plugins/route-loading.client.ts:19`), plus `useAsyncData` keyed by locale/slug/kind for all Nuxt Content queries.
- **Persistent Client State:** `localStorage['portfolio-theme']` for theme preference (`app/utils/themes.ts:19`) and cookie `i18n_redirected` for locale (`nuxt.config.ts:144`).
- **Ephemeral UI State:** Component-local `ref`s (`AssistantDrawer.vue`, `LanguageToggle.vue`, `ThemePicker.vue`, `Contact.vue`) and `@ai-sdk/vue` `useChat` internal reactive state.
- **Server Process State:** In-memory `Map` (`memoryStore`) inside `server/assistant/guardrails.ts:15` for per-IP rate limiting.

## Key Abstractions

**Imported Content Collections (`useImported.ts`):**
- Purpose: Uniform, type-safe, locale-fallback access to all 6 imported Notion entity types (`experience`, `education`, `skills`, `certifications`, `project`, `profile`) across `en` and `de`.
- Examples: `app/composables/useImported.ts`, `content.config.ts`, `schemas/content-frontmatter.ts`.
- Pattern: Allowlisted dynamic collection naming (`${safeType}_${safeLocale}`), JS-side sorting by `order`, and EN fallback merging returning `{ rows, hasFallback }` or `{ page, sourceLocale }`.

**MDC Page Wrappers (`app/components/content/`):**
- Purpose: Allow minimal Markdown entry pages (`content/{en,de}/1.index.md`, `4.about.md`, `5.contact.md`) to compose full Vue page layouts via MDC block syntax (`::home`, `::about`, `::contact`).
- Examples: `app/components/content/Home.vue`, `app/components/content/About.vue`, `app/components/content/Contact.vue`.
- Pattern: Thin Markdown files rendered by `app/pages/[...slug].vue` via `<ContentRenderer>`, delegating data fetching to imported collections inside Vue components.

**Provider-Agnostic AI Factory & Corpus Manifest:**
- Purpose: Decouple AI provider SDKs and portfolio grounding data from HTTP streaming and evaluation runners.
- Examples: `server/assistant/provider.ts`, `server/assistant/prompt.ts`, `server/assistant/corpus.generated.ts`, `server/assistant/generate.ts`.
- Pattern: Factory function (`createAssistantModel`) returning Vercel AI SDK `LanguageModel`, consuming build-time generated `PORTFOLIO_CORPUS_MD` and `KNOWN_ROUTES`.

**Dual-Layer Citation & Markdown Sanitization:**
- Purpose: Guarantee that LLM output and imported Markdown can only emit safe HTML tags and internal allowlisted routes.
- Examples: `server/assistant/citations.ts`, `app/utils/assistantMarkdown.ts`, `app/components/AssistantMessage.vue`, `app/components/mdc/ProseA.vue`, `app/components/mdc/ProseImg.vue`.
- Pattern: Server-side incremental stream regex filter + client-side `@nuxtjs/mdc` parser with `remark-mdc`/`rehype-raw` disabled and recursive AST tag/prop/href allowlisting.

**Base-URL-Aware Asset Prefixing (`useAssetPath.ts`):**
- Purpose: Keep `/notion/...` and `/cv/...` links working on both root deployments (`https://markuswagner.cloud/`) and GitHub Pages subpath deployments (`NUXT_APP_BASE_URL`).
- Examples: `app/composables/useAssetPath.ts`, `app/components/mdc/ProseImg.vue`, `app/components/project/ImportedList.vue`, `app/components/project/Detail.vue`, `app/pages/cv.vue`.
- Pattern: Pure `prefixBaseUrl(path, baseURL)` helper using `ufo.joinURL`, exposed through `useAssetPath()` reading `useRuntimeConfig().app.baseURL`.

## Entry Points

**Web Application Root:**
- Location: `app/app.vue`, `app/layouts/default.vue`, `nuxt.config.ts`
- Triggers: `pnpm dev`, `pnpm build`, `pnpm generate`, `pnpm preview`
- Responsibilities: Bootstraps Nuxt 4 app, i18n prefix routing (`/en`, `/de`), global chrome, View Transitions, and prerendered static output (`.output/public`).

**Dynamic & Dedicated Route Entry Points:**
- Location: `app/pages/[...slug].vue`, `app/pages/experience.vue`, `app/pages/works/index.vue`, `app/pages/works/[slug].vue`, `app/pages/writing/index.vue`, `app/pages/writing/[slug].vue`, `app/pages/cv.vue`, `app/pages/impressum.vue`, `app/pages/datenschutz.vue`
- Triggers: Client/SSR navigation and Nitro prerender crawler (seeded in `nuxt.config.ts:88-105`)
- Responsibilities: Fetch localized collections, enforce 404s and fallback `noindex`, emit SEO meta/OG tags, and render page content.

**Conditional Nitro API Endpoints:**
- Location: `server/assistant/chat.ts` (`POST /api/assistant`), `server/emails/send.ts` (`POST /api/emails/send`)
- Triggers: Registered only in `nuxt.config.ts:109-125` when `NUXT_PRIVATE_AI_API_KEY` / `NUXT_PRIVATE_RESEND_API_KEY` are defined at build time.
- Responsibilities: Stream grounded AI answers and dispatch contact form emails via Resend.

**Offline Notion Importer CLI:**
- Location: `importer/cli.ts`
- Triggers: `pnpm import:notion` (`tsx importer/cli.ts [--input DIR] [--out DIR]`)
- Responsibilities: Regenerates `content/{en,de}/<type>/*.md`, `public/notion/*`, `public/llms*.txt`, `server/assistant/corpus.generated.ts`, and `import-report.md`.

**CV PDF Generator & Static E2E Server:**
- Location: `scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`
- Triggers: `pnpm generate:cv` and Playwright `webServer` during `pnpm test:e2e`.
- Responsibilities: Generate static A4 CV PDFs from `.output/public` and serve prerendered output locally for E2E tests.

**Promptfoo Eval Provider:**
- Location: `evals/generate-grounded-answer.ts`
- Triggers: Promptfoo CLI using `evals/promptfooconfig.yaml` and `evals/reference-dataset.yaml`.
- Responsibilities: Evaluates structured grounded responses from `server/assistant/generate.ts`.

## Architectural Constraints

- **Execution Model:** Single-threaded Node.js/Nitro event loop on server and browser main thread on client. Static builds (`nuxt generate`) execute zero server runtime code unless deployed on a Nitro-capable platform (Vercel) with private env vars enabled.
- **Global / Module-Level State:**
  - `server/assistant/guardrails.ts:15` holds a module-level `memoryStore` `Map` for rate limiting (per-instance, non-persistent across serverless cold starts).
  - `server/emails/send.ts:4` instantiates `new Resend(process.env.NUXT_PRIVATE_RESEND_API_KEY)` at module load time.
  - `app/utils/assistantMarkdown.ts:62-63` caches singleton `plainParserPromise` and `highlightedParserPromise` parser instances at module scope.
  - `app/composables/usePortfolioTheme.ts:11` mutates `appConfig.ui.colors` reactively at runtime to swap Nuxt UI semantic color palettes.
- **Nuxt Content `id` Field Limitation:** As documented in `schemas/content-frontmatter.ts:43-48`, Nuxt Content overrides frontmatter `id` with its path-derived row ID. Query code must derive slugs from `page.path` rather than relying on frontmatter `id` inside SQLite queries.
- **Nuxt Config Build-Time Dependency on Generated Corpus:** `nuxt.config.ts:1` directly imports `KNOWN_ROUTE_PATHS` from `./server/assistant/corpus.generated`. That file must exist (committed and refreshed via `pnpm import:notion`) before Nuxt can boot or build.
- **Zero-Runtime OG Image & Dual Hosting Targets:** `ogImage: { zeroRuntime: true }` (`nuxt.config.ts:162-164`) and `NUXT_APP_BASE_URL` / `NITRO_PRESET=github_pages` support (`nuxt.config.ts:3-5, 86`) constrain assets and links to static/baseURL-prefixed paths.
- **Circular Imports:** No circular dependency chains detected. `schemas/` is strictly leaf-level (Zod only).

## Anti-Patterns

### Module-Level In-Memory Rate Limiting in Serverless Environment

**What happens:** `server/assistant/guardrails.ts:15` stores per-IP sliding-window hit timestamps in a process-local `Map` (`memoryStore`), with an unimplemented comment referencing Nitro `useStorage('cache')`.
**Why it's wrong:** On serverless platforms like Vercel Functions, concurrent lambdas and cold starts do not share memory, allowing rate limits to be bypassed and allowing unbounded `Map` growth in long-lived containers.
**Do this instead:** Back rate limiting with Nitro `useStorage('cache')` or an external store (e.g., Upstash Redis / Vercel KV) with TTL expiration, keeping the `Map` only as a local development fallback.

### Incorrect Relative Import Depth in Assistant Handler

**What happens:** `server/assistant/chat.ts:7` imports `../../../schemas/assistant` (three parent segments from `server/assistant/`), whereas `server/assistant/generate.ts:6` correctly imports `../../schemas/assistant` (two parent segments).
**Why it's wrong:** `../../../schemas/assistant` resolves outside the repository root under strict TypeScript/Node resolution and diverges from the project's `~~/schemas/assistant` alias or correct `../../` path.
**Do this instead:** Import `schemas/assistant` via `../../schemas/assistant` (as in `server/assistant/generate.ts:6`) or the Nuxt `~~/schemas/assistant` alias consistently across `server/`.

### Unescaped HTML Interpolation & Missing Server Validation in Contact Endpoint

**What happens:** `server/emails/send.ts:9-23` destructures `readBody(event)` without Zod validation and interpolates `fullname`, `email`, `phone`, `subject`, and `message` directly into an HTML string sent via Resend.
**Why it's wrong:** Client-side Zod validation in `app/components/content/Contact.vue:20-25` can be bypassed with direct `POST /api/emails/send` calls, enabling HTML injection in notification emails and uncaught malformed payloads; errors also return `{ error }` with HTTP 200 instead of an HTTP error status.
**Do this instead:** Share a Zod schema in `schemas/` (matching the `schemas/assistant.ts` pattern), validate `readBody(event)` on the server, escape HTML entities before interpolating, and throw `createError({ statusCode: 400 / 500 })` on failure.

### Hardcoded Local Translation Maps Outside `i18n/locales/`

**What happens:** `app/app.vue:9-14` and `app/components/AssistantDrawer.vue:15-31` define inline `Record<string, Record<string, string>>` `t()` functions instead of using `useI18n().t()` with `i18n/locales/{en,de}/*.json`.
**Why it's wrong:** Splits localization inventory across components and JSON catalogs, bypassing i18n key parity checks and making copy updates harder to track.
**Do this instead:** Register all EN/DE strings in `i18n/locales/{en,de}/global.json` (or a dedicated `assistant.json` imported by `i18n/locales/messages.ts`) and read them via `useI18n()`.

### Root-Level Component Outside Nuxt 4 `app/components/`

**What happens:** `components/SkeletonAsyncLoader.vue` resides at the repository root instead of `app/components/`.
**Why it's wrong:** Nuxt 4 uses `app/` as `srcDir` by default, so root-level `components/` sits outside the primary component tree and confuses component discovery and ownership.
**Do this instead:** Place all Vue components under `app/components/` (or remove `components/SkeletonAsyncLoader.vue` if unused).

## Error Handling

**Strategy:** Fail-fast at build/import time; graceful degradation and explicit HTTP error boundaries at runtime.

**Patterns:**
- **Import & Build Validation:** `importer/run.ts` throws on duplicate CSV rows, duplicate project IDs, unresolved asset references, missing EN targets for DE overrides, or `frontmatterSchema.parse()` violations. `importer/corpus.ts:120` exits with code 1 if corpus size exceeds 100 KB.
- **Page 404 Handling:** Dynamic pages (`app/pages/[...slug].vue:17`, `app/pages/works/[slug].vue:11`, `app/pages/writing/[slug].vue:11`) throw `createError({ statusCode: 404, statusMessage: 'Page not found' })`, rendered by `app/error.vue` with locale-aware recovery links.
- **Assistant Error Boundaries:** `server/assistant/chat.ts` returns/throws HTTP `429` (rate limit with `Retry-After`), `503` (unconfigured API key), and `400` (schema/length/control-char violations). `app/components/AssistantDrawer.vue` watches `error` and renders retry + `/contact` fallback actions; when `assistantEnabled` is false, it renders static fallback links (`CV`, `Contact`, `llms.txt`, `llms-full.txt`).
- **Contact Form Degradation:** When `runtimeConfig.public.resend` is false, `app/components/content/Contact.vue:146-156` disables the submit button with an explanatory tooltip while keeping direct email (`mailto:`) and Calendly popup scheduling available.
- **Client Defensive Guards:** `localStorage` access in `app/composables/usePortfolioTheme.ts:17-22` and `app/plugins/theme.client.ts:6-11` is wrapped in `try/catch`; Markdown parsing errors in `app/components/AssistantMessage.vue:60-63` fall back to plain escaped text.

## Cross-Cutting Concerns

**Logging:**
- Minimal `console.log`/`console.warn`/`console.error` in CLI/build scripts (`importer/cli.ts`, `importer/corpus.ts`, `scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`). No structured server runtime logger configured; Vercel Analytics and Speed Insights modules (`@vercel/analytics`, `@vercel/speed-insights`) provide client telemetry.

**Validation:**
- Zod v4 (`zod@^4.6.7`) is the standard validation layer:
  - Content frontmatter: `schemas/content-frontmatter.ts` (enforced in both `importer/write.ts` and `content.config.ts`).
  - Assistant API & evals: `schemas/assistant.ts` + `server/assistant/guardrails.ts`.
  - Contact form (client-only): `app/components/content/Contact.vue:20-25`.
  - Allowlist URL/scheme guards: `app/components/mdc/ProseA.vue`, `app/components/mdc/ProseImg.vue`, `app/components/home/Social.vue`, `app/pages/cv.vue`, `server/assistant/citations.ts`, `app/utils/assistantMarkdown.ts`.

**Authentication:**
- None (public portfolio site). Server-only secrets (`NUXT_PRIVATE_AI_API_KEY`, `NUXT_PRIVATE_RESEND_API_KEY`) are read exclusively via Nitro `runtimeConfig` / environment variables and never exposed in `runtimeConfig.public` (only boolean capability flags `public.resend` and `public.assistantEnabled` are exposed).

---

*Architecture analysis: 2026-12-21*
