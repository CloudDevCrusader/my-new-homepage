# Markus Wagner Portfolio

Personal bilingual (`en` / `de`) portfolio of Markus Wagner, live at [markuswagner.cloud](https://markuswagner.cloud). Built with Nuxt 4, Nuxt UI, Nuxt Content, Nuxt i18n, and Nuxt SEO.

## Development

```bash
pnpm install
pnpm import:notion   # Generate content/en, content/de, public/notion, and import-report.md
pnpm dev
```

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start local development server |
| `pnpm import:notion` | Run offline Notion importer from `../notion-export/` |
| `pnpm test` | Run Vitest unit & importer tests |
| `pnpm test:e2e` | Run Playwright browser E2E tests against `.output/public` (desktop + mobile) |
| `pnpm typecheck` | Run TypeScript type check |
| `pnpm lint` / `pnpm lint:fix` | Run ESLint |
| `pnpm generate` | Build static output into `.output/public` |
| `pnpm preview` | Preview generated static output |
| `pnpm check:idempotent` | Assert a second `import:notion` run leaves no git diff |

Phase verification gates:

```bash
bash scripts/check-phase4.sh
bash scripts/check-phase5.sh
```

## Content & German Overrides

- Generated collections live under `content/en/<type>/` and `content/de/<type>/` (`profile`, `skills`, `experience`, `project`, `certifications`, `education`) and are overwritten by `pnpm import:notion`.
- Hand-authored German overrides live under `importer/overrides/de/<type>/<id>.md` and merge over the matching EN record on every import.
- Unoverridden DE records fall back to EN at runtime, are listed in `import-report.md`, and emit `noindex, follow`.

## Environment

The contact form sends mail via Resend. Copy `.env.example` to `.env` and set `NUXT_PRIVATE_RESEND_API_KEY` (and optionally `NUXT_CONTACT_TO` / `NUXT_CONTACT_FROM`).

## Deployment

Deployed to Vercel as a static site:

- Root Directory: `markuswagner.cloud`
- Build command: `pnpm generate`
- Output directory: `.output/public`
