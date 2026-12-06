# Copilot instructions

## Repository shape

This repository contains two independent directories. There is no root
`package.json` or shared workspace command; run package-manager commands from
the application you are changing.

- `markuswagner.cloud/` is the Markus Wagner portfolio: a Nuxt 4 app derived
  from the Canvas template (Nuxt UI, Nuxt Content, Nuxt i18n with `en`/`de`,
  Nuxt Image, Nuxt SEO, and a Resend contact form). It is deployed as a static
  `nuxt generate` build to Vercel with Root Directory `markuswagner.cloud`.
- `my-canvas/` is the untouched upstream reference copy of the Canvas
  template. Do not edit it.

Use the `packageManager` value in the app's `package.json` and its local
lockfile (pnpm).

## Product source of truth

The root `notion-export/` contains the authoritative portfolio material for
Markus Wagner. Start content and portfolio decisions from
`notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md`
and its linked project records.

The export separates company projects, personal projects/articles, skills,
experience, contact information, and media assets. When implementing the
portfolio, preserve those categories and project metadata while adapting them
to the application's content schema. Keep source material in the export
unchanged; put the application-ready representation in the relevant
`markuswagner.cloud/content/` files.

## Commands

Run these from `markuswagner.cloud/`:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm generate
pnpm preview
```

There is no test runner, test script, or test directory configured, so there
is no repository-supported single-test command. CI
(`markuswagner.cloud/.github/workflows/build.yml`) runs `generate`,
`typecheck`, and `lint`.

## `markuswagner.cloud` architecture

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

- Both apps use two-space indentation and LF line endings.
- Prefer `<script setup lang="ts">` and Nuxt/Vue auto-imports. Keep
  component-specific styles scoped when that is the existing pattern.
- Use Nuxt UI and the existing Tailwind/theme configuration rather than
  introducing a parallel component or styling system.
- Keep content schema changes, localized content, and route behavior aligned;
  invalid content fields fail collection validation.
