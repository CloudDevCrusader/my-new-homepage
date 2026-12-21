# Markus Wagner Portfolio (`markuswagner.cloud`)

Bilingual (`en` / `de`) personal portfolio, interactive CV, and grounded AI portfolio assistant for Markus Wagner.

- **Production (Vercel):** [https://markuswagner.cloud](https://markuswagner.cloud)
- **Static Mirror (GitHub Pages):** [https://clouddevcrusader.github.io/my-new-homepage/](https://clouddevcrusader.github.io/my-new-homepage/)

Built with **Nuxt 4.7**, **Nuxt UI v4**, **Nuxt Content v3**, **@nuxtjs/i18n**, **@nuxtjs/seo**, **Tailwind CSS v4 + SCSS design tokens**, **nuxt-aos** + custom `v-reveal` motion, **nuxt-calendly**, **Vercel AI SDK** (`ai`, `@ai-sdk/vue`, `@ai-sdk/google`), **Resend**, **Vercel Analytics & Speed Insights**, **Vitest**, **Playwright**, and **Promptfoo**.

---

## Key Features

- **Bilingual EN / DE Routing & SEO Hygiene**
  - Prefix locale routing (`strategy: 'prefix'` -> `/en/...`, `/de/...`) with hand-authored German overrides under `importer/overrides/de/`.
  - Automatic English fallback on untranslated `/de` records with `<meta name="robots" content="noindex, follow">`, while EN pages and static/overridden DE pages remain indexable.
  - Layout-level `hreflang` alternates (`en`, `de`, `x-default`).
- **Offline Deterministic Notion Content Pipeline**
  - `notion-export/` serves as the offline source of truth; `pnpm import:notion` transforms records into validated Markdown collections (`content/en`, `content/de`) against a shared Zod frontmatter schema (`schemas/content-frontmatter.ts`).
  - Copies and validates local `/notion/` media assets, enforces contact PII allowlisting, regenerates `server/assistant/corpus.generated.ts`, `public/llms.txt`, and `public/llms-full.txt`, and verifies strict idempotency (`pnpm check:idempotent`).
- **Printable A4 CV & Downloadable PDFs**
  - Dedicated printable CV routes (`/en/cv`, `/de/cv`, plus `/cv` redirect) styled with `@page` and `@media print` rules.
  - Playwright-generated downloadable EN/DE PDF resumes (`pnpm generate:cv` -> `public/cv/markus-wagner-cv-{en,de}.pdf`).
- **Grounded AI Portfolio Assistant & Machine-Readable `llms.txt`**
  - Grounded Q&A drawer (`server/assistant/`) with strict internal citation allowlisting, prompt-injection & PII/NDA guardrails, EU AI Act Art. 50 disclosure badge, and a Promptfoo evaluation suite (`evals/`).
  - Static `/llms.txt` and `/llms-full.txt` artifacts for external LLM/agent discovery.
- **Legal, Contact & Interactive UX**
  - Bilingual legal pages (`/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`).
  - Calendly booking widget (`nuxt-calendly`), Resend-powered contact form (`/api/emails/send`) with graceful static degradation, interactive theme picker (`ThemePicker.vue`), animated canvas background (`AnimatedBackground.vue`), accessible focus rings, and `prefers-reduced-motion` support.

---

## Quick Start

### Prerequisites

- **Node.js 24** (pinned in `.nvmrc` and `mise.toml`)
- **pnpm 11.29.0** (matching `packageManager` in `package.json`)

### Local Development

Run all commands from the repository root:

```bash
pnpm install
cp .env.example .env   # Optional: configure Resend and/or AI Assistant keys
pnpm import:notion     # Regenerate content/en, content/de, public/notion, llms*.txt, and corpus
pnpm dev               # Start local Nuxt dev server (http://localhost:3000)
```

---

## Repository Layout

```text
.
├── app/                   # Nuxt 4 application (pages, components, composables, plugins, utils, assets)
├── content/               # Generated localized Markdown collections (content/en, content/de)
├── importer/              # Offline Notion importer, corpus/llms generators & DE overrides (importer/overrides/de)
├── i18n/                  # Localized UI strings (i18n/locales/en, i18n/locales/de)
├── public/                # Static assets: /notion/* media, /cv/*.pdf, /llms.txt, /llms-full.txt, HTML redirects
├── schemas/               # Shared Zod frontmatter schema (schemas/content-frontmatter.ts)
├── scripts/               # Verification gates (check-phase4/5/6, check-idempotent, check-leftovers), PDF & static server
├── server/                # Nitro server routes: Resend contact endpoint (server/emails) & AI assistant (server/assistant)
├── tests/                 # Vitest unit/importer/assistant tests & Playwright E2E suite (tests/e2e)
├── evals/                 # Promptfoo grounded-answer evaluation config & reference dataset
├── notion-export/         # Offline Notion export source of truth (read-only input for the importer)
├── .github/workflows/     # CI & Vercel deploy (deploy.yml) + GitHub Pages static deploy (pages.yml)
└── .planning/             # Project roadmap, phase plans, verification reports, and UI/code reviews
```

---

## Scripts

All scripts defined in `package.json`:

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start local Nuxt development server |
| `pnpm build` | Build Nuxt application (client + Nitro server bundle) |
| `pnpm generate` | Prerender static site into `.output/public` |
| `pnpm generate:cv` | Render `/en/cv` and `/de/cv` to downloadable A4 PDFs in `public/cv/` via Playwright |
| `pnpm preview` | Preview built output locally (`nuxt preview`) |
| `pnpm start` | Start built Nitro Node server (`node .output/server/index.mjs`) |
| `pnpm postinstall` | Run `nuxt prepare` to regenerate `.nuxt` types after install |
| `pnpm typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm lint:fix` | Run ESLint with automatic fixes |
| `pnpm test` | Run Vitest unit, importer, and assistant test suite |
| `pnpm test:coverage` | Run Vitest suite with V8 coverage report |
| `pnpm test:e2e` | Run Playwright E2E suite against `.output/public` (desktop + mobile) |
| `pnpm import:notion` | Run offline Notion importer from `./notion-export/` |
| `pnpm check:idempotent` | Assert a second `pnpm import:notion` run leaves zero git diff |

---

## Environment Variables

Copy `.env.example` to `.env` for local development. All variables are optional — omitting server secrets cleanly disables only those server-backed features.

| Variable | Scope | Default | Behavior & Fallback |
| --- | --- | --- | --- |
| `NUXT_PRIVATE_RESEND_API_KEY` | Server-only | *(unset)* | Registers `POST /api/emails/send` via Resend. When unset, the contact form degrades gracefully without exposing a broken endpoint. |
| `NUXT_CONTACT_TO` | Server-only | `jobsearch@markuswagner.cloud` | Recipient email address for Resend contact submissions. |
| `NUXT_CONTACT_FROM` | Server-only | `Markus Wagner <jobsearch@markuswagner.cloud>` | Sender header for Resend contact submissions. |
| `NUXT_PRIVATE_AI_API_KEY` | Server-only | *(unset)* | Registers `POST /api/assistant` and enables live AI chat. When unset, the assistant drawer shows a fallback panel linking to CV, Contact, `/llms.txt`, and `/llms-full.txt`. |
| `NUXT_PRIVATE_AI_PROVIDER` | Server-only | `google` | AI SDK provider identifier used by `server/assistant/provider.ts`. |
| `NUXT_PRIVATE_AI_MODEL` | Server-only | `gemini-2.5-flash` | Model ID passed to the AI provider. |
| `NUXT_APP_BASE_URL` | Build-time | `/` | Base path for Nuxt assets, routes, and `useAssetPath()` public links (e.g. `/my-new-homepage/` for subpath GitHub Pages deploys). |
| `NUXT_PUBLIC_SITE_URL` | Build-time | `https://markuswagner.cloud` | Canonical origin used by `@nuxtjs/seo` (`site.url`) and `@nuxtjs/i18n` (`i18n.baseUrl`). |

---

## Content & i18n Workflow

1. **Offline Notion import:** `pnpm import:notion` parses `notion-export/`, validates records against `schemas/content-frontmatter.ts`, copies referenced media into `public/notion/`, enforces the contact PII allowlist, writes `import-report.md`, and updates `public/llms.txt`, `public/llms-full.txt`, and `server/assistant/corpus.generated.ts`.
2. **German overrides & fallback:** Hand-edited German translations live outside generated folders in `importer/overrides/de/<type>/<id>.md` and are merged over English records on every import.
3. **SEO safety:** Untranslated `/de` routes falling back to English emit `<meta name="robots" content="noindex, follow">`; English routes and overridden/static German routes remain `index, follow`. Layout-level `useLocaleHead` outputs canonical `hreflang` (`en`, `de`, `x-default`).

---

## Deployment

This repository supports two parallel deployment targets: **GitHub Pages** (zero-cost static hosting) and **Vercel** (production full-stack hosting).

### 1. GitHub Pages (Static — `.github/workflows/pages.yml`)

- **Triggers:** Automatic on push to `main`, plus manual `workflow_dispatch`.
- **One-time repository setup:** In GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
- **Automatic subpath & custom-domain handling:** The workflow runs `actions/configure-pages@v5` and passes:
  - `NITRO_PRESET=github_pages` (enables `.nojekyll`, subfolder `index.html` output, and `404.html`)
  - `NUXT_APP_BASE_URL=${{ steps.pages.outputs.base_path }}/` (resolves to `/my-new-homepage/` on project Pages or `/` when a custom domain is attached; disables subpath `robots.txt` generation automatically)
  - `NUXT_PUBLIC_SITE_URL=${{ steps.pages.outputs.origin }}`
- **Zero secrets in static builds:** Neither `NUXT_PRIVATE_RESEND_API_KEY` nor `NUXT_PRIVATE_AI_API_KEY` is passed to `pages.yml`, keeping credentials out of static bundles and activating built-in graceful fallbacks.
- **Simulate a GitHub Pages subpath build locally:**

```bash
NITRO_PRESET=github_pages \
NUXT_APP_BASE_URL=/my-new-homepage/ \
NUXT_PUBLIC_SITE_URL=https://clouddevcrusader.github.io \
pnpm generate
```

#### Static vs Server-Only Feature Matrix

| Feature | GitHub Pages (Static) | Vercel (Full-Stack) |
| --- | --- | --- |
| Bilingual portfolio pages (`/en`, `/de`, `/works`, `/writing`, `/experience`, `/about`) | Supported | Supported |
| Printable CV (`/en/cv`, `/de/cv`) & downloadable PDFs (`/cv/markus-wagner-cv-{en,de}.pdf`) | Supported (base-URL-aware) | Supported |
| Static machine-readable endpoints (`/llms.txt`, `/llms-full.txt`) | Supported (base-URL-aware) | Supported |
| Calendly booking widget, theme picker, animations, legal pages | Supported | Supported |
| Contact form submission (`POST /api/emails/send` via Resend) | Static fallback (server route disabled) | Supported when `NUXT_PRIVATE_RESEND_API_KEY` is set |
| Live AI Portfolio Assistant (`POST /api/assistant`) | Fallback drawer with CV/Contact/`llms*.txt` links | Supported when `NUXT_PRIVATE_AI_API_KEY` is set |

### 2. Vercel (Full-Stack / Production — `.github/workflows/deploy.yml`)

CI runs `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm generate`, and `pnpm test:e2e`, then deploys preview builds on pull requests and production builds on push to `main`.

- **Root Directory:** `.` (repository root / empty)
- **Build Command:** `pnpm generate`
- **Output Directory:** `.output/public`
- **GitHub Actions secrets:** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
- **Optional Vercel runtime env vars:** Set `NUXT_PRIVATE_RESEND_API_KEY` (and optional `NUXT_CONTACT_TO` / `NUXT_CONTACT_FROM`) and `NUXT_PRIVATE_AI_API_KEY` (and optional `NUXT_PRIVATE_AI_PROVIDER` / `NUXT_PRIVATE_AI_MODEL`) in the Vercel project environment to activate `/api/emails/send` and `/api/assistant`.

---

## Testing & Quality Gates

```bash
# Static checks & unit tests
pnpm lint                 # ESLint
pnpm typecheck            # TypeScript check (tsc --noEmit)
pnpm test                 # Vitest suite (importer, schema, PII, composables, assistant)
pnpm test:coverage        # Vitest suite with coverage report
pnpm check:idempotent     # Verify re-running import:notion produces zero git diff

# Static build & browser E2E
pnpm generate             # Prerender static site to .output/public
pnpm test:e2e             # Playwright E2E suite against .output/public (desktop + mobile)

# Phase verification gates
bash scripts/check-phase4.sh
bash scripts/check-phase5.sh
bash scripts/check-phase6.sh

# Grounded AI assistant evals (requires NUXT_PRIVATE_AI_API_KEY)
NUXT_PRIVATE_AI_API_KEY=... pnpm exec promptfoo eval -c evals/promptfooconfig.yaml --fail-on-error
```
