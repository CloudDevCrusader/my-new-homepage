# Markus Wagner Portfolio (`markuswagner.cloud`)

Bilingual (`en` / `de`) personal portfolio and CV site built with **Nuxt 4**, **Nuxt UI**, **Nuxt Content**, **Nuxt i18n**, and **Nuxt SEO**.

A local Notion export (`notion-export/`) acts as the single source of truth: an offline, deterministic importer transforms the export into validated Markdown collections and local assets committed under `markuswagner.cloud/`.

## Repository Layout

```text
.
├── markuswagner.cloud/   # Nuxt 4 site, offline Notion importer, tests, and verification scripts
├── notion-export/        # Source Notion export (offline input for the importer)
└── .planning/            # Project roadmap, phase plans, verification reports, and UI/code reviews
```

## Quick Start

All app commands run inside `markuswagner.cloud/` (or with `pnpm --dir markuswagner.cloud`):

```bash
cd markuswagner.cloud
pnpm install
pnpm import:notion   # Regenerate content/en, content/de, public/notion, and import-report.md
pnpm dev             # Start local dev server
```

## Content & i18n Workflow

1. **Offline Notion import:** `pnpm import:notion` parses `notion-export/`, validates records against the shared Zod schema (`schemas/content-frontmatter.ts`), copies referenced assets to `public/notion/`, enforces contact PII allowlisting, and writes `import-report.md`.
2. **German overrides & fallback:** Hand-edited German translations live outside generated folders in `markuswagner.cloud/importer/overrides/de/<type>/<id>.md` and are merged over EN records on every import.
3. **SEO safety:** Imported `/de` pages falling back to English emit `<meta name="robots" content="noindex, follow">`, while EN pages and static/overridden DE pages remain indexable. Layout-level `useLocaleHead` emits `hreflang` (`en`, `de`, `x-default`).

## Verification & Quality Gates

```bash
cd markuswagner.cloud
pnpm test               # Vitest suite (importer, schema, PII, composable fallback)
pnpm test:e2e           # Playwright E2E suite against prerendered .output/public (desktop + mobile)
pnpm typecheck          # TypeScript check
pnpm lint               # ESLint
pnpm generate           # Prerender static site to .output/public
pnpm check:idempotent   # Verify re-running import:notion produces no diff
bash scripts/check-phase4.sh
bash scripts/check-phase5.sh
```

## Deployment

Deployed to Vercel as a static site (see [markuswagner.cloud/README.md](markuswagner.cloud/README.md)):

- **Root Directory:** `markuswagner.cloud`
- **Build Command:** `pnpm generate`
- **Output Directory:** `.output/public`
