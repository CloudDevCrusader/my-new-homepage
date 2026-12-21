---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# Codebase Structure

**Analysis Date:** 2026-12-21

## Directory Layout

```text
my-new-homepage/
├── app/                          # Nuxt 4 application source (pages, components, composables, plugins, assets)
│   ├── assets/                   # Custom SVG icon collection (`icons/`) and Tailwind/theme CSS (`style/`)
│   ├── components/               # Auto-imported Vue SFCs grouped by domain (`about/`, `content/`, `experience/`, `home/`, `layout/`, `mdc/`, `project/`, `settings/`)
│   ├── composables/              # Auto-imported Vue composables (`useImported.ts`, `usePortfolioAssistant.ts`, `usePortfolioTheme.ts`, etc.)
│   ├── directives/               # Reserved Nuxt directives directory (currently empty)
│   ├── layouts/                  # Nuxt layout shells (`default.vue`)
│   ├── pages/                    # File-based routes (`[...slug].vue`, `cv.vue`, `experience.vue`, `works/`, `writing/`, legal pages)
│   ├── plugins/                  # Client-only Nuxt plugins (`theme.client.ts`, `route-loading.client.ts`, `aos-refresh.client.ts`)
│   ├── utils/                    # Auto-imported pure helpers (`themes.ts`, `assistantMarkdown.ts`, `useNavigation.ts`, `useString.ts`)
│   ├── app.config.ts             # Global portfolio metadata and Nuxt UI theme/prose defaults
│   ├── app.vue                   # Root Vue shell (`<UApp>`, background, layout, route-loading mask)
│   └── error.vue                 # Custom locale-aware error page
├── content/                      # Nuxt Content v3 localized Markdown collections (`en/`, `de/`)
│   ├── en/                       # Hand-authored MDC pages (`1.index.md`, `4.about.md`, `5.contact.md`) + importer-generated type folders
│   └── de/                       # Hand-authored German MDC pages + German override-generated type folders (`education/`, `profile/`)
├── i18n/                         # `@nuxtjs/i18n` config (`i18n.config.ts`) and EN/DE JSON dictionaries (`locales/{en,de}/`)
├── schemas/                      # Dependency-free shared Zod v4 contracts (`content-frontmatter.ts`, `assistant.ts`)
├── server/                       # Conditionally registered Nitro handlers (`assistant/`, `emails/`) + generated AI corpus
├── importer/                     # Offline Notion-to-Content/Corpus/llms.txt ETL pipeline (`cli.ts`, `run.ts`, `overrides/de/`)
├── evals/                        # Promptfoo grounded-answer eval suite (`promptfooconfig.yaml`, `reference-dataset.yaml`, `generate-grounded-answer.ts`)
├── scripts/                      # Build, verification, CV PDF generation (`generate-cv-pdf.mjs`), and static E2E server (`serve-static.mjs`)
├── tests/                        # Automated tests split by domain (`assistant/`, `importer/`, `e2e/`)
├── public/                       # Static assets served from root (`notion/`, `cv/`, `assets/`, `llms.txt`, `llms-full.txt`, favicons)
├── notion-export/                # Read-only Notion export source of truth (never edit manually)
├── docs/                         # Reference documents (`Resume_2025-de-DE-v4.pdf`)
├── .github/                      # Copilot instructions and CI/CD workflows (`deploy.yml`, `pages.yml`)
├── components/                   # Stray root-level component (`SkeletonAsyncLoader.vue`) outside `app/components/`
├── my-canvas/                    # Untouched local upstream Canvas template reference (do not edit)
├── markuswagner.cloud/           # Legacy nested artifact directory (contains only `.nuxt/` and `node_modules/`)
├── src/                          # Unused Python `uv` scaffold (`src/my_new_homepage/__init__.py`)
├── content.config.ts             # Nuxt Content v3 collection definitions (14 collections)
├── nuxt.config.ts                # Nuxt 4, i18n, SEO, MDC, prerender, and conditional Nitro hook config
├── package.json                  # pnpm scripts and dependencies (`markuswagner-cloud`)
├── tsconfig.json                 # TypeScript project references pointing into `.nuxt/tsconfig.*.json`
├── vitest.config.ts              # Vitest unit/spec runner config
├── playwright.config.ts          # Playwright E2E runner config (desktop, mobile, reduced-motion, no-js)
└── eslint.config.mjs             # Nuxt ESLint flat configuration
```

## Directory Purposes

**`app/`:**
- Purpose: Primary Nuxt 4 frontend application (`srcDir`).
- Contains: Vue pages, layouts, domain components, composables, client plugins, pure utilities, CSS/SCSS, and custom SVG icons.
- Key files: `app/app.vue`, `app/app.config.ts`, `app/error.vue`, `app/layouts/default.vue`, `app/assets/style/main.css`.

**`app/components/`:**
- Purpose: Auto-imported Vue components. Subdirectory names act as Nuxt auto-import prefixes (e.g., `app/components/home/Intro.vue` → `<HomeIntro />`, `app/components/layout/Navbar.vue` → `<LayoutNavbar />`).
- Contains:
  - `app/components/content/`: MDC block components invoked directly from Markdown (`Home.vue`, `About.vue`, `Contact.vue`, `Experiences.vue`).
  - `app/components/mdc/`: Safe Markdown prose overrides (`ProseA.vue`, `ProseImg.vue`, `ProsePre.vue`, `ProseCode.vue`, `ProseBlockquote.vue`).
  - `app/components/home/`, `about/`, `experience/`, `project/`, `layout/`, `settings/`: Feature-scoped UI sections and controls.
  - Root `app/components/`: Shared primitives (`AssistantDrawer.vue`, `AssistantMessage.vue`, `FolioMeta.vue`, `SpotlightCard.vue`, `SpotlightButton.vue`, `Divider.vue`, `LoadingSpinner.vue`, `Logo.vue`).
- Key files: `app/components/AssistantDrawer.vue`, `app/components/AssistantMessage.vue`, `app/components/FolioMeta.vue`, `app/components/project/Detail.vue`, `app/components/project/ImportedList.vue`, `app/components/experience/Timeline.vue`.

**`app/pages/`:**
- Purpose: File-based Nuxt routes (all automatically prefixed with `/en` and `/de` by `@nuxtjs/i18n`).
- Contains: Catch-all MDC page (`[...slug].vue`), project catalog/detail pages (`works/index.vue`, `works/[slug].vue`, `writing/index.vue`, `writing/[slug].vue`), timeline (`experience.vue`), printable CV (`cv.vue`), and German legal pages (`impressum.vue`, `datenschutz.vue`).
- Key files: `app/pages/[...slug].vue`, `app/pages/cv.vue`, `app/pages/works/[slug].vue`, `app/pages/writing/[slug].vue`.

**`app/composables/` & `app/utils/`:**
- Purpose: Auto-imported reactive logic and pure utilities shared across pages and components.
- Contains: Content query layer (`useImported.ts`), AI chat client (`usePortfolioAssistant.ts`), theme state (`usePortfolioTheme.ts`), baseURL path helper (`useAssetPath.ts`), clipboard helper (`useClipboard.ts`), theme registry (`themes.ts`), Markdown AST sanitizer (`assistantMarkdown.ts`), navigation items (`useNavigation.ts`), string helpers (`useString.ts`).
- Key files: `app/composables/useImported.ts`, `app/composables/usePortfolioAssistant.ts`, `app/composables/usePortfolioTheme.ts`, `app/utils/assistantMarkdown.ts`.

**`app/plugins/`:**
- Purpose: Client-only startup hooks and router lifecycle integration.
- Contains: `theme.client.ts` (hydrates saved `localStorage` theme), `route-loading.client.ts` (delayed loading mask + View Transition skip), `aos-refresh.client.ts` (`enforce: 'pre'` AOS settlement).

**`content/`:**
- Purpose: Source Markdown files indexed by `@nuxt/content` into SQLite collections defined in `content.config.ts`.
- Contains:
  - Hand-authored MDC pages: `content/{en,de}/1.index.md`, `content/{en,de}/4.about.md`, `content/{en,de}/5.contact.md`.
  - Importer-owned directories (overwritten on `pnpm import:notion`): `content/en/{certifications,education,experience,profile,project,skills}/*.md` and `content/de/{education,profile}/*.md`.
- Key files: `content/en/1.index.md`, `content/en/profile/profile.md`, `content/en/skills/skills.md`, `content/de/profile/profile.md`.

**`importer/`:**
- Purpose: Deterministic offline ETL pipeline transforming `notion-export/` and German overrides into application content and AI corpus artifacts.
- Contains: CLI (`cli.ts`), orchestrator (`run.ts`), parsers/splitters (`discover.ts`, `split.ts`, `experience.ts`, `profile.ts`, `csv.ts`, `merge.ts`), sanitizers/rewriters (`clean.ts`, `slug.ts`, `assets.ts`, `links.ts`), override loader (`overrides.ts`, `overrides/de/`), output emitters (`write.ts`, `llms.ts`, `corpus.ts`, `report.ts`), and PII allowlist (`contact-allowlist.json`).
- Key files: `importer/cli.ts`, `importer/run.ts`, `importer/corpus.ts`, `importer/llms.ts`, `importer/overrides.ts`, `importer/contact-allowlist.json`.

**`schemas/`:**
- Purpose: Dependency-free (Zod v4 only) schema contracts shared by `importer/`, `content.config.ts`, `app/`, `server/`, and `evals/`.
- Contains: `schemas/content-frontmatter.ts`, `schemas/assistant.ts`.

**`server/`:**
- Purpose: Conditional Nitro serverless endpoints and assistant runtime modules. Handlers are intentionally kept outside `server/api/` so `nuxt.config.ts` registers them only when required API keys exist.
- Contains:
  - `server/assistant/`: `chat.ts`, `generate.ts`, `guardrails.ts`, `prompt.ts`, `provider.ts`, `citations.ts`, `corpus.generated.ts`.
  - `server/emails/`: `send.ts`.
  - `server/tsconfig.json`.

**`i18n/`:**
- Purpose: Static UI localization catalogs for English and German.
- Contains: `i18n/i18n.config.ts`, `i18n/locales/messages.ts`, and domain JSON files (`contact.json`, `cv.json`, `global.json`, `legal.json`, `navigation.json`, `writing.json`) under `i18n/locales/en/` and `i18n/locales/de/`.

**`public/`:**
- Purpose: Static files copied verbatim to `.output/public/`.
- Contains: Importer-managed media (`public/notion/`), generated LLM discovery files (`public/llms.txt`, `public/llms-full.txt`), generated CV PDFs (`public/cv/markus-wagner-cv-{en,de}.pdf`), signature SVGs (`public/assets/`), OG image (`public/og.png`), and favicons/webmanifest.

**`scripts/`:**
- Purpose: Build helpers, static server for Playwright, CV PDF generation, and shell verification gates.
- Contains: `scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`, `scripts/check-idempotent.sh`, `scripts/check-leftovers.sh`, `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, `scripts/check-phase6.sh`.

**`tests/` & `evals/`:**
- Purpose: Automated Vitest unit/contract tests, Playwright E2E suites, and Promptfoo AI grounding evaluations.
- Contains:
  - `tests/assistant/`: Unit/spec tests for corpus, citations, guardrails, `llms.txt`, Markdown sanitization, and PII screening.
  - `tests/importer/`: Unit/integration tests for CSV, schema, merging, overrides, experience/profile splitting, and idempotency.
  - `tests/e2e/`: Playwright browser tests against `.output/public` (`portfolio.spec.ts`, `navigation-and-i18n.spec.ts`, `journeys-and-interactions.spec.ts`, `themes.spec.ts`, `motion.spec.ts`, `background.spec.ts`, `catalog-seo-a11y.spec.ts`, `phase6.spec.ts`, `phase7.spec.ts`, `helpers.ts`).
  - `evals/`: `promptfooconfig.yaml`, `reference-dataset.yaml`, `generate-grounded-answer.ts`.

## Key File Locations

**Entry Points:**
- `app/app.vue`: Root Vue shell and route-loading overlay
- `app/layouts/default.vue`: Persistent chrome, i18n SEO `<head>`, and `<AssistantDrawer>`
- `app/pages/[...slug].vue`: Catch-all renderer for localized MDC pages (`/en`, `/de`, `/about`, `/contact`)
- `importer/cli.ts`: CLI entry point for `pnpm import:notion`
- `server/assistant/chat.ts`: Conditional `POST /api/assistant` streaming Nitro handler
- `server/emails/send.ts`: Conditional `POST /api/emails/send` Resend Nitro handler

**Configuration:**
- `nuxt.config.ts`: Modules, i18n, MDC, runtimeConfig, prerender routes, conditional Nitro hooks
- `content.config.ts`: Nuxt Content v3 collection registry (12 imported + 2 MDC page collections)
- `app/app.config.ts`: Profile metadata, SEO defaults, Nuxt UI palette & prose styling
- `i18n/i18n.config.ts` & `i18n/locales/messages.ts`: Localization wiring
- `eslint.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`: Linting, TS project refs, and test runners
- `.github/workflows/deploy.yml` & `.github/workflows/pages.yml`: CI verification + Vercel and GitHub Pages deployment pipelines

**Core Logic:**
- `schemas/content-frontmatter.ts` & `schemas/assistant.ts`: Shared Zod v4 data contracts
- `app/composables/useImported.ts`: Allowlisted Nuxt Content queries with EN fallback & `hasFallback` tracking
- `app/composables/usePortfolioAssistant.ts` & `app/utils/assistantMarkdown.ts`: Client AI chat + Markdown AST sanitization
- `app/composables/usePortfolioTheme.ts` & `app/utils/themes.ts`: 5-theme palette engine
- `importer/run.ts`: Notion ETL orchestration
- `server/assistant/prompt.ts`, `guardrails.ts`, `citations.ts`, `provider.ts`: Server AI pipeline

**Testing:**
- `tests/importer/*.test.ts`: Vitest importer & schema tests
- `tests/assistant/*.{test,spec}.ts`: Vitest assistant guardrail, citation, corpus, and sanitization tests
- `tests/e2e/*.spec.ts`: Playwright E2E tests served via `scripts/serve-static.mjs`
- `evals/promptfooconfig.yaml`: Promptfoo AI grounding evaluation suite

## Naming Conventions

**Files:**
- Vue components: `PascalCase.vue` inside feature directories (`app/components/experience/TimelineItem.vue`, `app/components/project/ImportedList.vue`)
- Vue pages: `kebab-case.vue` or Nuxt dynamic bracket syntax (`app/pages/experience.vue`, `app/pages/works/[slug].vue`, `app/pages/[...slug].vue`)
- Composables: `useCamelCase.ts` (`app/composables/useImported.ts`, `app/composables/usePortfolioTheme.ts`)
- Client-only Nuxt plugins: `kebab-case.client.ts` (`app/plugins/aos-refresh.client.ts`, `app/plugins/route-loading.client.ts`)
- Utilities, schemas, importer, server modules: `camelCase.ts` or `kebab-case.ts` (`app/utils/assistantMarkdown.ts`, `schemas/content-frontmatter.ts`, `server/assistant/corpus.generated.ts`)
- Hand-authored MDC pages: numeric order prefix `<n>.<slug>.md` (`content/en/1.index.md`, `content/en/4.about.md`, `content/en/5.contact.md`)
- Imported content records: slugified `kebab-case.md` (`content/en/project/apollo-kpi-dashboard.md`, `content/en/experience/dtad-gmbh-2023-11.md`)
- Unit tests: `*.test.ts` (importer & citations) and `*.spec.ts` (assistant specs & Playwright E2E)

**Directories:**
- All source directories use lowercase singular or domain `kebab-case`: `app/components/project/`, `app/components/experience/`, `content/en/project/`, `importer/overrides/de/`
- Generated Nuxt Content collections use `<type>_<locale>` (e.g., `project_en`, `experience_de`, `content_en`)

## Where to Add New Code

**New Route / Page:**
- Dedicated Vue page: `app/pages/<route>.vue` (automatically localized at `/en/<route>` and `/de/<route>` via `@nuxtjs/i18n`)
- Hand-authored MDC page: add matching `content/en/<n>.<slug>.md` and `content/de/<n>.<slug>.md` (and optional MDC block component in `app/components/content/<Name>.vue`)
- Prerendering: add static seed routes to `nitro.prerender.routes` in `nuxt.config.ts` if not reachable by link crawling
- Tests: add E2E coverage in `tests/e2e/`

**New Portfolio Content or German Translation:**
- Never hand-edit files inside `content/{en,de}/{experience,education,skills,certifications,project,profile}/` — they are deleted and rewritten by `pnpm import:notion`.
- New German translation for an imported record: add `importer/overrides/de/<type>/<id>.md` matching an existing English record ID, then run `pnpm import:notion`.
- New UI copy keys: add matching keys to `i18n/locales/en/<domain>.json` and `i18n/locales/de/<domain>.json` (and wire any new JSON file in `i18n/locales/messages.ts`).
- New frontmatter field: update `schemas/content-frontmatter.ts` first, then importer extraction in `importer/`, then UI rendering in `app/`.

**New UI Component:**
- Feature-specific component: `app/components/<domain>/<ComponentName>.vue` (auto-imported as `<DomainComponentName />`)
- Shared UI primitive: `app/components/<ComponentName>.vue`
- Custom SVG icon: drop SVG into `app/assets/icons/<name>.svg` and reference as `custom:<name>` via `<UIcon>`

**New Composable, Plugin, or Utility:**
- Reactive composable: `app/composables/use<Name>.ts`
- Pure helper: `app/utils/<name>.ts`
- Client-only plugin: `app/plugins/<name>.client.ts`

**New Server Endpoint or AI Assistant Capability:**
- Conditional API handler: place under `server/<feature>/<handler>.ts` (not `server/api/` if static builds must omit it) and register conditionally in `nuxt.config.ts` `hooks['nitro:config']`
- Request/response schema: add Zod v4 schema in `schemas/<feature>.ts`
- New AI provider: add a `case` branch in `server/assistant/provider.ts` (`createAssistantModel`)
- Tests: add Vitest tests in `tests/assistant/` or `tests/importer/`

## Special Directories

**`notion-export/`:**
- Purpose: Authoritative read-only Notion Markdown/CSV/asset export for Markus Wagner's portfolio.
- Generated: No (upstream manual export).
- Committed: Yes. Never modify directly; transform via `importer/`.

**`content/{en,de}/{experience,education,skills,certifications,project,profile}/`:**
- Purpose: Importer-owned localized Markdown collections consumed by `@nuxt/content`.
- Generated: Yes (`pnpm import:notion`).
- Committed: Yes. Overwritten on every importer run (`resetGenerated()`).

**`public/notion/`, `public/llms.txt`, `public/llms-full.txt`, `server/assistant/corpus.generated.ts`, `import-report.md`:**
- Purpose: Deterministic importer outputs (copied portfolio media, LLM discovery docs, compiled assistant corpus + route allowlist, import audit report).
- Generated: Yes (`pnpm import:notion`).
- Committed: Yes. Verify determinism with `pnpm check:idempotent`.

**`public/cv/`:**
- Purpose: Pre-generated printable A4 CV PDFs (`markus-wagner-cv-en.pdf`, `markus-wagner-cv-de.pdf`).
- Generated: Yes (`pnpm generate && pnpm generate:cv`).
- Committed: Yes.

**`.nuxt/`, `.output/`, `.data/`, `dist/`:**
- Purpose: Nuxt build/typegen cache, Nitro prerender output (`.output/public`, symlinked by `dist`), and local Nuxt Content SQLite cache (`.data/content/contents.sqlite`).
- Generated: Yes (`nuxt prepare` / `nuxt dev` / `nuxt generate`).
- Committed: No (gitignored in `.gitignore`).

**`my-canvas/`, `markuswagner.cloud/`, `src/`, `.venv/`:**
- Purpose: Non-runtime workspace artifacts (`my-canvas/` is an untouched upstream template reference; `markuswagner.cloud/` holds leftover `.nuxt/` and `node_modules/`; `src/` + `pyproject.toml` + `.venv/` are an unused Python `uv` scaffold).
- Generated: Partially (`.nuxt/`, `node_modules/`, `.venv/`).
- Committed: Keep untouched unless explicitly cleaning up workspace leftovers.

---

*Structure analysis: 2026-12-21*
