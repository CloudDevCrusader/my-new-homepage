---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# External Integrations

**Analysis Date:** 2026-12-21

## APIs & External Services

**Generative AI (LLM Inference):**
- Google Gemini API (default model: `gemini-2.5-flash`) - Powers the grounded bilingual AI portfolio assistant (`POST /api/assistant` in `server/assistant/chat.ts`) and Promptfoo structured evaluations (`server/assistant/generate.ts`)
  - SDK/Client: `ai` ^7.1.14 + `@ai-sdk/google` ^4.0.145 (`createGoogle` isolated in `server/assistant/provider.ts`), `@ai-sdk/vue` ^4.0.204 (`useChat` in `app/composables/usePortfolioAssistant.ts`)
  - Auth: `NUXT_PRIVATE_AI_API_KEY` (server-only via `runtimeConfig.aiApiKey`)
  - Config: `NUXT_PRIVATE_AI_PROVIDER` (default `google`; commented drop-in stubs for `mistral` and `openai` exist in `server/assistant/provider.ts`), `NUXT_PRIVATE_AI_MODEL` (default `gemini-2.5-flash`)
  - Safeguards: 15s `AbortSignal.timeout`, `maxOutputTokens: 700`, `temperature: 0.2`, `thinkingBudget: 0` for Google, per-IP sliding-window rate limiter (`server/assistant/guardrails.ts`), and server-side citation allowlist stream filter (`server/assistant/citations.ts`)
  - Fallback: Route `/api/assistant` is omitted at build/Nitro config time when `NUXT_PRIVATE_AI_API_KEY` is unset (`nuxt.config.ts`); `app/components/AssistantDrawer.vue` renders links to CV, Contact, `/llms.txt`, and `/llms-full.txt`

**Transactional Email:**
- Resend - Delivers contact form submissions from `POST /api/emails/send` (`server/emails/send.ts`)
  - SDK/Client: `resend` 6.39.0 (`new Resend(process.env.NUXT_PRIVATE_RESEND_API_KEY)`)
  - Auth: `NUXT_PRIVATE_RESEND_API_KEY` (server-only)
  - Config: `NUXT_CONTACT_TO` (default `jobsearch@markuswagner.cloud`), `NUXT_CONTACT_FROM` (default `Markus Wagner <jobsearch@markuswagner.cloud>`)
  - Fallback: Route `/api/emails/send` is only registered in `nuxt.config.ts` when `NUXT_PRIVATE_RESEND_API_KEY` is present; `app/components/content/Contact.vue` disables the submit button and exposes a tooltip plus direct `mailto:` link

**Scheduling / Booking:**
- Calendly - Popup booking widget invoked from the Contact page (`showPopupWidget('https://calendly.com/mwa93')` in `app/components/content/Contact.vue`)
  - SDK/Client: `nuxt-calendly` 0.1.21 (registered in `nuxt.config.ts`)
  - Auth: Public booking URL (no API key required)

**Icons & Typography:**
- Iconify API - Icon resolution (`provider: 'iconify'` with `clientBundle.scan: true` in `nuxt.config.ts`) alongside local custom SVGs in `app/assets/icons/`
- `@nuxt/fonts` (bundled via `@nuxt/ui`) - Resolves `Geist` and `Newsreader` web fonts referenced in `app/assets/style/main.css`

**Content Source (Offline, Non-API):**
- Notion Export - Offline filesystem export stored in `notion-export/` (no live Notion API calls at build or runtime); transformed deterministically by `pnpm import:notion` (`importer/cli.ts`, `importer/run.ts`) into `content/en/`, `content/de/`, `public/notion/`, `public/llms.txt`, `public/llms-full.txt`, and `server/assistant/corpus.generated.ts`

**AI Evaluation Runner (Dev/Manual):**
- Promptfoo (`evals/promptfooconfig.yaml`) - Runs `evals/generate-grounded-answer.ts` against `evals/reference-dataset.yaml` with deterministic JS assertions and LLM-judge rubrics (requires `NUXT_PRIVATE_AI_API_KEY` and judge provider credentials when executed)

## Data Storage

**Databases:**
- Local SQLite (`.data/content/contents.sqlite`) - Managed by `@nuxt/content` 3.17.0 at build/dev time to index Markdown collections (`content.config.ts`)
  - Connection: Local filesystem (`.data/content/`, gitignored)
  - Client: `better-sqlite3` 12.11.1 (compiled via `pnpm rebuild better-sqlite3` in CI)
- No external production database (PostgreSQL, MySQL, MongoDB, etc.) is connected

**File Storage:**
- Local filesystem / static repository assets only:
  - Imported Notion images in `public/notion/`
  - Playwright-generated A4 CV PDFs in `public/cv/markus-wagner-cv-{en,de}.pdf` (`scripts/generate-cv-pdf.mjs`)
  - Generated machine-readable LLM artifacts in `public/llms.txt` and `public/llms-full.txt` (`importer/llms.ts`)
  - Static Open Graph image `public/og.png` (`app/components/FolioMeta.vue`)

**Caching:**
- In-memory `Map` (`memoryStore`) for `/api/assistant` per-IP sliding-window rate limiting (`server/assistant/guardrails.ts` — comment notes Nitro `useStorage('cache')` is intended for production but not wired yet)
- Implicit LLM prompt prefix caching structured in `server/assistant/prompt.ts` (immutable rules + corpus prefix before dynamic routes)
- Browser `localStorage` for user theme selection (`app/plugins/theme.client.ts`, `app/composables/usePortfolioTheme.ts`) and `i18n_redirected` cookie for locale preference (`nuxt.config.ts`)

## Authentication & Identity

**Auth Provider:**
- None (public portfolio site with no user accounts, login flows, or session auth)
- Contact privacy boundary: PII allowlist enforced at import time via `importer/contact-allowlist.json` (only `jobsearch@markuswagner.cloud` and public LinkedIn URL are permitted in generated content and assistant responses)

## Monitoring & Observability

**Error Tracking:**
- None (no Sentry, Datadog, or external error tracker detected)

**Analytics & Performance Telemetry:**
- Vercel Web Analytics (`@vercel/analytics` ^2.0.1) - Registered as a Nuxt module in `nuxt.config.ts` (serves `/_vercel/insights/script.js` on Vercel; stubbed to empty JS in `scripts/serve-static.mjs` for local E2E runs)
- Vercel Speed Insights (`@vercel/speed-insights` ^2.1.1) - Registered as a Nuxt module in `nuxt.config.ts` (serves `/_vercel/speed-insights/script.js` on Vercel; stubbed in `scripts/serve-static.mjs`)

**Logs:**
- Standard stdout/stderr via `console.log` / `console.error` in scripts and importer (`importer/cli.ts`, `scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`); Nitro/Vercel platform logs for server routes; `server/emails/send.ts` returns `{ error }` directly on caught Resend exceptions

## CI/CD & Deployment

**Hosting:**
- **Vercel (Production & PR Previews):** Primary full-stack deployment at `https://markuswagner.cloud` (`.vercel/project.json` and `.vercel/repo.json` present locally, gitignored)
- **GitHub Pages (Static Mirror):** Parallel static site deployment at `https://clouddevcrusader.github.io/my-new-homepage/` using `NITRO_PRESET=github_pages`

**CI Pipeline:**
- GitHub Actions:
  - `.github/workflows/deploy.yml` - Triggered on `push` to `main` and `pull_request` to `main`. Runs `pnpm install --frozen-lockfile`, `pnpm rebuild better-sqlite3`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm generate`, Playwright Chromium install, `pnpm test:e2e`, and deploys via `vercel pull` / `vercel build` / `vercel deploy --prebuilt` (preview on PR, `--prod` on `main`)
  - `.github/workflows/pages.yml` - Triggered on `push` to `main` and `workflow_dispatch`. Configures Pages via `actions/configure-pages@v5`, builds static bundle with `NITRO_PRESET=github_pages`, verifies required artifacts (`.nojekyll`, `index.html`, `404.html`, `en/index.html`, `de/index.html`, `llms.txt`, `llms-full.txt`), and deploys via `actions/deploy-pages@v4`

## Environment Configuration

**Required env vars:**
- None strictly required for static builds (all server integrations degrade gracefully when unset)
- **For full-stack features (Vercel runtime / local `.env.local`):**
  - `NUXT_PRIVATE_RESEND_API_KEY` - Enables `POST /api/emails/send`
  - `NUXT_CONTACT_TO` - Optional override for contact recipient email
  - `NUXT_CONTACT_FROM` - Optional override for contact sender header
  - `NUXT_PRIVATE_AI_API_KEY` - Enables `POST /api/assistant` and Promptfoo evals
  - `NUXT_PRIVATE_AI_PROVIDER` - Optional provider override (default: `google`)
  - `NUXT_PRIVATE_AI_MODEL` - Optional model override (default: `gemini-2.5-flash`)
- **For build/deploy target customization:**
  - `NITRO_PRESET` - Set to `github_pages` in `.github/workflows/pages.yml`
  - `NUXT_APP_BASE_URL` - Base URL path (set to GitHub Pages `base_path` in `pages.yml`, defaults to `/`)
  - `NUXT_PUBLIC_SITE_URL` - Canonical origin for SEO and i18n (defaults to `https://markuswagner.cloud`)
- **For GitHub Actions Vercel deployment (`.github/workflows/deploy.yml`):**
  - `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`

**Secrets location:**
- Local development: `.env.local` and `.vercel/.env.development.local` (present locally, gitignored; `.env.example` exists as a committed template)
- Production / Preview: Vercel project environment variables (pulled during CI via `vercel pull`) and GitHub Actions repository secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`)
- GitHub Pages builds intentionally inject zero API secrets

## Webhooks & Callbacks

**Incoming:**
- None (no webhook receivers detected; only user-initiated `POST /api/emails/send` and `POST /api/assistant` endpoints)
- Note: `@nuxtjs/mcp-toolkit` 0.24.6 is listed in `nuxt.config.ts` `modules`, though no custom MCP tool/resource handlers exist under `server/mcp/`

**Outgoing:**
- None (no outbound webhook dispatchers; Resend and Gemini API calls are synchronous request/response or streaming per user request)

---

*Integration audit: 2026-12-21*
