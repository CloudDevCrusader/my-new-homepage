# Copilot instructions

## Repository shape

This repository contains two independent Nuxt applications. There is no root
`package.json` or shared workspace command; run package-manager commands from
the application you are changing.

- `my-canvas/` is the main Canvas portfolio. It uses Nuxt 4, Nuxt UI,
  Nuxt Content, Nuxt i18n, Nuxt Studio, Nuxt Image, and Quasar.
- `markuswagner.cloud/` is a separate Nuxt UI starter/template application.
  Keep its changes isolated from the Canvas application.

Both applications use pnpm, but their pinned pnpm versions differ. Use the
`packageManager` value in the app's `package.json` and its local lockfile.

## Product source of truth

The root `notion-export/` contains the authoritative portfolio material for
Markus Wagner. Start content and portfolio decisions from
`notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md`
and its linked project records, rather than treating the upstream Nuxt starter
README text as product requirements.

The export separates company projects, personal projects/articles, skills,
experience, contact information, and media assets. When implementing the
portfolio, preserve those categories and project metadata while adapting them
to the application's content schema. Keep source material in the export
unchanged; put the application-ready representation in the relevant
`my-canvas/content/` files.

## Commands

Run these from `my-canvas/`:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm lint:fix
pnpm typecheck
pnpm build
pnpm generate
pnpm preview
pnpm start
```

Run these from `markuswagner.cloud/`:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm preview
```

There is currently no test runner, test script, or test directory configured
in either application, so there is no repository-supported single-test command.
The CI checks are application-local: `markuswagner.cloud` runs lint and
typecheck on pushes, while `my-canvas` builds on pull requests.

## `my-canvas` architecture

The UI is composed from Vue components under `app/components`, with
`app/pages/[...slug].vue` rendering localized content pages and
`app/pages/articles/[...slug].vue` rendering localized articles. Nuxt
auto-imports components, composables, and utilities, so follow existing Nuxt
auto-import patterns instead of adding manual imports unnecessarily.

Content is the primary data source. `content.config.ts` defines separate
English and French page, article, project, and FAQ collections with Zod
schemas. Keep the corresponding `content/en/` and `content/fr/` structures in
sync when adding or changing localized content. Markdown files provide pages
and articles; JSON files provide projects, FAQs, and the shared stack data.

Global portfolio configuration lives in `app/app.config.ts`; module, routing,
prerendering, i18n, runtime, and Nitro behavior lives in `nuxt.config.ts`.
Server-only behavior belongs under `server/`, including the conditional
Resend email endpoint and sitemap route. The email endpoint is registered
only when `NUXT_PRIVATE_RESEND_API_KEY` is present. Use `.env.example` for
the supported Resend and Nuxt Studio variables and do not commit secrets.

The app is configured for English/French locale-prefixed routes and dark mode
by default. Preserve locale-aware navigation and query the matching Nuxt
Content collection when changing routing or page rendering.

## `markuswagner.cloud` architecture

This app is the Nuxt UI starter surface: `app/app.vue` owns the global
`UApp`, header, footer, SEO metadata, and color-mode controls;
`app/pages/index.vue` owns the landing page; and
`app/components/` contains the logo and template selector. Its visual theme
is configured in `app/app.config.ts`, while module and ESLint behavior is in
`nuxt.config.ts` and `eslint.config.mjs`.

It is currently a starter scaffold, not the portfolio source of truth. If it
is used for the Markus portfolio, derive the content and information
architecture from `notion-export/` first and then decide which content should
live in this app versus `my-canvas/`.

## Conventions and repository rules

- Follow the local app's existing formatting. Both apps use two-space
  indentation and LF line endings; `my-canvas` commonly uses trailing commas,
  while `markuswagner.cloud` generally omits them.
- Prefer `<script setup lang="ts">` and Nuxt/Vue auto-imports in Canvas
  components. Keep component-specific styles scoped when that is the existing
  pattern.
- Use Nuxt UI and the existing Tailwind/theme configuration rather than
  introducing a parallel component or styling system.
- Keep content schema changes, localized content, and route behavior aligned;
  invalid content fields fail collection validation.
- `my-canvas` pull request titles are validated as Conventional Commit titles;
  use the accepted types documented in
  `my-canvas/.github/workflows/semantic-pull-request.yml`.
- For Canvas deployment-related changes, preserve the existing NuxtHub/Vercel
  and Docker workflows and use the checked-in lockfile.
