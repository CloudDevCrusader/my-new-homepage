---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# Technology Stack

**Analysis Date:** 2026-12-21

## Languages

**Primary:**
- TypeScript 5.9.3 - Application (`app/`), Nitro server handlers (`server/`), offline Notion importer (`importer/`), shared Zod schemas (`schemas/`), Promptfoo custom provider (`evals/generate-grounded-answer.ts`), and Vitest/Playwright tests (`tests/`)
- Vue SFC (Vue 3.5.47) - UI components (`app/components/`), layouts (`app/layouts/default.vue`), and pages (`app/pages/`)

**Secondary:**
- CSS / Tailwind CSS 4.3.5 - Design tokens, themes, print `@page`/`@media print` A4 CV styles, focus rings, and view-transition rules (`app/assets/style/main.css`)
- SCSS (`sass-embedded` ^1.109.0) - Legacy stylesheet stub (`app/assets/style/scss/app.scss`) registered in `nuxt.config.ts`
- JavaScript (ESM `.mjs`) - Node build/verification scripts (`scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`) and flat ESLint config (`eslint.config.mjs`)
- Bash - Verification and idempotency gates (`scripts/check-idempotent.sh`, `scripts/check-leftovers.sh`, `scripts/check-phase4.sh`, `scripts/check-phase5.sh`, `scripts/check-phase6.sh`)
- Markdown / MDC - Localized content collections (`content/en/`, `content/de/`), German translation overrides (`importer/overrides/de/`), and offline Notion export input (`notion-export/`)
- Python 3.14 - Scaffolded minimal package (`pyproject.toml`, `src/my_new_homepage/__init__.py`, `.python-version`, `uv.lock`) with no runtime dependencies and not invoked by the Nuxt app or CI pipelines

## Runtime

**Environment:**
- Node.js 24 (`v24.24.0` pinned in `.nvmrc`; `node = "24"` in `mise.toml`)
  - Note: GitHub Pages workflow (`.github/workflows/pages.yml`) runs Node.js 24, while the Vercel deploy workflow (`.github/workflows/deploy.yml`) currently sets `node-version: 22`
- ES Modules (`"type": "module"` in `package.json`)
- Nitro 2.14.0 (`nitropack`) + `h3` ^2.1.1 - Server runtime for API routes and static prerendering (`nuxt.config.ts`)

**Package Manager:**
- `pnpm@11.29.0` (declared via `packageManager` in `package.json`)
- Lockfile: `pnpm-lock.yaml` (present)
- Workspace & security policy (`pnpm-workspace.yaml`):
  - `shamefullyHoist: true`, `ignoreWorkspaceRootCheck: true`
  - `minimumReleaseAge: 2880` (minutes) with exclusions for `@nuxt/*`, `@nuxtjs/*`, `nuxt`, `nuxt-*`, `@vercel/*`, `@ai-sdk/*`, and `ai`
  - Native build scripts explicitly allowed only for `sharp` and `better-sqlite3` (`allowBuilds`), disabled for `esbuild`, `@parcel/watcher`, `vue-demi`, and `unrs-resolver`
  - Override: `'@nuxtjs/mdc': ^0.23.4`
- Python package manager: `uv` (`uv_build>=0.13.17,<0.14.0`, `uv.lock` present) for the standalone `pyproject.toml` scaffold

## Frameworks

**Core:**
- Nuxt 4.7.0 (`nuxt`) - Full-stack Vue 3 meta-framework with `app/` directory structure, static prerendering (`nuxt generate`), and Nitro server handlers (`nuxt.config.ts`, `compatibilityDate: '2025-01-05'`)
- Nuxt UI 4.13.3 (`@nuxt/ui`) - Component library (`UApp`, `UButton`, `UForm`, `UFormField`, `UInput`, `UTextarea`, `USlideover`, `UAlert`, `UBadge`, `UIcon`, `UTooltip`, `USeparator`), color theming, and prose typography (`app/app.config.ts`, `app/app.vue`)
- Nuxt Content 3.17.0 (`@nuxt/content`) - Markdown/MDC content engine backed by local SQLite (`better-sqlite3`), with collection schemas defined in `content.config.ts`
- `@nuxtjs/i18n` ^10.8.0 - Bilingual `en` / `de` prefix routing (`strategy: 'prefix'`, `defaultLocale: 'en'`), cookie-based browser language detection (`i18n_redirected`), and localized JSON message catalogs (`i18n/i18n.config.ts`, `i18n/locales/messages.ts`)
- `@nuxtjs/seo` ^3.4.0 - SEO meta helpers, `asSeoCollection` (`content.config.ts`), `ogImage` (`zeroRuntime: true` in `nuxt.config.ts`), and `robots` configuration
- `@nuxtjs/mdc` 0.23.6 - Markdown Components rendering with Shiki syntax highlighting (`github-dark` / `github-light` themes across 16 languages configured in `nuxt.config.ts`)
- Tailwind CSS 4.3.5 - Utility CSS and `@theme` tokens imported via `@import "tailwindcss";` and `@import "@nuxt/ui";` in `app/assets/style/main.css`

**Testing & Evaluation:**
- Vitest 5.1.2 (`vitest`, `@vitest/coverage-v8` 5.1.2) - Unit, importer, composable, and assistant server tests in Node environment (`vitest.config.ts`)
- Playwright ^1.66.0 (`@playwright/test`) - Browser E2E tests against prerendered `.output/public` across `desktop`, `mobile`, `reduced-motion`, and `no-js` profiles (`playwright.config.ts`), plus headless Chromium PDF generation (`scripts/generate-cv-pdf.mjs`)
- Promptfoo ^0.128.0 (`promptfoo`) - Grounded AI assistant evaluation harness combining deterministic JS assertions and LLM-judge rubrics (`evals/promptfooconfig.yaml`, `evals/reference-dataset.yaml`, `evals/generate-grounded-answer.ts`)

**Build/Dev:**
- Vite 8.4.4 - Bundler managed by Nuxt 4
- `tsx` ^4.23.16 - Direct TypeScript execution for the offline Notion importer (`pnpm import:notion` -> `tsx importer/cli.ts`)
- ESLint 9.39.5 + `@nuxt/eslint` 1.17.0 + `@nuxt/eslint-config` 1.17.0 - Flat-config linting with stylistic rules enabled (`eslint.config.mjs`)
- `@nuxt/devtools` 3.4.4 - In-browser Nuxt DevTools (enabled in `nuxt.config.ts`)
- `turbo` ^2.11.16 - Installed in `devDependencies` (`.turbo/` cache directory present; no `turbo.json` pipeline config detected)

## Key Dependencies

**Critical:**
- `ai` ^7.1.14 - Vercel AI SDK core (`streamText`, `generateText`, `convertToModelMessages`, `createUIMessageStreamResponse`, `DefaultChatTransport`) powering `server/assistant/chat.ts`, `server/assistant/generate.ts`, and `app/composables/usePortfolioAssistant.ts`
- `@ai-sdk/google` ^4.0.145 - Google Gemini provider (`createGoogle`) isolated in `server/assistant/provider.ts`
- `@ai-sdk/vue` ^4.0.204 - Vue 3 `useChat` composable wrapped by `app/composables/usePortfolioAssistant.ts`
- `zod` ^4.6.7 - Shared validation schemas across importer + Nuxt Content (`schemas/content-frontmatter.ts`), assistant API/structured outputs (`schemas/assistant.ts`), rate-limit message validation (`server/assistant/guardrails.ts`), and contact form (`app/components/content/Contact.vue`)
- `resend` 6.39.0 - Transactional email client for the contact endpoint (`server/emails/send.ts`)
- `gray-matter` ^4.0.3 - YAML frontmatter parsing/serialization in the offline Notion importer (`importer/run.ts`)

**Infrastructure & UI Modules:**
- `better-sqlite3` 12.11.1 - Native SQLite driver used by `@nuxt/content` v3 (compiled via `pnpm rebuild better-sqlite3` in CI; stores `.data/content/contents.sqlite`)
- `sharp` 0.35.6 - Native image processing library supporting `@nuxt/image` 2.2.1 (`<NuxtImg>` in `app/components/about/ProfilePicture.vue`)
- `@vueuse/core` 14.4.0 & `@vueuse/nuxt` 14.4.0 - Vue composition utilities
- `@nuxt/fonts` 1.2.2 & `@nuxt/icon` 2.6.5 - Transitive Nuxt UI modules providing font loading (`Geist`, `Newsreader` in `app/assets/style/main.css`) and Iconify (`provider: 'iconify'`) plus custom SVG icon bundle (`prefix: 'custom'`, `./app/assets/icons`) configured in `nuxt.config.ts`
- `@vercel/analytics` ^2.0.1 & `@vercel/speed-insights` ^2.1.1 - Vercel telemetry modules registered in `nuxt.config.ts`
- `nuxt-calendly` 0.1.21 - Calendly popup widget composable (`useCalendly`) used in `app/components/content/Contact.vue`
- `nuxt-aos` 1.2.6 - Scroll reveal animations (`AOS.refreshHard()` coordinated with View Transitions in `app/plugins/aos-refresh.client.ts`)
- `ufo` ^1.6.4 - URL joining/normalization utilities
- Registered Nuxt modules with minimal/no custom app code references: `@nuxt/scripts` ^0.13.4, `@nuxtjs/mcp-toolkit` 0.24.6, `auto-skeleton-vue` ^1.0.1 (all listed in `nuxt.config.ts` `modules`)

## Configuration

**Environment:**
- Local environment files present: `.env.example` (template), `.env.local` (ignored by git), `.vercel/.env.development.local` (ignored by git) — contents not read
- Server runtime configuration in `nuxt.config.ts` (`runtimeConfig`):
  - `NUXT_PRIVATE_RESEND_API_KEY` - Conditionally registers `POST /api/emails/send` via Nitro `nitro:config` hook and sets `runtimeConfig.public.resend`
  - `NUXT_CONTACT_TO` / `NUXT_CONTACT_FROM` - Override default contact email routing
  - `NUXT_PRIVATE_AI_API_KEY` - Conditionally registers `POST /api/assistant` via Nitro `nitro:config` hook and sets `runtimeConfig.public.assistantEnabled`
  - `NUXT_PRIVATE_AI_PROVIDER` (default: `google`) & `NUXT_PRIVATE_AI_MODEL` (default: `gemini-2.5-flash`)
- Build-time configuration in `nuxt.config.ts`:
  - `NITRO_PRESET` (`github_pages` / `github-pages` toggles `nitro.prerender.autoSubfolderIndex`)
  - `NUXT_APP_BASE_URL` (default: `/`; disables `robots.txt` when non-root subpath is set)
  - `NUXT_PUBLIC_SITE_URL` (default: `https://markuswagner.cloud`)
- Test runtime environment: `E2E_PORT` (default: `4173` in `playwright.config.ts`), `PORT` (`scripts/serve-static.mjs`), `CI`

**Build & Tooling Configs:**
- `nuxt.config.ts` - Core Nuxt modules, MDC/Shiki highlighting, runtimeConfig, Nitro prerender routes, conditional server route hooks, i18n, icons, OG image, robots, experimental View Transitions (`experimental.viewTransition: true`)
- `content.config.ts` - Nuxt Content v3 collections (`<type>_<locale>` for 6 imported types × 2 locales, plus `content_en` and `content_de`)
- `app/app.config.ts` - Profile metadata, theme palette defaults (`primary: 'dracula'`), Nuxt UI component variants/prose styling, favicon/manifest links
- `tsconfig.json` & `server/tsconfig.json` - Project references to generated `.nuxt/tsconfig.{app,server,shared,node}.json`
- `eslint.config.mjs` - `@nuxt/eslint-config/flat` with `stylistic: true` and `vue/multi-word-component-names: 'off'`
- `.editorconfig` - 2-space indentation, LF line endings, UTF-8
- `vitest.config.ts` & `playwright.config.ts` - Unit and E2E test runner configurations
- `evals/promptfooconfig.yaml` - Promptfoo evaluation configuration

## Platform Requirements

**Development:**
- Node.js 24 (`v24.24.0` via `.nvmrc` / `mise.toml`) and `pnpm@11.29.0`
- Native build toolchain capable of compiling `better-sqlite3` and `sharp` (if prebuilds are unavailable)
- Chromium installed via Playwright (`pnpm exec playwright install --with-deps chromium`) for `pnpm test:e2e` and `pnpm generate:cv`
- Optional `NUXT_PRIVATE_AI_API_KEY` for live assistant dev testing and Promptfoo evals; optional `NUXT_PRIVATE_RESEND_API_KEY` for contact form submissions

**Production:**
- **Primary (Vercel):** Full-stack / hybrid static + Nitro Functions deployment at `https://markuswagner.cloud`, built via `vercel build` in `.github/workflows/deploy.yml` (supports optional `/api/emails/send` and `/api/assistant` serverless routes when secrets are configured)
- **Static Mirror (GitHub Pages):** Pure static prerendered output (`.output/public`) built with `NITRO_PRESET=github_pages` in `.github/workflows/pages.yml`, with server-backed features cleanly degraded to static fallbacks

---

*Stack analysis: 2026-12-21*
