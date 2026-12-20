# Markus Wagner Portfolio (`markuswagner.cloud`)

Bilingual (`en` / `de`) personal portfolio and CV site of Markus Wagner, live at [markuswagner.cloud](https://markuswagner.cloud). Built with **Nuxt 4**, **Nuxt UI**, **Nuxt Content**, **Nuxt i18n**, and **Nuxt SEO**.

A local Notion export (`notion-export/`) acts as the single source of truth: an offline, deterministic importer transforms the export into validated Markdown collections and local assets committed at the repository root.

## Repository Layout

```text
.
├── app/                  # Nuxt 4 application (pages, components, composables, plugins, styles)
├── content/              # Generated localized Markdown collections (content/en, content/de)
├── importer/             # Offline Notion importer & hand-authored German overrides
├── scripts/              # Phase verification and hygiene check scripts
├── tests/                # Vitest unit/importer tests and Playwright E2E suite
├── notion-export/        # Source Notion export (offline input for the importer)
└── .planning/            # Project roadmap, phase plans, verification reports, and UI/code reviews
```

## Quick Start

Run all commands directly from the repository root:

```bash
pnpm install
pnpm import:notion   # Regenerate content/en, content/de, public/notion, and import-report.md
pnpm dev             # Start local dev server
```

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start local development server |
| `pnpm import:notion` | Run offline Notion importer from `./notion-export/` |
| `pnpm test` | Run Vitest unit & importer tests |
| `pnpm test:e2e` | Run Playwright browser E2E tests against `.output/public` (desktop + mobile) |
| `pnpm typecheck` | Run TypeScript type check |
| `pnpm lint` / `pnpm lint:fix` | Run ESLint |
| `pnpm generate` | Build static output into `.output/public` |
| `pnpm preview` | Preview generated static output |
| `pnpm check:idempotent` | Assert a second `import:notion` run leaves no git diff |

## Content & i18n Workflow

1. **Offline Notion import:** `pnpm import:notion` parses `notion-export/`, validates records against the shared Zod schema (`schemas/content-frontmatter.ts`), copies referenced assets to `public/notion/`, enforces contact PII allowlisting, and writes `import-report.md`.
2. **German overrides & fallback:** Hand-edited German translations live outside generated folders in `importer/overrides/de/<type>/<id>.md` and are merged over EN records on every import.
3. **SEO safety:** Imported `/de` pages falling back to English emit `<meta name="robots" content="noindex, follow">`, while EN pages and static/overridden DE pages remain indexable. Layout-level `useLocaleHead` emits `hreflang` (`en`, `de`, `x-default`).

## Environment

The contact form sends mail via Resend. Copy `.env.example` to `.env` and set `NUXT_PRIVATE_RESEND_API_KEY` (and optionally `NUXT_CONTACT_TO` / `NUXT_CONTACT_FROM`).

## Verification & Quality Gates

```bash
pnpm test               # Vitest suite (importer, schema, PII, composable fallback)
pnpm test:e2e           # Playwright E2E suite against prerendered .output/public (desktop + mobile)
pnpm typecheck          # TypeScript check
pnpm lint               # ESLint
pnpm generate           # Prerender static site to .output/public
pnpm check:idempotent   # Verify re-running import:notion produces no diff
bash scripts/check-phase4.sh
bash scripts/check-phase5.sh
bash scripts/check-phase6.sh
```

## Deployment

Deployed to Vercel as a static site:

- **Root Directory:** `.` (repository root / empty)
- **Build Command:** `pnpm generate`
- **Output Directory:** `.output/public`
