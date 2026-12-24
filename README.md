<div align="center">

<img src="public/android-chrome-192x192.png" alt="Markus Wagner Logo" width="84" height="84" />

# Markus Wagner Portfolio (`markuswagner.cloud`)

**Bilingual (`EN` / `DE`) personal portfolio, printable A4 CV, grounded AI portfolio assistant, and Pulumi IaC — unified in a pnpm workspace monorepo.**

[![Live on Vercel](https://img.shields.io/badge/Production-markuswagner.cloud-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://markuswagner.cloud)
[![GitHub Pages](https://img.shields.io/badge/Static_Mirror-GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)](https://clouddevcrusader.github.io/my-new-homepage/)
[![CI & Deploy](https://img.shields.io/github/actions/workflow/status/CloudDevCrusader/my-new-homepage/deploy.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI%20%26%20Deploy)](https://github.com/CloudDevCrusader/my-new-homepage/actions/workflows/deploy.yml)

<br />

<img src="docs/assets/portfolio-demo.gif" alt="Markus Wagner Portfolio interactive walkthrough: Home, Works, Experience, Printable CV, German locale, and AI Assistant drawer" width="880" />

</div>

---

## Tech Stack

<div align="center">

### Application & UI
[![Nuxt 4.7](https://img.shields.io/badge/Nuxt_4.7-00DC82?style=flat-square&logo=nuxtdotjs&logoColor=white)](https://nuxt.com)
[![Vue 3](https://img.shields.io/badge/Vue_3.5-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite 8 + Rolldown](https://img.shields.io/badge/Vite_8_/_Rolldown-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Sass](https://img.shields.io/badge/SCSS_Tokens-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com)
[![Vercel AI SDK](https://img.shields.io/badge/Vercel_AI_SDK-000000?style=flat-square&logo=vercel&logoColor=white)](https://sdk.vercel.ai)
[![Google Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev)
[![Resend](https://img.shields.io/badge/Resend-000000?style=flat-square&logo=resend&logoColor=white)](https://resend.com)

### Monorepo, Infrastructure & Quality
[![pnpm 11 Workspace](https://img.shields.io/badge/pnpm_11_Workspace-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/workspaces)
[![Node.js 24](https://img.shields.io/badge/Node.js_24-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Pulumi](https://img.shields.io/badge/Pulumi_IaC-8A3391?style=flat-square&logo=pulumi&logoColor=white)](https://www.pulumi.com)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev)
[![ESLint](https://img.shields.io/badge/ESLint_9-4B32C3?style=flat-square&logo=eslint&logoColor=white)](https://eslint.org)

</div>

> Built with **Nuxt 4.7**, **Nuxt UI v4**, **Nuxt Content v3**, **@nuxtjs/i18n**, **@nuxtjs/seo**, **Tailwind CSS v4 + SCSS design tokens**, **nuxt-aos** + custom `v-reveal` motion, **nuxt-calendly**, **Vercel AI SDK** (`ai`, `@ai-sdk/vue`, `@ai-sdk/google`), **Resend**, **Vercel Web Analytics & Speed Insights**, **Pulumi** (`@pulumiverse/vercel`), **Vitest**, **Playwright**, and **Promptfoo**.

---

## Monorepo Architecture

This repository is a **plain pnpm workspace monorepo** (`pnpm-workspace.yaml`) uniting two packages under a single root `pnpm-lock.yaml` — keeping the Nuxt app at the repo root (`.`) for zero-friction Vercel and GitHub Pages builds while managing cloud infrastructure in `infrastructure/`:

```mermaid
flowchart LR
    subgraph WS["pnpm Workspace (single pnpm-lock.yaml)"]
        ROOT["Root Package (.)\nmarkuswagner-cloud\nNuxt 4.7 Portfolio + Nitro API"]
        INFRA["Workspace Package (infrastructure/)\nPulumi TypeScript IaC\n@pulumiverse/vercel"]
    end

    subgraph CI["GitHub Actions"]
        DEPLOY["deploy.yml\n1. Pulumi Preview / Up + Outputs\n2. Lint + Typecheck + Tests + E2E\n3. Vercel Preview / Prod"]
        PAGES["pages.yml\nStatic Prerender (github_pages)\nSubpath Base URL"]
    end

    INFRA -->|"pnpm install --frozen-lockfile\n--filter infrastructure... --ignore-scripts"| DEPLOY
    ROOT -->|"pnpm install --frozen-lockfile"| DEPLOY
    ROOT -->|"pnpm generate"| PAGES
    DEPLOY -->|"Pulumi Up + Vercel Deploy (main)"| VERCEL["Vercel Production\nmarkuswagner.cloud"]
    PAGES -->|"Static Artifact"| GHPAGES["GitHub Pages Mirror\nclouddevcrusader.github.io"]
```

| Package | Path | Name | Responsibility |
| --- | --- | --- | --- |
| **Portfolio Web App** | `.` | `markuswagner-cloud` | Nuxt 4.7 bilingual site, Nitro API (`/api/assistant`, `/api/emails/send`), Notion importer, E2E & unit tests |
| **Cloud Infrastructure** | `infrastructure/` | `infrastructure` | Pulumi TypeScript stack managing the Vercel project, build/runtime settings, and apex/www custom domains |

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
  - Lazy-loaded Q&A slideover drawer (`AssistantDrawer.vue` -> `AssistantChatSlideover.vue` / `AssistantFallbackSlideover.vue`) backed by `server/assistant/` with strict internal citation allowlisting, prompt-injection & PII/NDA guardrails, EU AI Act Art. 50 disclosure badge, and a Promptfoo evaluation suite (`evals/`).
  - Static `/llms.txt` and `/llms-full.txt` artifacts for external LLM/agent discovery.
- **Optimized Vite 8 / Rolldown Client Bundling**
  - Explicit `vite.$client.build.rolldownOptions.output.codeSplitting` vendor/parser chunking (`vue-vendor`, `i18n-vendor`, `ui-vendor`, `comark-markdown`, `comark-shiki`, `ai-vendor`) keeping all emitted client chunks under 260 KiB minified.
- **Infrastructure as Code (Pulumi + Vercel)**
  - Declarative Vercel project, runtime (`nodeVersion`, fluid compute, region), and domain redirect (`markuswagner.cloud` -> `www.markuswagner.cloud`) managed via `infrastructure/vercel.ts` with Vitest unit & integration policy tests.
- **Legal, Contact & Interactive UX**
  - Bilingual legal pages (`/en/impressum`, `/de/impressum`, `/en/datenschutz`, `/de/datenschutz`).
  - Calendly booking widget (`nuxt-calendly`), Resend-powered contact form (`/api/emails/send`) with graceful static degradation, interactive theme picker (`ThemePicker.vue`), animated canvas background (`AnimatedBackground.vue`), accessible focus rings, and `prefers-reduced-motion` support.

<details>
<summary><strong>Preview: Social / Open Graph Card</strong></summary>

<p align="center">
  <img src="public/og.png" alt="Markus Wagner Portfolio Open Graph preview" width="760" />
</p>

</details>

---

## Quick Start

### Prerequisites

- **Node.js 24** (pinned in `.nvmrc`)
- **pnpm 11.29.0** (matching `packageManager` in `package.json`)
- **Pulumi CLI** *(optional, only needed for running local `pulumi preview` / `pulumi up` in `infrastructure/`)*

### Local Development

Run all commands from the repository root — a single `pnpm install` installs both the Nuxt app and `infrastructure/`:

```bash
pnpm install
cp .env.example .env   # Optional: configure Resend and/or AI Assistant keys
pnpm env:sync          # Optional: sync VERCEL_ORG_ID, VERCEL_PROJECT_ID & VERCEL_TOKEN from Pulumi into .env
pnpm import:notion     # Regenerate content/en, content/de, public/notion, llms*.txt, and corpus
pnpm dev               # Start local Nuxt dev server (http://localhost:3000)
```

---

## Repository Layout

```text
.
├── pnpm-workspace.yaml    # Unified pnpm workspace ('.' + 'infrastructure') & allowBuilds policy
├── pnpm-lock.yaml         # Single workspace lockfile for both app and infrastructure
├── package.json           # Root Nuxt app + workspace scripts (infra:*, typecheck:all)
├── app/                   # Nuxt 4 application (pages, components, composables, plugins, utils, assets)
├── content/               # Generated localized Markdown collections (content/en, content/de)
├── infrastructure/        # Pulumi TypeScript IaC package (vercel.ts, Pulumi.yaml, tests/)
├── importer/              # Offline Notion importer, corpus/llms generators & DE overrides (importer/overrides/de)
├── i18n/                  # Localized UI strings (i18n/locales/en, i18n/locales/de)
├── public/                # Static assets: /notion/* media, /cv/*.pdf, /llms.txt, /llms-full.txt, og.png
├── schemas/               # Shared Zod frontmatter schema (schemas/content-frontmatter.ts)
├── scripts/               # Verification gates (check-phase4/5/6, check-idempotent, check-leftovers), PDF & static server
├── server/                # Nitro server routes: Resend contact endpoint (server/emails) & AI assistant (server/assistant)
├── tests/                 # Vitest unit/importer/assistant tests & Playwright E2E suite (tests/e2e)
├── evals/                 # Promptfoo grounded-answer evaluation config & reference dataset
├── docs/                  # Architecture specs, plans, CV archive, and README visual assets (docs/assets/)
├── notion-export/         # Offline Notion export source of truth (read-only input for the importer)
├── .githooks/             # Shared pre-commit & pre-push quality gates (activated via pnpm prepare)
├── .github/workflows/     # CI & Pulumi + Vercel deploy (deploy.yml) + GitHub Pages static deploy (pages.yml)
└── .planning/             # Project roadmap, phase plans, verification reports, and UI/code reviews
```

---

## Scripts

All workspace scripts defined in root `package.json`:

| Command | Scope | Purpose |
| --- | --- | --- |
| `pnpm dev` | App (`.`) | Start local Nuxt development server |
| `pnpm build` | App (`.`) | Build Nuxt application (client + Nitro server bundle) |
| `pnpm generate` | App (`.`) | Prerender static site into `.output/public` |
| `pnpm generate:cv` | App (`.`) | Render `/en/cv` and `/de/cv` to downloadable A4 PDFs in `public/cv/` via Playwright |
| `pnpm preview` | App (`.`) | Preview built output locally (`nuxt preview`) |
| `pnpm start` | App (`.`) | Start built Nitro Node server (`node .output/server/index.mjs`) |
| `pnpm postinstall` | App (`.`) | Run `nuxt prepare` to regenerate `.nuxt` types after install |
| `pnpm prepare` | Repo | Point `git config core.hooksPath` to `.githooks` |
| `pnpm typecheck` | App (`.`) | Run TypeScript type check for the Nuxt app (`tsc --noEmit`) |
| `pnpm typecheck:all` | Workspace | Run `typecheck` across all workspace packages (`pnpm -r typecheck`) |
| `pnpm infra:typecheck` | Infra | Run TypeScript type check in `infrastructure/` (`pnpm --filter infrastructure typecheck`) |
| `pnpm infra:test` | Infra | Run Pulumi unit & policy contract tests (`pnpm --filter infrastructure test:unit`) |
| `pnpm infra:test:all` | Infra | Run all Pulumi unit + integration tests (`pnpm --filter infrastructure test:all`) |
| `pnpm env:sync` | Workspace | Sync `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` from Pulumi stack into local `.env` (supports `--no-token`, `--stack`, `--env-file`) |
| `pnpm lint` | Repo | Run ESLint across the entire monorepo (app + `infrastructure/`) |
| `pnpm lint:fix` | Repo | Run ESLint with automatic fixes |
| `pnpm test` | App (`.`) | Run Vitest unit, importer, and assistant test suite |
| `pnpm test:coverage` | App (`.`) | Run Vitest suite with V8 coverage report |
| `pnpm test:e2e` | App (`.`) | Run Playwright E2E suite against `.output/public` (desktop + mobile) |
| `pnpm import:notion` | App (`.`) | Run offline Notion importer from `./notion-export/` |
| `pnpm check:idempotent` | App (`.`) | Assert a second `pnpm import:notion` run leaves zero git diff |

---

## Infrastructure as Code (`infrastructure/`)

Cloud resources for Vercel (`markuswagner-cloud` project, `www.markuswagner.cloud`, and 308 apex redirect from `markuswagner.cloud`) are managed in [`infrastructure/`](infrastructure/vercel.ts) using **Pulumi** (`@pulumi/pulumi` + `@pulumiverse/vercel`):

- **Unified lockfile:** `infrastructure` is a first-class pnpm workspace member sharing the root `pnpm-lock.yaml` (no nested lockfile or `pnpm-workspace.yaml`).
- **Scoped CI install:** The `pulumi` job in `.github/workflows/deploy.yml` runs `pnpm install --frozen-lockfile --filter infrastructure... --ignore-scripts` so CI installs only Pulumi dependencies without running root `nuxt prepare` or downloading Playwright/Nuxt binaries.
- **Local infrastructure checks:**

```bash
pnpm infra:typecheck   # TypeScript check for infrastructure/
pnpm infra:test        # Pulumi unit, policy, and workflow/hook contract tests
pnpm infra:test:all    # Unit + integration tests
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development. All variables are optional — omitting server secrets cleanly disables only those server-backed features.

> [!NOTE]
> **Developer notice (`.env` sync from Pulumi):** Run `pnpm env:sync` (requires `pulumi login` or `PULUMI_ACCESS_TOKEN`) to automatically populate or refresh `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` in your local `.env` file from the Pulumi stack (`markuswagner/infrastructure/dev`), or pass `pnpm env:sync -- --no-token` to sync only the non-secret IDs. Keep `.env` / `.env.local` out of git, update app secrets (`NUXT_PRIVATE_RESEND_API_KEY`, `NUXT_PRIVATE_AI_API_KEY`, `FLAGS`) manually as needed, and re-run `pnpm env:sync` whenever Pulumi outputs or `vercel:apiToken` rotate.

| Variable | Scope | Default | Behavior & Fallback |
| --- | --- | --- | --- |
| `VERCEL_ORG_ID` | Local CLI / CI | *(from Pulumi `vercelTeamId`)* | Vercel team/org ID for local `vercel` CLI commands. Synced into `.env` via `pnpm env:sync` and exported from Pulumi in CI. |
| `VERCEL_PROJECT_ID` | Local CLI / CI | *(from Pulumi `projectId`)* | Vercel project ID for local `vercel` CLI commands. Synced into `.env` via `pnpm env:sync` and exported from Pulumi in CI. |
| `VERCEL_TOKEN` | Local CLI / CI (secret) | *(from Pulumi `vercel:apiToken`)* | Vercel API token for `vercel pull` / `vercel deploy`. Synced into `.env` (`0600`) via `pnpm env:sync` and decrypted + masked in CI. |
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

This repository supports two parallel deployment targets: **Vercel** (production full-stack hosting provisioned via Pulumi) and **GitHub Pages** (zero-cost static mirror).

### 1. Pulumi + Vercel (Dev/Preview and Production — `.github/workflows/deploy.yml`)

1. **`pulumi` job:** Caches and installs scoped dependencies from root `pnpm-lock.yaml` (`pnpm install --frozen-lockfile --filter infrastructure... --ignore-scripts`), runs `pnpm --filter infrastructure typecheck` and `pnpm --filter infrastructure test:unit`, runs `pulumi preview` (commenting on same-repo PRs) and `pulumi up` on `main`, and exports `vercel-org-id` (`vercelTeamId`) and `vercel-project-id` (`projectId`) as job outputs.
2. **`verify-and-deploy` job** *(depends on `pulumi`)*: Installs root dependencies (`pnpm install --frozen-lockfile && pnpm rebuild better-sqlite3`), runs `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm generate`, decrypts `vercel:apiToken` securely from Pulumi stack config (masked via `::add-mask::`), and deploys using the Pulumi-exported `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`:
   - Pushes to `main` and same-repo PRs → Vercel Preview/dev.
   - `v*` tags (for example `v1.0.0`) → Vercel Production.

   `vercel.json` disables automatic Git deployments, so a `main` push cannot promote production. Deployments use Node 26 and archived prebuilt output to include the complete Nuxt/Nitro function.

- **Root Directory:** `.` (repository root)
- **Install Command:** `pnpm install && pnpm rebuild better-sqlite3`
- **Build Command:** `pnpm build` (`nuxt build`)
- **Output Directory:** `None` (Vercel Nuxt/Nitro build output)
- **GitHub Actions secrets:** `PULUMI_ACCESS_TOKEN` *(sole required secret — Vercel Org ID, Project ID, and encrypted API token are sourced from Pulumi)*
- **Optional Vercel runtime env vars:** Set `NUXT_PRIVATE_RESEND_API_KEY` (and optional `NUXT_CONTACT_TO` / `NUXT_CONTACT_FROM`) and `NUXT_PRIVATE_AI_API_KEY` (and optional `NUXT_PRIVATE_AI_PROVIDER` / `NUXT_PRIVATE_AI_MODEL`) in the Vercel project environment to activate `/api/emails/send` and `/api/assistant`.

### 2. GitHub Pages (Static Mirror — `.github/workflows/pages.yml`)

- **Triggers:** Automatic on push to `main`, plus manual `workflow_dispatch`.
- **One-time repository setup:** In GitHub, open **Settings -> Pages -> Build and deployment** and set **Source** to **GitHub Actions**.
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

---

## Testing, Git Hooks & Quality Gates

Git hooks in `.githooks/` are enabled automatically via `pnpm prepare`:
- **`.githooks/pre-commit`:** runs `pnpm lint`, `pnpm typecheck:all`, and `pnpm infra:test`.
- **`.githooks/pre-push`:** runs `pnpm infra:test`, `pnpm test`, `pnpm generate`, and `pnpm test:e2e`.

```bash
# Static checks & unit tests (app + infrastructure)
pnpm lint                 # ESLint across the monorepo
pnpm typecheck:all        # TypeScript check across root + infrastructure
pnpm infra:test           # Pulumi unit, policy & workflow contract tests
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
