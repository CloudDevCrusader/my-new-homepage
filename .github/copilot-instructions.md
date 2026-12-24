# Copilot instructions

## Repository shape

The Markus Wagner portfolio (`markuswagner.cloud`) lives directly at the
repository root (`package.json`, `nuxt.config.ts`, `app/`, `content/`,
`importer/`, `scripts/`, `tests/`, `public/`, `i18n/`, `schemas/`, `server/`):

- The root application is a Nuxt 4 portfolio derived from the Canvas template
  (Nuxt UI, Nuxt Content, Nuxt i18n with `en`/`de`, Nuxt Image, Nuxt SEO, and
  a Resend contact form). CI builds it with `nuxt build` using Root Directory
  `.` (repository root / empty) and deploys archived Vercel output; CI also
  runs `nuxt generate` for static validation.
- `notion-export/` at the repository root contains the offline Notion export
  source of truth. Keep it untouched.
- `my-canvas/` is an untouched local upstream reference copy of the Canvas
  template. Do not edit it.

Use the `packageManager` value in the root `package.json` and the root
`pnpm-lock.yaml` (pnpm).

## Product source of truth

The root `notion-export/` contains the authoritative portfolio material for
Markus Wagner. Start content and portfolio decisions from
`notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md`
and its linked project records.

The export separates company projects, personal projects/articles, skills,
experience, contact information, and media assets. When implementing the
portfolio, preserve those categories and project metadata while adapting them
to the application's content schema. Keep source material in the export
unchanged; put the application-ready representation in `content/` via the
offline importer (`pnpm import:notion`) and German overrides under
`importer/overrides/de/`.

## Commands

Run all commands directly from the repository root:

```bash
pnpm install
pnpm dev
pnpm import:notion
pnpm lint
pnpm typecheck
pnpm test
pnpm generate
pnpm test:e2e
pnpm preview
```

CI (`.github/workflows/deploy.yml`) runs `pnpm lint`, `pnpm typecheck`,
`pnpm test`, and `pnpm generate`, then deploys to Vercel according to the
branch/tag trigger rules.

## Portfolio architecture

The UI is composed from Vue components under `app/components`, with
`app/pages/[...slug].vue` rendering localized content pages and
`app/pages/articles/[...slug].vue` rendering localized articles. Nuxt
auto-imports components, composables, and utilities, so follow existing Nuxt
auto-import patterns instead of adding manual imports unnecessarily.

Content is the primary data source, located in `content/en` and `content/de`.
Keep both structures in sync when adding or changing localized content.
i18n strings live in `i18n/locales`. Global portfolio configuration lives in
`app/app.config.ts`; module, routing, prerendering, i18n, and runtime behavior
lives in `nuxt.config.ts`. The contact form uses Resend via
`NUXT_PRIVATE_RESEND_API_KEY`; use `.env.example` and never commit secrets.

## Conventions

- Use two-space indentation and LF line endings.
- Prefer `<script setup lang="ts">` and Nuxt/Vue auto-imports. Keep
  component-specific styles scoped when that is the existing pattern.
- Use Nuxt UI and the existing Tailwind/theme configuration rather than
  introducing a parallel component or styling system.
- Keep content schema changes, localized content, and route behavior aligned;
  invalid content fields fail collection validation.
