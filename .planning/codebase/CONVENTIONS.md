---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# Coding Conventions

**Analysis Date:** 2026-12-21

## Naming Patterns

**Files:**
- Use `PascalCase.vue` for Vue components under `app/components/` (e.g., `app/components/AssistantDrawer.vue`, `app/components/experience/TimelineItem.vue`, `app/components/mdc/ProseA.vue`).
- Group feature-specific components in lowercase subdirectories (`app/components/home/`, `app/components/about/`, `app/components/experience/`, `app/components/project/`, `app/components/layout/`, `app/components/settings/`, `app/components/content/`, `app/components/mdc/`). Nuxt auto-imports them using directory-prefixed PascalCase names (e.g., `<ExperienceTimelineItem />`, `<ProjectDetail />`).
- Use `kebab-case.vue` for static Nuxt pages (`app/pages/cv.vue`, `app/pages/datenschutz.vue`) and Nuxt dynamic bracket syntax for parameterized routes (`app/pages/[...slug].vue`, `app/pages/works/[slug].vue`, `app/pages/writing/[slug].vue`).
- Use `camelCase.ts` prefixed with `use` for composables (`app/composables/useImported.ts`, `app/composables/usePortfolioAssistant.ts`, `app/composables/usePortfolioTheme.ts`, `app/composables/useAssetPath.ts`, `app/composables/useClipboard.ts`).
- Use `camelCase.ts` for utilities under `app/utils/` (`app/utils/assistantMarkdown.ts`, `app/utils/themes.ts`). Note that legacy Canvas helpers retain `use*` prefixes (`app/utils/useNavigation.ts`, `app/utils/useString.ts`).
- Use `kebab-case.client.ts` for browser-only Nuxt plugins (`app/plugins/theme.client.ts`, `app/plugins/aos-refresh.client.ts`, `app/plugins/route-loading.client.ts`).
- Use concise lowercase single-word `.ts` filenames for `importer/` and `server/assistant/` modules (`importer/run.ts`, `importer/slug.ts`, `importer/write.ts`, `server/assistant/chat.ts`, `server/assistant/guardrails.ts`, `server/assistant/citations.ts`). Suffix generated build artifacts with `.generated.ts` (`server/assistant/corpus.generated.ts`).
- Use `kebab-case.ts` for shared Zod schemas (`schemas/content-frontmatter.ts`, `schemas/assistant.ts`) and `kebab-case.mjs` / `kebab-case.sh` for scripts (`scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`, `scripts/check-idempotent.sh`).

**Functions:**
- Use `camelCase` verb-noun names for exported and internal functions (`queryImportedProjectsWithSource`, `parseAssistantMarkdown`, `enforceRateLimit`, `trimAndValidateMessages`, `createCitationFilter`, `runImport`, `writeCorpusManifest`).
- Prefix boolean predicates with `is` or `has` (`isThemeId`, `isAllowedCitationPath`, `isInside`, `hasControlChars`).
- Prefix Vue component event handlers with `handle` or `on` (`handleSubmit`, `handlePrimaryAction`, `handleRetry`, `handleError` in `app/components/AssistantDrawer.vue` and `app/error.vue`; `onSubmit` in `app/components/content/Contact.vue`).
- Use `function` declarations for top-level named functions and component handlers; reserve arrow functions for callbacks, array transforms, and inline computed/watch expressions.

**Variables:**
- Use `SCREAMING_SNAKE_CASE` for module-level constants, allowlists, regex patterns, and static configuration tables (`LOCALES`, `CONTENT_TYPES`, `DEFAULT_THEME_ID`, `THEME_STORAGE_KEY`, `PORTFOLIO_THEMES`, `FORBIDDEN_TAGS`, `ALLOWED_TAGS`, `WINDOW_MAX`, `BURST_MAX`, `GENERATED_MARKER`, `PLACEHOLDER_TITLES`).
- Use `camelCase` for local variables, reactive refs, and computed properties (`isOpen`, `isBusy`, `parsedBody`, `activeTheme`, `assistantEnabled`).
- Use `as const` assertions on constant tuples and configuration arrays to preserve literal union types (`export const LOCALES = ['en', 'de'] as const` in `schemas/content-frontmatter.ts`).

**Types:**
- Use `PascalCase` for interfaces, type aliases, and inferred Zod types (`Frontmatter`, `AssistantRequest`, `Citation`, `GroundedAnswer`, `PortfolioTheme`, `ThemeId`, `ImportedPage`, `RunOptions`, `RunResult`, `PageOut`, `CitationFilter`).
- Derive TypeScript types directly from Zod schemas via `z.infer<typeof schema>` or `z.output<typeof schema>` instead of duplicating type definitions (`schemas/assistant.ts`, `schemas/content-frontmatter.ts`, `app/components/content/Contact.vue`).
- Use `interface` for object contracts and option shapes (`RunOptions`, `AssistantRuntimeConfig`, `PortfolioTheme`, `CitationFilter`) and `type` for unions, intersections, and indexed/inferred types (`ThemeId`, `ProjectKind`, `ImportedPage`, `DroppedKind`).

## Code Style

**Formatting:**
- Enforce 2-space indentation, LF line endings, UTF-8 encoding, trimmed trailing whitespace (except `.md`), and a final trailing newline via `.editorconfig`.
- Use ESLint Stylistic (`features: { stylistic: true }` in `eslint.config.mjs`) rather than Prettier (no `.prettierrc` exists):
  - Single quotes (`'...'`)
  - No semicolons
  - Trailing commas in multiline structures
  - Stroustrup brace style (`else` / `catch` / `finally` on a new line after `}`)
  - Format automatically via `pnpm lint:fix`.

**Linting:**
- Configured via `@nuxt/eslint-config/flat` (`createConfigForNuxt`) in `eslint.config.mjs` (ESLint 9 flat config).
- Only one rule override is active: `'vue/multi-word-component-names': 'off'` on `nuxt/vue/rules` (allowing `Divider.vue`, `Logo.vue`, `About.vue`, `Home.vue`, `Contact.vue`, `Timeline.vue`, `Detail.vue`).
- Ignored paths in `eslint.config.mjs`: `my-canvas/**`, `notion-export/**`, `.planning/**`, `.gsd/**`, `.vercel/**`, `.turbo/**`, `.venv/**`, `coverage/**`, `test-results/**`.
- Run `pnpm lint` and `pnpm typecheck` (`tsc --noEmit` across the project references in `tsconfig.json`) before merging; both are enforced in `.github/workflows/deploy.yml`.

**Vue & Nuxt UI Patterns:**
- Always use `<script setup lang="ts">` in `.vue` files.
- Prefer type-based `defineProps<{ ... }>()` with `withDefaults(...)` for default values (e.g., `app/components/experience/Timeline.vue`, `app/components/AssistantMessage.vue`). Avoid runtime object `defineProps({...})` outside legacy error pages (`app/error.vue`).
- Rely on Nuxt auto-imports for Vue reactivity (`ref`, `computed`, `watch`), Nuxt composables (`useRoute`, `useRouter`, `useState`, `useAsyncData`, `useAppConfig`, `useRuntimeConfig`, `useColorMode`, `useI18n`, `useLocalePath`, `createError`), Nuxt Content (`queryCollection`), project composables (`app/composables/*`), and project utilities (`app/utils/*`). Add explicit imports when using non-auto-imported libraries (`zod`, `@ai-sdk/vue`, `@nuxtjs/mdc`, `@vueuse/core`) or type-only imports.
- Use Nuxt UI v4 components (`UApp`, `UButton`, `UCard`, `UBadge`, `UAlert`, `UForm`, `UFormField`, `UInput`, `UTextarea`, `USlideover`, `UTooltip`, `UIcon`, `UError`) and semantic Tailwind/Nuxt UI tokens (`bg-default`, `bg-elevated`, `text-default`, `text-muted`, `text-toned`, `text-highlighted`, `text-primary`, `ring-default`, `border-default`) configured in `app/app.config.ts` and `app/assets/style/main.css`.
- Keep component-specific CSS inside `<style scoped>` when Tailwind utilities alone are insufficient (e.g., `app/components/AssistantDrawer.vue`).

## Import Organization

**Order:**
1. Node built-ins using explicit `node:` protocol (`import fs from 'node:fs'`, `import path from 'node:path'`, `import { fileURLToPath } from 'node:url'`).
2. External package imports, using `import type` for type-only imports (`import type { H3Event } from 'h3'`, `import { z } from 'zod'`, `import matter from 'gray-matter'`).
3. Nuxt virtual/aliased imports (`#components`, `#ui/types`, `~~/schemas/*`, `~/utils/*`).
4. Relative module imports (`./provider`, `./guardrails`, `../schemas/content-frontmatter`).

**Path Aliases:**
- `~/` — resolves to `app/` inside Nuxt app code (`import { parseAssistantMarkdown } from '~/utils/assistantMarkdown'`, `import type { ThemeId } from '~/utils/themes'`).
- `~~/` — resolves to repository root inside Nuxt app/config code (`import type { Frontmatter } from '~~/schemas/content-frontmatter'`, handler path `'~~/server/assistant/chat.ts'` in `nuxt.config.ts`).
- `#components` / `#ui/types` — Nuxt virtual aliases for explicitly referenced auto-registered components and Nuxt UI types (`app/components/AssistantMessage.vue`, `app/components/content/Contact.vue`).
- Use relative paths (`../schemas/...`, `../../schemas/...`) inside standalone Node/Nitro code (`importer/`, `server/`, `evals/`, `tests/`) so modules execute under `tsx`, `vitest`, and `promptfoo` without Nuxt alias resolution. Keep `schemas/content-frontmatter.ts` dependency-free except for `zod` so it loads cleanly under `tsx`, Vitest, and Nuxt's `jiti`.

## Error Handling

**Patterns:**
- **Nitro API routes (`server/`):** Throw `createError({ statusCode, statusMessage, headers? })` from `h3` for validation (`400`), rate limiting (`429` with `Retry-After` header), and misconfiguration (`500`/`503`). Validate request payloads with Zod `.safeParse()` or `.parse()` (`server/assistant/chat.ts`, `server/assistant/guardrails.ts`, `server/assistant/provider.ts`).
  ```ts
  // server/assistant/chat.ts
  const body = await readBody(event)
  const parsed = assistantRequestSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid assistant request' })
  }
  ```
- **Nuxt pages (`app/pages/`):** Throw `createError({ statusCode: 404, statusMessage: 'Page not found' })` when a localized dynamic route slug or kind lookup resolves to `null` (`app/pages/works/[slug].vue`, `app/pages/writing/[slug].vue`). `app/error.vue` renders localized recovery links.
- **Client UI (`app/components/`, `app/composables/`, `app/plugins/`):** Catch non-fatal browser errors silently with a short explanatory comment when degrading gracefully (e.g., `localStorage` access in `app/composables/usePortfolioTheme.ts` and `app/plugins/theme.client.ts`, markdown parse fallback in `app/components/AssistantMessage.vue`). Surface user-facing failures via Nuxt UI `useToast()` (`app/components/content/Contact.vue`) or inline `<UAlert color="error">` with retry/contact actions (`app/components/AssistantDrawer.vue`).
- **Offline Importer (`importer/`):** Fail fast by throwing descriptive `Error` instances (including `{ cause: e }` when wrapping lower-level failures) on unresolved assets, path traversal attempts, duplicate CSV names/IDs, broken internal links, or orphaned DE overrides (`importer/run.ts`, `importer/slug.ts`, `importer/overrides.ts`). Validate every written page's frontmatter with `frontmatterSchema.parse()` (`importer/write.ts`).
- **Security & Sanitization:** Enforce strict allowlists rather than denylists where untrusted input enters URLs, collections, or rendered HTML (`resolveLocale` and `collectionName` in `app/composables/useImported.ts`, `normalizeAssistantRoute` and `sanitizeAssistantAst` in `app/utils/assistantMarkdown.ts`, `filterCitations` in `server/assistant/citations.ts`, `classified` link scheme check in `app/components/mdc/ProseA.vue`).

## Logging

**Framework:** Built-in `console` only (no external logging library).

**Patterns:**
- Do not call `console.log` in runtime Vue components or Nitro request handlers (`app/` and `server/` contain zero `console.*` statements).
- Prefix build/importer diagnostic messages with the module path in brackets (`importer/corpus.ts`):
  ```ts
  console.error(`[importer/corpus] ERROR: corpus size ${corpusKB} KB exceeds ${WARN_BUDGET_KB} KB budget — architectural revisit required`)
  console.warn(`[importer/corpus] WARNING: corpus size ${corpusKB} KB exceeds ${GREEN_BUDGET_KB} KB green budget — review corpus verbosity`)
  console.log(`[importer/corpus] corpus size ${corpusKB} KB (within ${GREEN_BUDGET_KB} KB green budget)`)
  ```
- CLI and build scripts (`importer/cli.ts`, `scripts/generate-cv-pdf.mjs`, `scripts/serve-static.mjs`) print concise summary lines to stdout and actionable errors to stderr.

## Comments

**When to Comment:**
- Start non-trivial modules with a 1–4 line header comment explaining module responsibility, runtime constraints, and architectural boundaries (e.g., `schemas/content-frontmatter.ts`, `server/assistant/citations.ts`, `server/assistant/guardrails.ts`, `server/assistant/provider.ts`, `importer/run.ts`).
- Document non-obvious invariants, workarounds, and security/requirement trace IDs (`D-03`, `D-08`, `T-02-04`, `T-04-04`, `ANIM-01`, `SECT-04`) inline where the constraint is enforced (e.g., `app/composables/useImported.ts`, `importer/slug.ts`, `importer/run.ts`).
- Mark generated files with an explicit machine-checked header banner (`GENERATED_MARKER` in `importer/write.ts`, banner in `server/assistant/corpus.generated.ts`) so edits are routed back to source files or overrides.

**JSDoc/TSDoc:**
- Use concise `/** ... */` JSDoc comments on exported helper functions and public interface methods whose contract, edge cases, or security guarantees matter (`app/utils/assistantMarkdown.ts`, `app/utils/useString.ts`, `server/assistant/citations.ts`, `importer/slug.ts`, `importer/write.ts`).
- Omit redundant `@param` / `@returns` tags when TypeScript signatures already express the types clearly.

## Function Design

**Size:**
- Keep utility, composable, and server helper functions small and single-purpose (typically 5–45 lines), decomposing parsing, validation, sanitization, and transformation into private helpers (`hasControlChars`, `sanitizeProps`, `sanitizeNodes` in `app/utils/assistantMarkdown.ts`; `getClientIp`, `saltedHash` in `server/assistant/guardrails.ts`).
- Orchestrator functions (`runImport` in `importer/run.ts`, `defineEventHandler` in `server/assistant/chat.ts`) sequence clearly numbered or commented pipeline stages delegating work to focused sibling modules.

**Parameters:**
- Pass 1–3 positional arguments for simple pure helpers (`prefixBaseUrl(path, baseURL = '/')`, `filterCitations(text, allowed, onBlocked?)`).
- Pass a typed options object (`RunOptions`, `GenerateGroundedAnswerOptions`, `options: { persist?: boolean } = {}`, `options: { highlight?: boolean } = {}`) when a function accepts optional flags or 3+ configuration values.

**Return Values:**
- Return `null` (not `undefined` or thrown errors) from lookup and URL-normalization helpers when no valid match exists (`normalizeAssistantRoute`, `queryImportedProject`, `queryImportedProjectWithSource`).
- Return structured result objects (`{ rows, hasFallback }`, `{ value, sourceLocale }`, `RunResult`) when callers need metadata alongside the primary data.
- Return plain objects exposing reactive state and action methods from Vue composables (`usePortfolioTheme`, `usePortfolioAssistant`).

## Module Design

**Exports:**
- Use named exports for all utilities, composables, schemas, importer modules, and server helpers (`export function ...`, `export const ...`, `export interface ...`, `export type ...`).
- Use `export default` only where required by framework conventions:
  - Nitro event handlers (`export default defineEventHandler(...)` in `server/assistant/chat.ts`, `server/emails/send.ts`)
  - Nuxt plugins (`export default defineNuxtPlugin(...)` in `app/plugins/*.client.ts`)
  - Nuxt/i18n config files (`nuxt.config.ts`, `app/app.config.ts`, `i18n/i18n.config.ts`, `i18n/locales/messages.ts`)
  - Promptfoo custom provider class (`evals/generate-grounded-answer.ts`).
- Isolate third-party provider SDKs behind a single factory module (`server/assistant/provider.ts`) so provider imports never leak into handlers or UI components.

**Barrel Files:**
- Do not create `index.ts` barrel re-export files. Import directly from each module path (no `export *` or barrel files exist anywhere in `app/`, `server/`, `importer/`, or `schemas/`).

---

*Convention analysis: 2026-12-21*
