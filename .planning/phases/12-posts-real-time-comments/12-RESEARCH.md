# Phase 12: Posts & Real-Time Comments - Research

**Researched:** 2026-12-28
**Domain:** Nuxt Content v3 bilingual posts (`content/{en,de}/posts/`) + Upstash Redis (`@upstash/redis` HTTP/REST) + Nitro SSE real-time comments with static GitHub Pages graceful degradation + Zod v4 / anti-spam hardening
**Confidence:** HIGH (codebase integration, installed `h3`/`zod`/Nuxt Content versions, `tests/importer/*` constraints, Vercel Fluid Compute SSE limits) / MEDIUM (Upstash npm version pending sandbox-unblocked registry check)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Use Nuxt Content (`content/{en,de}/posts/`) as the Posts source with the shared schema conventions, list and detail routes, tags, SEO/`hreflang`, and EN/DE fallback parity (reusing existing `noindex, follow` fallback semantics). — **Reversibility: reversible**
- **D-02:** Use **Upstash Redis (`@upstash/redis` HTTP/REST) + Nitro SSE** as the Vercel Serverless-compatible persistent store and realtime update channel — lightweight HTTP/REST client, zero DB migrations, native Vercel Marketplace integration, shared rate-limiting + SSE live updates, degrading gracefully when Upstash env vars are unset or on static GitHub Pages builds (never assuming persistent raw WebSocket sockets on Vercel Serverless Functions). — **Reversibility: one-way**
- **D-03:** Degrade gracefully on static GitHub Pages builds (where Nitro server endpoints are absent), showing clear EN/DE unavailable/read-only state with zero broken requests or console errors. — **Reversibility: reversible**
- **D-04:** Enforce Zod input validation, plain-text/XSS-safe rendering (no raw `v-html`), server-side rate limiting, honeypot/anti-spam controls, and EN/DE UI feedback on all comment endpoints and forms. — **Reversibility: reversible**
- **D-05:** **Auto-publish moderation** — comments go live immediately for real-time UX after passing Zod validation, server-side rate limiting, honeypot, and profanity/link guardrails. — **Reversibility: reversible**
- **D-06:** **Anonymous with required display name** — no login friction, plain-text only, IP-hashed rate limiting (GDPR-safe; no raw IPs persisted). — **Reversibility: reversible**

### the agent's Discretion
- Exact Upstash Redis key schema, TTL/retention policy, and SSE polling/heartbeat interval compatible with Vercel Serverless fluid compute limits
- Exact profanity/link guardrail rules and rate-limit thresholds
- Visual layout/component composition of Posts list, Post detail, and Comments section matching existing portfolio design tokens

### Deferred Ideas (OUT OF SCOPE)
None.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **POST-01** | Bilingual Posts section backed by Nuxt Content (`content/{en,de}/posts/`) with list and detail routes, tags, SEO/`hreflang`, and EN/DE fallback parity | Separate `posts_en` / `posts_de` collections in `content.config.ts` reusing `collectionSchema` (`schemas/content-frontmatter.ts`) without mutating `CONTENT_TYPES`; `importedExcludes(locale)` adds `${locale}/posts/**`; `app/composables/usePosts.ts` mirrors `useImported.ts` EN fallback; `app/pages/posts/{index,[slug]}.vue` mirror `writing/`; `FolioMeta.vue` sets `noindex, follow` on fallback DE posts; `useLocaleHead({ seo: true })` emits `hreflang`; `nitro.prerender.routes` adds `/en/posts` and `/de/posts`; `useContentSearchIndex.ts` indexes posts. |
| **COMM-01** | Real-time Comments section per post using a Vercel Serverless-compatible persistent store + realtime update channel (SSE or managed realtime), degrading gracefully on static GitHub Pages builds | `@upstash/redis` HTTP/REST client (`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` with automatic `KV_REST_API_URL`/`KV_REST_API_TOKEN` fallback) + Nitro handlers under `server/comments/` registered conditionally via `hooks['nitro:config']` (matching `resend` & `assistantEnabled` in `nuxt.config.ts`); bounded 25s SSE stream via `createEventStream(event)` compatible with both Nitro `h3@1.15.11` and Vitest `h3@2.1.1`; monotonic sequence scores (`INCR` + `ZADD`) for lossless `Last-Event-ID` reconnect; client disables all network/SSE calls when `runtimeConfig.public.commentsEnabled === false`. |
| **COMM-02** | Comment submission enforces Zod validation, plain-text/XSS-safe rendering, rate limiting, anti-spam controls, and EN/DE UI feedback | Shared Zod v4 schema (`schemas/comment.ts`) validating `postSlug` (regex allowlist + server existence check against real post slugs), `displayName`, `body`, `honeypot`, and `startedAt` min-fill-time; Redis-backed sliding/fixed-window rate limiting using daily-salted HMAC-SHA256 IP hashes; `Origin` header check on `POST`; profanity & link guardrails (max 2 links, reject `javascript:`/`data:`); Vue mustache-only rendering (`{{ comment.body }}` + `whitespace-pre-wrap break-words`, never `v-html`); localized EN/DE `i18n/locales/{en,de}/posts.json` UI & error feedback. |
</phase_requirements>

## Project Constraints (from `.github/copilot-instructions.md` & repo hooks)

Extracted from `.github/copilot-instructions.md` (configured as `claude_md_path` in `.planning/config.json:71`), `.githooks/pre-commit`, and `.planning/ROADMAP.md`:

- **Package manager & indentation:** Use `pnpm` (`packageManager` in `package.json:19`); 2-space indentation and LF line endings. `[VERIFIED: .github/copilot-instructions.md:19,73]`
- **Component & styling conventions:** Prefer `<script setup lang="ts">`, Nuxt auto-imports, Nuxt UI v4 (`@nuxt/ui`), and existing Tailwind/theme tokens (`app/assets/style/main.css`) — never introduce a parallel component/styling system. `[VERIFIED: .github/copilot-instructions.md:74-78]`
- **Do NOT touch source-of-truth directories:** Keep `notion-export/` and `my-canvas/` untouched. `[VERIFIED: .github/copilot-instructions.md:14-17]`
- **Pre-commit hook gate:** `.githooks/pre-commit:9-11` runs `pnpm lint`, `pnpm typecheck:all`, and `pnpm infra:test`. `[VERIFIED: .githooks/pre-commit:9-11]`
- **CI checks:** `.github/workflows/deploy.yml:115-124` runs `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm generate`. `.github/workflows/pages.yml:40-49` runs `pnpm install --frozen-lockfile && pnpm rebuild better-sqlite3` then `NITRO_PRESET=github_pages pnpm generate`. `[VERIFIED: .github/workflows/deploy.yml:115-124]` `[VERIFIED: .github/workflows/pages.yml:40-49]`
- **Phase 11 cross-cutting skeleton constraints (inherited for new loading states):** Every skeleton must use `as="span" role="presentation" aria-hidden="true"` with `bg-accented animate-pulse motion-reduce:animate-none print:hidden` inside a container with `aria-busy="true"` and polite `sr-only` `t('global.section_loading')` text; fluid widths (`w-full`, fractional `w-3/4`, `max-w-xl`) with zero horizontal overflow at 375px mobile. `[VERIFIED: .planning/ROADMAP.md:251-253]`
- **Note on stale doc text:** `.github/copilot-instructions.md:61` still mentions `app/pages/articles/[...slug].vue`, whereas actual routes are `app/pages/writing/[slug].vue` and `app/pages/works/[slug].vue`.

## Summary

Phase 12 adds a bilingual Posts section (`content/{en,de}/posts/`) and real-time Comments powered by `@upstash/redis` (HTTP/REST) and Nitro Server-Sent Events (SSE), with zero runtime failures or console errors on static GitHub Pages builds. The existing repository already establishes every major pattern this phase needs: per-locale Nuxt Content v3 collections in `content.config.ts`, EN-with-DE-fallback querying (`app/composables/useImported.ts`), `noindex, follow` fallback SEO (`app/components/FolioMeta.vue`), `hreflang` emission (`app/layouts/default.vue`), conditional Nitro handler registration in `nuxt.config.ts` `hooks['nitro:config']`, Zod v4 shared schemas (`schemas/`), and HMAC-SHA256 IP hashing (`server/utils/rateLimit.ts`).

The three highest-impact traps uncovered during research are: (1) **dual `h3` versions** — Nitro (`2.14.0`) bundles `h3@1.15.11` at runtime while root `package.json` / `tsc` / Vitest resolve `h3@2.1.1`; calling v2-only APIs like `eventStream.pushComment()` or `return eventStream` will pass `typecheck` and Vitest but crash on Vercel/Nitro, so handlers MUST use `createEventStream(event)`, `eventStream.push({ event: 'ping', data: '' })`, and `return eventStream.send()`; (2) **importer test coupling** — `tests/importer/schema.test.ts`, `tests/importer/phase4-sections.test.ts`, and `tests/importer/collections.test.ts` pin `CONTENT_TYPES` verbatim and require `exclude: [...importedExcludes('en')]` verbatim in `content.config.ts`, so `posts_en`/`posts_de` MUST be defined alongside `importedCollections` without adding `'posts'` to `CONTENT_TYPES`; and (3) **static GitHub Pages safety** — comment endpoints must live under `server/comments/` (NOT `server/api/`) and register only when `!isGithubPages` and Upstash credentials exist, and the client must skip ALL `fetch`/`EventSource` calls when `runtimeConfig.public.commentsEnabled === false`.

**Primary recommendation:** Define `posts_en`/`posts_de` beside `importedCollections` in `content.config.ts` (adding `${locale}/posts/**` inside `importedExcludes()`), register `server/comments/*` conditionally via `hooks['nitro:config']`, back comments and rate limits with `@upstash/redis` using monotonic `INCR` sequence scores in capped sorted sets (`comments:v1:<slug>`), and stream updates via bounded 25s `createEventStream` polling with `Last-Event-ID` reconnect and `visibilitychange` pausing.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Bilingual post content & frontmatter validation | Build / Static (`@nuxt/content` v3 + `schemas/content-frontmatter.ts`) | — | Markdown files in `content/{en,de}/posts/` are compiled and validated at build time into SQLite collections (`posts_en`, `posts_de`). |
| Post listing, tag filtering, detail rendering, EN→DE fallback, `hreflang`, `noindex` | Frontend Server (SSR/Prerender) + Client | — | `app/pages/posts/{index,[slug]}.vue` prerender via `nitro.prerender.routes` and emit SEO meta via `FolioMeta.vue` + `useLocaleHead({ seo: true })`. |
| Search & command palette indexing for posts | Client / SSR (`useContentSearchIndex.ts`) | — | Queries `posts_en`/`posts_de` with existing fallback pattern so posts appear in `ContentSearch`. |
| Comment persistence, sequence ordering, rate limiting | API / Backend (Nitro `server/comments/*` + Upstash Redis HTTP/REST) | Database / Storage (Upstash Redis) | Only the server holds Upstash credentials, HMAC IP-hash secret, and authoritative post-slug allowlist. |
| Real-time comment delivery (SSE) | API / Backend (`GET /api/comments/stream`) | Browser / Client (`EventSource` + `visibilitychange`) | Server streams new comments via bounded 25s SSE polling; browser reconnects automatically with `Last-Event-ID` and pauses when tab is hidden. |
| Comment validation, profanity/link guardrails, CSRF `Origin` check, honeypot | API / Backend (authoritative) | Browser / Client (UX pre-validation) | Client uses the same Zod v4 schema (`schemas/comment.ts`) for instant EN/DE feedback; server strictly re-validates every constraint. |
| XSS-safe plain-text comment rendering | Browser / Client (Vue mustache interpolation) | API / Backend (input normalization) | Rendering strictly via `{{ comment.displayName }}` and `{{ comment.body }}` (`whitespace-pre-wrap break-words`) prevents HTML injection; never use `v-html`. |
| Static GitHub Pages degradation | Build Config (`nuxt.config.ts`) + Browser / Client | — | Handlers excluded under `NITRO_PRESET=github_pages`; `commentsEnabled: false` suppresses all client network calls and displays EN/DE read-only alert. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@upstash/redis` | `^1.41.1` `[CITED: npmjs.com/package/@upstash/redis]` (sandbox npm registry lookup returned 403 — verify on install) | Stateless HTTP/REST Redis client for comments storage, monotonic sequence IDs, and shared rate limits | Locked by `D-02`; zero TCP/connection pooling issues on Vercel Serverless Fluid Compute; `Redis.fromEnv()` natively reads both `UPSTASH_REDIS_REST_*` and Vercel Marketplace `KV_REST_API_*`. `[CITED: upstash.com/docs/redis/howto/vercelintegration]` |
| `@nuxt/content` | `3.17.0` (installed) `[VERIFIED: package.json:27]` | Compiles `content/{en,de}/posts/*.md` into queryable `posts_en`/`posts_de` SQLite collections | Already configured in `content.config.ts` and `nuxt.config.ts`. |
| `zod` | `4.6.7` (installed) `[VERIFIED: package.json:53]` | Shared Zod v4 schemas for post frontmatter and comment submission validation | Already used across `schemas/content-frontmatter.ts`, `schemas/contact.ts`, `schemas/assistant.ts`. |
| `h3` | `1.15.11` (Nitro runtime) / `2.1.1` (root/Vitest) `[VERIFIED: node_modules inspection]` | Event handlers, `createEventStream`, `getQuery`, `getHeader`, `readBody`, `setResponseHeader`, `createError` | Already installed; **see Pitfall 1** for dual-version compatibility rules. |
| `@nuxt/ui` | `4.13.3` (installed) `[VERIFIED: package.json:30]` | `UCard`, `UForm`, `UFormField`, `UInput`, `UTextarea`, `UButton`, `UAlert`, `UBadge`, `USkeleton`, `UEmpty`, `UBreadcrumb` | Required by repo guidelines (`copilot-instructions.md:76`). |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:crypto` | Built-in (Node 24/26) | `createHmac('sha256', ...)`, `randomUUID()`, `timingSafeEqual()` | GDPR-safe IP hashing (`D-06`), unique comment IDs, safe secret handling. |
| `vitest` | `5.1.2` (installed) `[VERIFIED: package.json:66]` | Unit tests for schemas, moderation, slug validation, Redis store, rate limiter, and SSE handler | All server/pure-logic verification (`pnpm test`). |
| `@playwright/test` | `1.66.0` (installed) `[VERIFIED: package.json:57]` | E2E tests across `desktop`, `mobile` (375px), `reduced-motion`, and `no-js` profiles | Posts routes, SEO/`hreflang`/`noindex`, static degradation, zero console errors (`pnpm test:e2e`). |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@upstash/redis` + Nitro SSE | Raw WebSockets | Explicitly disallowed by `D-02` — Vercel Serverless Functions do not support persistent raw WebSockets. |
| `@upstash/redis` + Nitro SSE | Third-party SaaS (Giscus, Disqus, Utterances) | Adds third-party cookies/GitHub login friction, violates `D-02` (Upstash+SSE) and `D-06` (anonymous with required display name). |
| Dedicated `comments:v1:<slug>` ZSET with `INCR` score | Timestamp score or Redis List (`LPUSH`) | Timestamp scores collide if two comments arrive in the same ms and drift across instances; Lists lack efficient `since`/`after` cursor reads. `INCR` sequence score is exact and monotonic. |
| Separate `posts_en`/`posts_de` collections | Adding `'posts'` to `CONTENT_TYPES` | Breaks `tests/importer/schema.test.ts:81`, `tests/importer/phase4-sections.test.ts:84-98`, and causes `importer/run.ts:145-146` to wipe `content/{en,de}/posts/` on `pnpm import:notion`! |

**Installation:**
```bash
pnpm add @upstash/redis
```

**Version verification note:** Running `npm view @upstash/redis ...` inside this sandbox returned `E403 Forbidden` (sandbox proxy blocks external registry access). Web search reported latest `@upstash/redis` as `1.41.1` `[CITED: npmjs.com/package/@upstash/redis]`. Before locking the version in `pnpm-lock.yaml`, the executor should run `npm view @upstash/redis version scripts.postinstall` outside the sandbox (or let `pnpm add @upstash/redis` resolve and inspect `scripts.postinstall`).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@upstash/redis` | npm | Established (official Upstash SDK) `[ASSUMED]` | Unavailable in sandbox | Official Upstash SDK (`github.com/upstash/redis-js`) `[ASSUMED]` | Unverified in sandbox (`npm view` returned 403) | Confirm via `gsd_run query package-legitimacy check --ecosystem npm @upstash/redis` & `npm view @upstash/redis scripts.postinstall` on install outside sandbox |

**Packages removed due to `[SLOP]` verdict:** none.
**Packages flagged as suspicious `[SUS]`:** none observed — registry check could not execute inside sandbox proxy (`403 Forbidden`), so planner should add a pre-install check verifying `version` and `scripts.postinstall` are clean (note: `@upstash/redis` is explicitly locked by user decision `D-02`).

## Architecture Patterns

### System Architecture Diagram

```
[Markdown Files]
  content/en/posts/*.md
  content/de/posts/*.md
        │
        ▼ (build time: @nuxt/content v3 + collectionSchema)
  posts_en / posts_de collections
        │
        ├──► /en/posts, /de/posts, /en/posts/[slug], /de/posts/[slug]
        │      (usePosts.ts EN fallback + FolioMeta noindex + hreflang)
        ├──► useContentSearchIndex.ts (ContentSearch & CommandPalette)
        └──► Post slug allowlist (server/comments/posts.ts, generated or static list)

[Browser: PostComments.vue]
        │
        ├── commentsEnabled === false (GitHub Pages / env unset)
        │     └──► Render EN/DE read-only UAlert (ZERO fetch / EventSource calls)
        │
        └── commentsEnabled === true (Vercel Serverless + Upstash Redis)
              ├── GET  /api/comments?post=<slug>
              │      └──► validate slug ──► Redis ZRANGE comments:v1:<slug> (latest 200)
              ├── POST /api/comments
              │      └──► Origin check
              │      ──► IP-hash HMAC rate limit (Redis INCR + EXPIRE)
              │      ──► Zod v4 validation (displayName, body, postSlug, honeypot, startedAt)
              │      ──► Post slug allowlist check
              │      ──► Profanity & link guardrails (D-05)
              │      ──► Redis INCR seq + ZADD + ZREMRANGEBYRANK (cap 200)
              │      └──► 201 Created { comment } (immediate auto-publish)
              └── GET  /api/comments/stream?post=<slug>&after=<seq>
                     └──► validate slug + SSE rate limit
                     ──► createEventStream(event) (25s bounded lifetime)
                     ──► poll Redis ZRANGE by score (every 3s) + ping event (every 12s)
                     ──► close cleanly → browser EventSource reconnects with Last-Event-ID
```

### Recommended File Structure

```text
schemas/
└── comment.ts                          # Shared Zod v4 schema (client + server): postSlug, displayName, body, honeypot, startedAt

content/
├── en/posts/
│   └── welcome-to-my-blog.md           # Seed EN post (id, title, description, date, tags)
└── de/posts/
    └── (optional DE override or post)  # At least 1 EN-only post so DE fallback/noindex is exercised & tested

server/
└── comments/                           # NOT under server/api/ — conditionally registered via hooks['nitro:config']
    ├── posts.ts                        # Static/allowlisted post slug validator (rejects arbitrary Redis keys)
    ├── store.ts                        # Upstash Redis client (lazy init), ZSET CRUD, monotonic seq, atomic rate limits
    ├── moderation.ts                   # Pure profanity & link guardrails (max 2 links, block javascript:/data:) + Origin check
    ├── list.get.ts                     # GET /api/comments?post=<slug>&after=<seq>
    ├── create.post.ts                  # POST /api/comments (validation, rate limit, honeypot, moderation, auto-publish)
    └── stream.get.ts                   # GET /api/comments/stream?post=<slug>&after=<seq> (bounded 25s SSE)

app/
├── composables/
│   └── usePosts.ts                     # Mirrors useImported.ts: queryPostsWithSource(), queryPostWithSource(), EN→DE fallback
├── pages/posts/
│   ├── index.vue                       # Bilingual posts list with tag filter bar (mirrors works/writing)
│   └── [slug].vue                      # Post detail with FolioMeta (noindex on DE fallback) + ContentRenderer + PostComments
└── components/post/
    ├── List.vue                        # Responsive card grid + tag filter + Phase 11 USkeleton
    └── Comments.vue                    # Read-only fallback when !commentsEnabled; live list + SSE + form + USkeleton when enabled

i18n/locales/
├── en/posts.json                       # Posts + Comments UI, validation, rate-limit, moderation, unavailable, SSE status copy
├── de/posts.json                       # Full DE parity
├── en/navigation.json                  # Add "posts": "Posts"
└── de/navigation.json                  # Add "posts": "Beiträge"
```

*(Note: verify `nuxt.config.ts` / `@nuxtjs/i18n` auto-loads `i18n/locales/{en,de}/posts.json`, or check `i18n/` directory structure — let's ensure the planner checks `i18n/i18n.config.ts` or `nuxt.config.ts` if namespaces are explicitly listed!)*

### Pattern 1: `content.config.ts` — Adding `posts_en`/`posts_de` Without Breaking Importer Tests

Three existing tests assert exact invariants on `CONTENT_TYPES` and `content.config.ts`:
- `tests/importer/schema.test.ts:81`:
  > `expect([...CONTENT_TYPES]).toEqual(['experience', 'education', 'skills', 'certifications', 'project', 'profile'])` `[VERIFIED: tests/importer/schema.test.ts:81]`
- `tests/importer/phase4-sections.test.ts:84-98`: iterates `for (const type of CONTENT_TYPES)` asserting `content/de/${type}` equals `['profile.md']` for `profile`, `['education.md']` for `education`, and `[]` for every other type, and requiring non-empty `content/en/${type}`. `[VERIFIED: tests/importer/phase4-sections.test.ts:84-98]`
- `tests/importer/collections.test.ts:30-35`:
  > `expect(config).toContain('\`${locale}/${type}/**\`')`
  > `expect(config).toContain(\`exclude: [...importedExcludes('${l}')]\`)` `[VERIFIED: tests/importer/collections.test.ts:30-35]`
- `importer/run.ts:145-146` and `importer/write.ts:38`:
  > `resetGenerated(opts.out, 'en', CONTENT_TYPES)`
  > `for (const t of types) fs.rmSync(path.join(outDir, 'content', locale, t), { recursive: true, force: true })` `[VERIFIED: importer/run.ts:145-146]` `[VERIFIED: importer/write.ts:38]`

**Therefore, do NOT add `'posts'` to `CONTENT_TYPES`.** Instead, in `content.config.ts`:

```ts
// Hand-authored bilingual posts (POST-01) live outside CONTENT_TYPES so the
// Notion importer never wipes them and importer schema/fallback tests stay untouched.
const postsCollections = Object.fromEntries(
  LOCALES.map(locale => [
    `posts_${locale}`,
    defineCollection({
      type: 'page',
      source: {
        include: `${locale}/posts/*.md`,
        prefix: '/posts',
      },
      schema: collectionSchema,
    }),
  ]),
)

const importedExcludes = (locale: string) => [
  ...CONTENT_TYPES.map(type => `${locale}/${type}/**`),
  `${locale}/posts/**`,
]

export const collections = {
  ...importedCollections,
  ...postsCollections,
  content_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'en/**/*.md',
        exclude: [...importedExcludes('en')],
        prefix: '/en',
      },
      schema: commonContentSchema,
    }),
  ),
  content_de: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'de/**/*.md',
        exclude: [...importedExcludes('de')],
        prefix: '/de',
      },
      schema: commonContentSchema,
    }),
  ),
}
```

Reusing `collectionSchema` (`frontmatterSchema` from `schemas/content-frontmatter.ts:10-53`) guarantees:
- `id` and `title` are required; `description`, `date`, `tags`, `images`, `url`, `link`, `order` are all optional and already typed on `Frontmatter` / `ImportedPage`. `[VERIFIED: schemas/content-frontmatter.ts:10-53]`
- `FolioMeta.vue` (`page: ContentEnCollectionItem | ContentDeCollectionItem | ImportedPage`) accepts post rows with zero type changes! `[VERIFIED: app/components/FolioMeta.vue:5-9]`

### Pattern 2: Conditional Nitro Handler Registration & Static Degradation (`D-02`, `D-03`)

Matches `resend` and `assistantEnabled` in `nuxt.config.ts:51-67,189-203` `[VERIFIED: nuxt.config.ts:51-67]`:

```ts
const upstashRestUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || ''
const upstashRestToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
const commentsConfigured = !isGithubPages && Boolean(upstashRestUrl && upstashRestToken)
```

In `runtimeConfig`:
```ts
    upstashRedisRestUrl: upstashRestUrl,
    upstashRedisRestToken: upstashRestToken,
    commentsIpHashSecret: process.env.COMMENTS_IP_HASH_SECRET ?? '',
    public: {
      // ...existing keys
      commentsEnabled: commentsConfigured,
    },
```

In `hooks['nitro:config']`:
```ts
      if (commentsConfigured) {
        config.handlers?.push(
          {
            method: 'get',
            route: '/api/comments',
            handler: '~~/server/comments/list.get.ts',
          },
          {
            method: 'post',
            route: '/api/comments',
            handler: '~~/server/comments/create.post.ts',
          },
          {
            method: 'get',
            route: '/api/comments/stream',
            handler: '~~/server/comments/stream.get.ts',
          },
        )
      }
```

**Important `tests/unit/cache-rules.test.ts` interaction:** Leave `routeRules['/api/**']` as `{ headers: { 'cache-control': 'no-store' } }` verbatim (`tests/unit/cache-rules.test.ts:24,80-86` asserts this exact string!). `createEventStream` automatically overrides response headers with `Content-Type: text/event-stream`, `Cache-Control: private, no-cache, no-store, no-transform, must-revalidate, max-age=0`, and `X-Accel-Buffering: no`. `[VERIFIED: node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index.mjs]`

**Client guarantee:** When `useRuntimeConfig().public.commentsEnabled` is `false` (always on `github_pages`, and whenever Upstash env vars are unset), `PostComments.vue` MUST short-circuit before calling `$fetch('/api/comments')` or `new EventSource('/api/comments/stream')`. This guarantees zero 404s and zero console errors on static GitHub Pages builds.

### Pattern 3: Upstash Redis Data Model & Monotonic Sequence Cursors

Keep the schema flat, bounded, and free of migrations:

| Key Pattern | Redis Type | Score / Value | Retention / Cap | Purpose |
|-------------|-----------|---------------|-----------------|---------|
| `comments:v1:<postSlug>:seq` | String (counter) | Integer `1, 2, 3, ...` | Persistent (no TTL unless desired) | Monotonic per-post sequence ID via `INCR` — zero clock skew, safe concurrent writes, exact SSE cursor. |
| `comments:v1:<postSlug>` | Sorted Set (ZSET) | Score = `seq`, Member = JSON `{ id, seq, postSlug, displayName, body, createdAt }` | Capped to latest 200 via `ZREMRANGEBYRANK key 0 -201` | Ordered comment storage; single `ZRANGE` fetches initial list or incremental SSE deltas (`seq > after`). |
| `rl:comments:v1:burst:<ipHash>` | String (counter) | Hit count | `EXPIRE 60` (on first hit) | Burst cap (recommended: max `2` submissions / `60s`). |
| `rl:comments:v1:window:<ipHash>` | String (counter) | Hit count | `EXPIRE 600` (on first hit) | Window cap (recommended: max `10` submissions / `10 min`). |
| `rl:comments:v1:sse:<ipHash>` | String (counter) | Hit count | `EXPIRE 60` (on first hit) | SSE reconnect/open cap (recommended: max `20` opens / `60s`) to protect Fluid Compute budget. |

**Atomic rate-limit helper:** Use a Redis pipeline (`MULTI` or `INCR` + conditional `EXPIRE` when count === 1) or Lua `EVAL` script so a key never gets stuck without TTL if a serverless invocation dies between `INCR` and `EXPIRE`:
```ts
// Lua script (atomic INCR + EXPIRE on first hit, returns { count, ttl })
const RATE_LIMIT_LUA = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('TTL', KEYS[1])
return { current, ttl }
`
```
If `ttl <= 0`, fall back to `windowSeconds` for `Retry-After`. Set `Retry-After` using `setResponseHeader(event, 'Retry-After', String(retryAfter))` so it works identically in `h3@1.15.11` and `h3@2.1.1`. `[VERIFIED: server/utils/rateLimit.ts:3-5,98]`

**Redis environment variables (`D-02`):**
- Upstash Console standard: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- Vercel Marketplace ("Upstash for Redis" / legacy KV) auto-injected: `KV_REST_API_URL`, `KV_REST_API_TOKEN`
- `Redis.fromEnv()` in `@upstash/redis` checks `UPSTASH_REDIS_REST_*` first and automatically falls back to `KV_REST_API_*`. `[CITED: upstash.com/docs/redis/howto/vercelintegration]`
- For explicit runtime config support in Nitro, read `config.upstashRedisRestUrl || process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL` (same for token) and construct `new Redis({ url, token })` lazily (never at module import time — matches `server/emails/send.ts:67`!).

**GDPR-safe IP hashing (`D-06`):**
- Extract IP using the same header precedence as `server/utils/rateLimit.ts:31-46` (`x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for` → `node.req.socket.remoteAddress`). `[VERIFIED: server/utils/rateLimit.ts:31-46]`
- Hash with `createHmac('sha256', `${secret}:${utcDay}`).update(ip).digest('hex').slice(0, 32)` where `utcDay = new Date().toISOString().slice(0, 10)` (`YYYY-MM-DD`) and `secret = config.commentsIpHashSecret || createHash('sha256').update(token).digest('hex')`. Daily salt rotation ensures hashes cannot be correlated across days and raw IPs are never stored in Redis.

### Pattern 4: Bounded Nitro SSE Compatible with BOTH `h3@1.15.11` & `h3@2.1.1`

Vercel Fluid Compute defaults to `maxDuration = 300s` (Hobby/Pro/Enterprise) and up to `800s` on Pro/Enterprise; however, keeping serverless SSE connections open for minutes risks `504 FUNCTION_INVOCATION_TIMEOUT` and Active CPU/idle memory billing accumulation. `[CITED: vercel.com/docs/functions/limitations]`

**Recommended SSE tuning:**
- `STREAM_DURATION_MS = 25_000` (25s bounded invocation — safely under every proxy & function timeout)
- `POLL_INTERVAL_MS = 3_000` (3s Redis `ZRANGE` poll — max ~8 polls per invocation; snappy real-time UX)
- `HEARTBEAT_INTERVAL_MS = 12_000` (keeps HTTP/1.1 proxies alive; Vercel handles HTTP/2 PING automatically `[CITED: vercel.com/docs/functions/limitations]`)
- `RETRY_MS = 3_000` (`retry: 3000` sent once on open)
- Client pauses `EventSource` when `document.visibilityState === 'hidden'` and reconnects cleanly when visible again (prevents idle background tabs from burning Upstash Redis command quota!).

**CRITICAL dual-`h3` compatibility pattern:**
```ts
// Source: verified against installed h3@1.15.11 (Nitro) and h3@2.1.1 (root/Vitest)
import { createError, createEventStream, defineEventHandler, getHeader, getQuery } from 'h3'
import type { H3Event } from 'h3'

export default defineEventHandler(async (event: H3Event) => {
  const query = getQuery(event)
  const slug = String(query.post ?? '')
  // 1. Validate slug against allowlist & enforce SSE rate limit BEFORE creating stream
  // 2. Parse cursor: prefer Last-Event-ID header over ?after= query param
  const rawCursor = getHeader(event, 'last-event-id') ?? String(query.after ?? '0')
  let lastSeq = /^\d+$/.test(rawCursor) ? Number(rawCursor) : 0

  const eventStream = createEventStream(event)
  let closed = false
  let pollTimer: ReturnType<typeof setInterval> | null = null
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null
  let lifeTimer: ReturnType<typeof setTimeout> | null = null

  const cleanup = () => {
    if (closed) return
    closed = true
    if (pollTimer) clearInterval(pollTimer)
    if (heartbeatTimer) clearInterval(heartbeatTimer)
    if (lifeTimer) clearTimeout(lifeTimer)
    pollTimer = null
    heartbeatTimer = null
    lifeTimer = null
  }

  eventStream.onClosed(cleanup)

  // Initial retry directive + heartbeat compatible with BOTH h3@1.15.11 and h3@2.1.1
  // DO NOT call eventStream.pushComment() — it does not exist in h3@1.15.11!
  await eventStream.push({ event: 'ping', data: '', retry: 3000 })

  pollTimer = setInterval(async () => {
    if (closed) return
    try {
      const fresh = await fetchCommentsAfter(event, slug, lastSeq)
      if (closed) return
      for (const comment of fresh) {
        lastSeq = Math.max(lastSeq, comment.seq)
        await eventStream.push({
          id: String(comment.seq),
          event: 'comment',
          data: JSON.stringify(comment),
        })
      }
    }
    catch {
      // Transient poll failure; client reconnects after bounded stream ends
    }
  }, 3000)

  heartbeatTimer = setInterval(async () => {
    if (closed) return
    await eventStream.push({ event: 'ping', data: '' })
  }, 12_000)

  lifeTimer = setTimeout(async () => {
    cleanup()
    await eventStream.close()
  }, 25_000)

  // MUST call eventStream.send() — returning eventStream directly fails under h3@1.15.11!
  return eventStream.send()
})
```
*Double-check:* Avoid overlapping async poll ticks by guarding with `let polling = false` (`if (closed || polling) return; polling = true; try { ... } finally { polling = false }`).

### Pattern 5: Security & Anti-Spam (`COMM-02`, `D-04`, `D-05`, `D-06`)

1. **Zod v4 shared schema (`schemas/comment.ts`):** Keep dependency-free except `zod` (matches `schemas/content-frontmatter.ts:2-4`):
   - `postSlug`: `z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(1).max(120)`
   - `displayName`: `z.string().trim().min(2).max(60)` + disallow `\r`, `\n`, control chars (`< 0x20` or `0x7F`)
   - `body`: `z.string().trim().min(2).max(2000)` + disallow control chars other than `\t`, `\n`, `\r` (reuse `hasDisallowedControlChars` pattern from `server/assistant/guardrails.ts:75-84`)
   - `honeypot`: `z.string().max(200).optional().default('')` — if non-empty on server, **silently drop** (return fake `202 { ok: true, accepted: false }` or `200` without persisting to Redis) so bots don't learn they tripped the trap.
   - `startedAt`: `z.number().int().finite().positive()` — if `Date.now() - startedAt < 1500` (1.5s), reject with `400` or silent drop (spam bot fill speed). Allow generous upper bound or ignore old timestamps (user may read a post for hours before commenting).
2. **Server-side post slug allowlist (`server/comments/posts.ts`):** Verify `postSlug` exists in a known set of published post slugs (generated or loaded from `posts` dir / build-time manifest — note: avoid runtime `fs.readdir('content/...')` on Vercel because `content/` markdown files may NOT be bundled into serverless function output!). **Best approach:** generate a tiny `server/comments/slugs.generated.ts` or read from a `public` JSON / `nuxt.config.ts` build hook (`runtimeConfig.public.postSlugs` or `nitro` virtual module / `server/comments/slugs.generated.ts` populated in `nuxt.config.ts` via `fs.readdirSync` at build time!). Using `fs.readdirSync('content/en/posts')` inside `nuxt.config.ts` at **build time** and passing `postSlugs` into `runtimeConfig.postSlugs` works identically on Vercel Serverless, local dev, and tests with zero extra script!
3. **Profanity & link guardrails (`server/comments/moderation.ts`, `D-05`):**
   - Count URLs matching `/(?:https?:\/\/|www\.)\S+/gi` — reject with `400` (`moderation_links`) if count `> 2`.
   - Reject any text matching `/(?:javascript|data|vbscript)\s*:/i` (`400`).
   - Normalize text (NFKC + lowercase + collapse repeated chars / basic leet map only if needed) and check against a compact bilingual EN/DE word-boundary blocklist (`\b...\b` to avoid Scunthorpe false positives like "class"/"assessment"). Return `400` with a machine-readable error code (`moderation_profanity`) so the client displays localized EN/DE feedback (`t('posts.comments.errors.moderation_profanity')`).
   - Strip/reject excessive repeated characters or all-zero-width spam (`[\u200B-\u200D\uFEFF]`).
4. **CSRF / `Origin` check on `POST /api/comments`:**
   - Reject cross-origin `POST`s when `Origin` header is present and its host does not match the request `Host` (or `NUXT_PUBLIC_SITE_URL` / `localhost` / `127.0.0.1` in dev). Same-origin requests with matching `Origin` pass; requests missing `Origin` from non-browser tools can either require `Origin` or accept only with `Content-Type: application/json` (requiring `application/json` + checking `Origin` whenever present stops HTML form CSRF completely).
5. **XSS-safe rendering:**
   - Render `comment.displayName` and `comment.body` strictly with Vue mustache interpolation (`{{ comment.displayName }}`, `{{ comment.body }}`) inside `<p class="whitespace-pre-wrap break-words text-sm text-toned">`. **NEVER use `v-html`.**
   - Optional: do NOT HTML-escape on write (avoid double-escaping `&lt;script&gt;` into literal `&amp;lt;` in plain-text Vue output); store trimmed plain text and let Vue auto-escape on render.

### Pattern 6: Routing, Navigation, SEO, `hreflang`, Search & Legal

- **Routes:**
  - `app/pages/posts/index.vue` — mirrors `app/pages/writing/index.vue` (tag filter bar, count badge, `portfolio-shell`, `robots: () => data.value?.hasFallback ? 'noindex, follow' : 'index, follow'`).
  - `app/pages/posts/[slug].vue` — mirrors `app/pages/writing/[slug].vue` (`FolioMeta` with `:is-writing="true"` and `:noindex="locale !== 'en' && sourceLocale === 'en'"`, `UBreadcrumb`, tags, date, `ContentRenderer`, `USeparator`, `<PostComments :post-slug="slug" />`).
- **Seed posts (`POST-01`):** Create at least 1–2 real bilingual sample posts under `content/en/posts/` (and at most 1 DE override under `content/de/posts/`) so that:
  - `/en/posts`, `/de/posts`, `/en/posts/<slug>`, `/de/posts/<slug>` build and prerender with real content.
  - Both translated DE (`index, follow`) and fallback DE (`noindex, follow`) states are verifiable in Playwright E2E!
- **`nitro.prerender.routes`:** Add `'/en/posts'` and `'/de/posts'` in `nuxt.config.ts:116-135` (`crawlLinks: true` discovers all `/en/posts/<slug>` and `/de/posts/<slug>` automatically).
- **Navbar / Footer / Search discoverability:**
  - `app/utils/useNavigation.ts`: check whether adding `'posts'` to `Navbar.vue` causes a chrome↔navbar collision at `768px /de` (Phase 10 fixed a collision at `768px /de`!). Because labels are hidden below `lg:` (`hidden text-xs font-medium lg:inline`, `Navbar.vue:141`), one extra icon adds ~36–40px at 768px — verify `chrome-right <= navbar-left` at `768px /de` in E2E! Also add a `posts` link in `app/components/layout/Footer.vue` and index `posts_en`/`posts_de` in `app/composables/useContentSearchIndex.ts` (`search-posts` group).
  - Add `'posts'` active-state handling in `Navbar.vue:35-52` (no longer falls under `experience`).
- **Privacy Policy (`i18n/locales/{en,de}/legal.json`):** Add a brief note in `datenschutz` (matching how SoundCloud/Mixcloud were added in Phase 11 at `legal.json:77`) stating that optional blog comments store the chosen display name, comment text, and timestamp in Upstash Redis, use daily-salted HMAC-SHA256 IP hashes solely for rate limiting (no raw IP addresses persisted), and can include an `[OWNER TODO: ...]` to confirm the Upstash Redis DPA/region before production launch.

### Anti-Patterns to Avoid
- **Putting comment handlers in `server/api/`:** Nitro auto-registers `server/api/**` even during `NITRO_PRESET=github_pages`. Always put them in `server/comments/` and push via `hooks['nitro:config']`.
- **Calling `eventStream.pushComment()` or `return eventStream`:** Passes `tsc` (`h3@2.1.1`) and fails at runtime on Nitro (`h3@1.15.11`).
- **Adding `'posts'` to `CONTENT_TYPES`:** Breaks 3 importer tests and risks `pnpm import:notion` deleting hand-authored posts.
- **Using `fs.readdir('content/en/posts')` at serverless runtime:** Vercel serverless bundles do not guarantee `content/` markdown files exist on disk at runtime — pass the post slug allowlist at build time via `runtimeConfig.postSlugs` (or a generated TS module).
- **Opening `EventSource` or fetching `/api/comments` on static builds:** Causes 404 console errors and fails `attachPageDiagnostics().assertClean()` in Playwright.
- **Persisting raw IP addresses or un-salted IP hashes in Redis:** Violates `D-06` and GDPR data minimization.
- **HTML-escaping comment text on write AND rendering with `{{ }}`:** Causes double-escaped `&amp;`/`&lt;` artifacts. Store plain text; let Vue escape on render; never use `v-html`.
- **Using `new Redis()` at module top level:** Crashes import/tests when env vars are unset (match lazy init in `server/emails/send.ts:67`).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Serverless Redis client | Custom `fetch` wrapper for Upstash REST API | `@upstash/redis` (`Redis.fromEnv()` / `new Redis({ url, token })`) | Handles retries, pipelining, Lua `eval`, encoding/decoding, and `UPSTASH_*` → `KV_REST_API_*` fallback. |
| Input validation | Manual regex/typeof checks per endpoint | `zod` v4 shared schema (`schemas/comment.ts`) | Shared client/server validation, strong typing, matches `schemas/contact.ts` and `schemas/assistant.ts`. |
| SSE framing & headers | Manual `res.write('data: ...\n\n')` string assembly | `createEventStream(event)` from `h3` (using v1+v2 compatible subset) | Automatically sets `Content-Type`, `Cache-Control`, `X-Accel-Buffering`, and handles `TransformStream` backpressure & disconnect cleanup. |
| Password/IP hashing | Homegrown string hash or base64 | `node:crypto` `createHmac('sha256', ...)` + `randomUUID()` | Cryptographically sound GDPR-safe IP hashing matching `server/utils/rateLimit.ts:48`. |
| SEO `hreflang` / canonical / `robots` | Manual `<link>` tags in every page | `useLocaleHead({ seo: true })` (in `default.vue`) + `FolioMeta.vue` | Already handles `en`, `de`, `x-default`, Open Graph, and `noindex, follow` consistently. |
| Tag filtering / empty / loading UI | Custom HTML controls | `@nuxt/ui` v4 (`UCard`, `UForm`, `UInput`, `UTextarea`, `UButton`, `UAlert`, `UBadge`, `USkeleton`, `UEmpty`) | Matches design system, themes (`dark`, `light`, `neo`, Dracula, Catppuccin), focus rings, and a11y. |

**Key insight:** Almost every hard piece of Phase 12 (dual-locale fallback, `noindex`, `hreflang`, conditional Nitro handlers, Zod v4, HMAC IP hashing, Phase 11 skeletons) already exists in this repo. Reuse those exact conventions rather than inventing parallel helpers.

## Common Pitfalls

### Pitfall 1: Dual `h3` Versions (`h3@1.15.11` in Nitro vs `h3@2.1.1` in root/Vitest)
**What goes wrong:** Root `package.json` depends on `"h3": "^2.1.1"`, so `tsc --noEmit` and `vitest run` resolve `h3@2.1.1`. However, Nitro `2.14.0` inside Nuxt `4.7.0` bundles and executes `h3@1.15.11`. `[VERIFIED: package.json:45]` `[VERIFIED: node_modules/.pnpm/h3@1.15.11/node_modules/h3/package.json]`
- Calling `eventStream.pushComment()` compiles under `h3@2.1.1` and throws `TypeError` in Nitro (`h3@1.15.11`).
- Returning `eventStream` directly works in `h3@2.1.1` and fails to stream in `h3@1.15.11`.
- In `h3@1.15.11`, `new EventStream(event)` calls `event.node.req.on('close', ...)` — unit test mocks missing `node.req.on` will throw unless mocked or `{ autoclose: false }` is passed.
**How to avoid:** Always use `const eventStream = createEventStream(event)`, heartbeat via `eventStream.push({ event: 'ping', data: '' })`, and finish with `return eventStream.send()`. Provide `node.req.on` in Vitest mock events.

### Pitfall 2: Breaking Importer Tests or Wiping Posts on Re-Import
**What goes wrong:** Adding `'posts'` to `CONTENT_TYPES` breaks `tests/importer/schema.test.ts:81`, `tests/importer/phase4-sections.test.ts:84-98`, and causes `importer/write.ts:38` to delete `content/{en,de}/posts/` during `pnpm import:notion`. Changing `exclude: [...importedExcludes('en')]` to append `'en/posts/**'` inline breaks `tests/importer/collections.test.ts:33`.
**How to avoid:** Keep `CONTENT_TYPES` unchanged; define `postsCollections` separately in `content.config.ts`; add `` `${locale}/posts/**` `` inside `importedExcludes(locale)`.

### Pitfall 3: `useContentSearchIndex` and `cache-rules.test.ts` Regressions
**What goes wrong:**
- Modifying `routeRules['/api/**']` in `nuxt.config.ts` breaks `tests/unit/cache-rules.test.ts:24,80-86`.
- Forgetting to make `querySectionsWithFallback` handle `posts` (`ImportedSearchType` union in `useContentSearchIndex.ts:3`) breaks TS or hides posts from search.
**How to avoid:** Keep `routeRules['/api/**']` as `'no-store'` (SSE headers are set dynamically by `createEventStream`). Add `'posts'` to `ImportedSearchType` in `useContentSearchIndex.ts` with `postsBase = localePath('/posts')`.

### Pitfall 4: `i18n` Locale File Loading & `navigation.json`
**What goes wrong:** Adding `i18n/locales/{en,de}/posts.json` without checking whether `@nuxtjs/i18n` auto-merges new JSON files or requires config registration, or leaving missing keys in DE.
**How to avoid:** Verify existing `i18n/` setup before creating `posts.json` (or confirm `i18n/locales/{en,de}/tour.json` pattern); keep EN and DE keys 1:1.

### Pitfall 5: Vercel Runtime Env Vars vs Build-Time `commentsEnabled`
**What goes wrong:** Setting `UPSTASH_REDIS_REST_URL` only for Vercel Production *runtime* without build-time availability leaves `hooks['nitro:config']` without the handlers and `public.commentsEnabled` as `false`.
**How to avoid:** Configure Upstash env vars in Vercel for both Build & Runtime (default in Vercel Marketplace Upstash integration) and document this in `.env.example`. Never check only `UPSTASH_REDIS_REST_URL` — support `KV_REST_API_URL` / `KV_REST_API_TOKEN` fallback too.

### Pitfall 6: `better-sqlite3` & Pre-Commit Hook Checks
**What goes wrong:** `pnpm generate` fails if `better-sqlite3` native bindings aren't built for the active Node version; commits fail `.githooks/pre-commit` if `pnpm lint`, `pnpm typecheck:all`, or `pnpm infra:test` fail.
**How to avoid:** Run `pnpm rebuild better-sqlite3` if Nuxt Content reports native binding errors; ensure `server/comments/` passes `eslint` and `tsc --noEmit` (zero unused imports, 2-space indent, LF).

### Pitfall 7: Navbar Width at `768px /de` & `navigation-and-i18n.spec.ts`
**What goes wrong:** Adding a 6th item (`posts`) to `app/utils/useNavigation.ts` could collide with left/right fixed chrome at `768px /de` (fixed in Phase 10, `app/layouts/default.vue:16`).
**How to avoid:** Verify `Navbar` at `768px /de` has zero collision (`chrome-right <= navbar-left`), and update `tests/e2e/navigation-and-i18n.spec.ts` only if it asserts exact item count (note: it currently checks the 5 named step IDs in a loop, so adding `#posts` is non-breaking). `[VERIFIED: tests/e2e/navigation-and-i18n.spec.ts:21-31]`

### Pitfall 8: SSE Tab Backgrounding & Duplicate Comment Rendering
**What goes wrong:**
- Backgrounded tabs keep reconnecting every 25s and burn Upstash Redis command quota.
- Optimistic/POST response comment + SSE push arrives for the same comment, rendering it twice.
**How to avoid:** Pause `EventSource` on `document.visibilityState === 'hidden'` and reopen on visible (with `after = lastSeq` to catch up). Deduplicate client comments by `comment.id` (Map/Set keyed by `id`) and sort by `seq` ascending.

## Code Examples

### Shared Comment Schema (`schemas/comment.ts`, Zod v4)
```ts
// Source: follows installed zod@4.6.7 patterns in schemas/contact.ts and schemas/assistant.ts
import { z } from 'zod'

export const POST_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const hasDisallowedControlChars = (value: string, allowNewlines: boolean): boolean => {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (allowNewlines && (code === 0x09 || code === 0x0A || code === 0x0D))
      continue
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

export interface CommentValidationMessages {
  displayName?: string
  body?: string
}

export function createCommentSchema(messages: CommentValidationMessages = {}) {
  return z.object({
    postSlug: z.string().regex(POST_SLUG_REGEX).min(1).max(120),
    displayName: z
      .string()
      .trim()
      .min(2, messages.displayName)
      .max(60, messages.displayName)
      .refine(v => !hasDisallowedControlChars(v, false), messages.displayName),
    body: z
      .string()
      .trim()
      .min(2, messages.body)
      .max(2000, messages.body)
      .refine(v => !hasDisallowedControlChars(v, true), messages.body),
    honeypot: z.string().max(200).optional().default(''),
    startedAt: z.number().int().finite().positive(),
  })
}

export const commentRequestSchema = createCommentSchema()
export type CommentRequest = z.infer<typeof commentRequestSchema>

export interface CommentRecord {
  id: string
  seq: number
  postSlug: string
  displayName: string
  body: string
  createdAt: string
}
```

### Phase 11-Compliant Skeleton Loader Inside `PostComments.vue`
```html
<!-- Matches Phase 11 cross-cutting constraint in ROADMAP.md & ProjectDetail.vue -->
<div
  v-if="loading"
  data-testid="section-skeleton-comments"
  aria-busy="true"
  class="flex flex-col gap-3 print:hidden"
>
  <span
    role="status"
    aria-live="polite"
    class="sr-only"
  >{{ t('global.section_loading') }}</span>
  <div
    v-for="idx in 2"
    :key="idx"
    class="flex flex-col gap-2 rounded-xl border border-default p-4"
  >
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-4 w-1/3 max-w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
    />
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
    />
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-4 w-3/4 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
    />
  </div>
</div>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@vercel/kv` package | `@upstash/redis` via Vercel Marketplace | 2024–2025 | `@vercel/kv` deprecated in favor of `@upstash/redis` which reads both `UPSTASH_REDIS_REST_*` and `KV_REST_API_*`. `[CITED: upstash.com/docs/redis/howto/vercelintegration]` |
| Edge Runtime for SSE | Node.js runtime under Vercel Fluid Compute | 2025 | Full Node.js APIs (`node:crypto`), 300s default `maxDuration` (Hobby/Pro/Ent), automatic HTTP/2 PING. `[CITED: vercel.com/docs/functions/limitations]` |
| `h3` v1 `createEventStream` `send()` | `h3` v2 `new EventStream(event)` (with `pushComment`) | `h3` v2 (2025–2026) | **Repo caveat:** Nitro `2.14.0` still runs `h3@1.15.11`; stick to the v1+v2 compatible subset until Nitro upgrades. |
| Raw `v-html` markdown/HTML comments | Plain-text mustache rendering (`whitespace-pre-wrap`) | Security baseline | Eliminates stored XSS attack surface completely. |

**Deprecated/outdated:**
- `@vercel/kv`: superseded by `@upstash/redis` (Vercel Marketplace Upstash Redis integration).
- Raw WebSockets on Vercel Serverless Functions: unsupported; use SSE + reconnect or managed realtime.

## Security Domain

### Applicable ASVS Categories (Level 1 — `security_enforcement: true` in `.planning/config.json:53-54`)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Anonymous commenting with required display name per `D-06`. |
| V3 Session Management | no | Stateless anonymous API endpoints; no session cookies set. |
| V4 Access Control | yes | `Origin` header check on `POST /api/comments`; build-time `postSlug` allowlist prevents arbitrary Redis key access/injection. |
| V5 Input Validation | yes | Shared Zod v4 schema (`schemas/comment.ts`), control-char rejection, `POST_SLUG_REGEX`, profanity & link count/scheme guardrails (`javascript:`/`data:`/`vbscript:` blocked), plain-text Vue mustache rendering (no `v-html`). |
| V6 Cryptography | yes | `node:crypto` HMAC-SHA256 with server secret + UTC daily rotating salt for GDPR-safe IP hashing; `randomUUID()` for comment IDs. |
| V11/V13 Business Logic & API Abuse | yes | Redis-backed atomic Lua `INCR`+`EXPIRE` rate limiting on `POST` (burst + window) and `GET /stream` opens; hidden honeypot field; minimum fill time (`startedAt`); max 200 comments per post cap. |

### Known Threat Patterns for Nuxt + Upstash Redis + SSE

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Stored XSS via comment `body`/`displayName` | Tampering / Elevation | Store raw trimmed text, render strictly via `{{ comment.body }}` + `whitespace-pre-wrap break-words`; never use `v-html`. |
| Redis key injection via crafted `postSlug` | Tampering / DoS | Strict `POST_SLUG_REGEX` + build-time allowlist check against actual `content/en/posts/*.md` slugs before constructing `comments:v1:${slug}`. |
| Spam / flood / link-drop bots | Denial of Service / Tampering | Shared Redis atomic rate limiting (burst 2/60s, window 10/10m per hashed IP), honeypot silent drop, `startedAt` min-fill-time (1.5s), max 2 URLs, profanity word-boundary check. |
| Cross-Site Request Forgery (CSRF) on POST | Spoofing | Verify `Origin` matches request host (when present) and require JSON body parsing (`readBody`). |
| SSE connection exhaustion / Fluid Compute billing drain | Denial of Service | Bounded 25s stream lifetime, SSE open rate limit (20/60s per hashed IP), client pauses `EventSource` on `visibilitychange === 'hidden'`. |
| Raw IP leakage / GDPR violation | Information Disclosure | Never store raw IPs in Redis or logs; daily-salted HMAC-SHA256 hash only; document optional comments + Upstash Redis in `Datenschutz`. |
| Broken error leakage (stack traces / Redis secrets) | Information Disclosure | Catch unexpected errors and throw clean `createError({ statusCode: 500/503, statusMessage: '...' })` without raw exception details (match `server/emails/send.ts:103-108`). |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@upstash/redis` latest version is `1.41.1` and has no suspicious `postinstall` script (web search cited `npmjs.com`, sandbox blocked `npm view` with 403) | Standard Stack / Package Legitimacy Audit | Low — executor verifies exact version & `scripts.postinstall` outside sandbox before locking in `pnpm-lock.yaml`. |
| A2 | `i18n/locales/{en,de}/posts.json` auto-loads or needs explicit registration (not yet checked `i18n.config.ts`/module config) | Recommended File Structure / Pitfall 4 | Low — executor verifies existing `i18n/locales/{en,de}/tour.json` registration pattern before adding `posts.json`. |
| A3 | `infrastructure/vercel.ts` does not need Pulumi changes for Upstash Redis (Marketplace integration injects `KV_REST_API_*` directly via Vercel dashboard) | Architecture / Deployment | Low — owner attaches Upstash Redis via Vercel Marketplace (or sets `UPSTASH_REDIS_REST_*` manually in Vercel env vars). |

## Open Questions

1. **Navbar vs Footer-only placement for Posts:**
   - What we know: Adding `posts` to `Navbar.vue` makes it prominent on desktop/mobile; icons only below `lg:` (~36px extra at `768px /de`). Phase 10 fixed a `chrome ↔ navbar` collision at `768px /de`.
   - Recommendation: Add `posts` to `Navbar.vue`, `Footer.vue`, and `useContentSearchIndex.ts`, AND include an explicit `768px /de` bounding-box non-overlap assertion in `tests/e2e/phase12.spec.ts`. If it collides, move `posts` to footer/home or tighten gap.
2. **Exact profanity list scope (EN/DE):**
   - What we know: `D-05` asks for auto-publish with profanity/link guardrails.
   - Recommendation: Ship a small, conservative, easily extendable EN/DE slur/profanity word-boundary list in `server/comments/moderation.ts` (avoiding aggressive substring matches) with unit tests verifying both blocked words and false-positive safety (`class`, `document`, `assessment`).
3. **Production Upstash Redis DPA & retention:**
   - What we know: `legal.json` uses `[OWNER TODO: ...]` placeholders for Vercel & Resend DPAs.
   - Recommendation: Add a concise optional-comments paragraph + `[OWNER TODO: ...]` for Upstash Redis DPA/region/retention in `i18n/locales/{en,de}/legal.json` without removing existing placeholders.
4. **Live/SSE Playwright E2E test execution against static `.output/public`:**
   - What we know: Normal `pnpm generate` has Upstash env vars unset, so `.output/public` embeds `commentsEnabled: false`.
   - Recommendation: Verify static-degraded mode in the standard `tests/e2e/phase12.spec.ts` run (zero `/api/comments` calls, zero console errors), AND verify full live POST/GET/SSE/rate-limit/moderation/honeypot/XSS flows thoroughly via Vitest (`tests/server/comments.test.ts` + `tests/unit/comment-moderation.test.ts`) plus an optional mocked-live Playwright spec using `NUXT_PUBLIC_COMMENTS_ENABLED=true` or `page.route` when testing UI submission states.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime / build / tests | ✓ | `v26.15.1` `[VERIFIED: node --version]` | — |
| `pnpm` | Package manager & scripts | ✓ | `13.0.0-alpha.0` `[VERIFIED: pnpm --version]` | — |
| `npm registry` (inside sandbox) | `npm view` / `pnpm add @upstash/redis` | ✗ (403 Forbidden) | — | Run `pnpm add @upstash/redis` outside sandbox with network approval |
| Upstash Redis instance | Live comments persistence in production/dev | ✗ (no env vars in repo) | — | Graceful degraded read-only mode (`commentsEnabled: false`) + mocked Redis in Vitest |
| `better-sqlite3` | Nuxt Content v3 builds | Installed (`^13.2.0`) | `^13.2.0` `[VERIFIED: package.json:61]` | Run `pnpm rebuild better-sqlite3` if native binding mismatch |

**Missing dependencies with no fallback:**
- None for building/testing locally with mocked Redis and static degradation.

**Missing dependencies with fallback:**
- External npm registry access inside sandbox (run package install outside sandbox).
- Live Upstash Redis credentials (falls back gracefully to `commentsEnabled: false` on static/unconfigured builds and mocked Redis in Vitest).

## Validation Architecture

Full requirement-to-test matrix, commands, sampling rate, and Wave 0 gaps are documented in [12-VALIDATION.md](12-VALIDATION.md).

- **Framework:** Vitest `5.1.2` (`tests/**/*.test.ts`, `environment: 'node'`) + Playwright `1.66.0` (`desktop`, `mobile` 375px, `reduced-motion`, `no-js`) `[VERIFIED: vitest.config.ts:1-8]` `[VERIFIED: playwright.config.ts:1-61]`
- **Quick run:** `pnpm test tests/unit/comment*.test.ts tests/server/comments.test.ts`
- **Full suite:** `pnpm lint && pnpm typecheck:all && pnpm test && pnpm generate && pnpm test:e2e`
- **Note:** Update `playwright.config.ts` `testMatch` for `reduced-motion` and `no-js` profiles to include `phase12` (currently `/(?:motion|discovery-tour|command-palette|phase11)\.spec\.ts/` `[VERIFIED: playwright.config.ts:41,50]`).

## Sources

### Primary (HIGH confidence)
- Repository source files read this session: `package.json`, `nuxt.config.ts`, `content.config.ts`, `schemas/content-frontmatter.ts`, `schemas/contact.ts`, `schemas/assistant.ts`, `server/assistant/chat.ts`, `server/assistant/guardrails.ts`, `server/emails/send.ts`, `server/utils/rateLimit.ts`, `app/composables/useImported.ts`, `app/composables/useContentSearchIndex.ts`, `app/pages/writing/{index,[slug]}.vue`, `app/components/FolioMeta.vue`, `app/components/layout/{Navbar,Footer}.vue`, `app/utils/useNavigation.ts`, `app/components/home/LiveSets.vue`, `app/components/project/Detail.vue`, `tests/importer/{schema,collections,phase4-sections}.test.ts`, `tests/unit/cache-rules.test.ts`, `tests/server/emails.test.ts`, `tests/e2e/{navigation-and-i18n,phase7}.spec.ts`, `playwright.config.ts`, `vitest.config.ts`, `.githooks/pre-commit`, `.github/workflows/{pages,deploy}.yml`, `i18n/locales/{en,de}/{legal,navigation}.json`, `infrastructure/vercel.ts`, `.env.example`.
- Installed `node_modules` inspection: `h3@1.15.11` (`node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index.{d.ts,mjs}`) vs `h3@2.1.1` (`node_modules/.pnpm/h3@2.1.1_crossws@0.4.17_srvx@1.0.8_/node_modules/h3/dist/{index.d.mts,h3.mjs}`), `zod@4.6.7`, `@nuxt/content@3.17.0`, `nitro@2.14.0`, `nuxt@4.7.0`.

### Secondary (MEDIUM confidence)
- `[CITED: upstash.com/docs/redis/howto/vercelintegration]` — confirmed `Redis.fromEnv()` resolves `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` and falls back to Vercel Marketplace `KV_REST_API_URL`/`KV_REST_API_TOKEN`.
- `[CITED: vercel.com/docs/functions/limitations]` — confirmed Vercel Fluid Compute Node.js runtime `maxDuration` limits (300s default Hobby/Pro/Ent, up to 800s Pro/Ent), HTTP/2 PING vs HTTP/1.1 keep-alive heartbeats, and Active CPU billing implications for SSE.
- `[CITED: npmjs.com/package/@upstash/redis]` — reported latest version `1.41.1` (confirm outside sandbox).

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM-HIGH (all installed packages verified; `@upstash/redis` npm version needs out-of-sandbox check)
- Architecture & dual-`h3` SSE: HIGH (verified directly in `node_modules`)
- Security, tests & importer invariants: HIGH (read directly from repo source & tests)

**Research date:** 2026-12-28
**Valid until:** 2027-01-27 (30 days for stable stack; re-check `h3`/Nitro upgrade if Nuxt bumps major)


---

## Addendum (2026-12-28): Auth0 OAuth PKCE (D-06), Free-Tier SSE Guardrails (D-02) & Site-Wide Breadcrumbs (D-07)

These decisions were locked with the user after initial research completed and supersede the anonymous-display-name assumption in the main research body above.

### 1. Auth0 OIDC Authorization Code + PKCE (`D-06`, supersedes anonymous posting)
- **Access model:** Public read of comments (`GET /api/comments/:slug` and SSE stream). **Auth0 login required to post** (`POST /api/comments/:slug` returns `401 Unauthorized` when session cookie is absent/invalid).
- **Flow (zero extra SDK needed — pure `node:crypto` + `fetch`):**
  - `server/auth/login.get.ts` → `/api/auth/login`: generates random `state` + PKCE `code_verifier` + SHA-256 base64url `code_challenge`, validates `returnTo` as a safe same-origin relative path (starts with `/`, never `//`, no scheme/backslash — open-redirect prevention), stores short-lived HMAC-signed `HttpOnly; SameSite=Lax; Secure` (in prod) state cookie (10 min TTL), redirects to `https://${domain}/authorize` with `response_type=code`, `scope=openid profile`, `code_challenge_method=S256`, `redirect_uri=${siteUrl}/api/auth/callback`.
  - `server/auth/callback.get.ts` → `/api/auth/callback`: validates `state` (timing-safe compare), clears state cookie, exchanges `code` + `code_verifier` via `POST https://${domain}/oauth/token`, fetches `GET https://${domain}/userinfo` (or validates `id_token` claims), extracts `{ sub, name, picture? }` (sanitize `picture` to `https://` URL only), signs session payload with HMAC-SHA256 (`NUXT_PRIVATE_AUTH0_SESSION_SECRET`), sets `HttpOnly; SameSite=Lax; Secure` cookie (7-day TTL), redirects to validated `returnTo`.
  - `server/auth/logout.post.ts` → `/api/auth/logout`: enforces `Origin` CSRF check, clears session cookie, optionally returns Auth0 federated logout URL (`https://${domain}/v2/logout?client_id=...&returnTo=...`) for client redirect or returns `{ ok: true }`.
  - `server/auth/me.get.ts` → `/api/auth/me`: verifies session cookie, returns `{ authenticated: true, user: { name, picture? } }` (never expose `sub` or tokens to client unless needed) or `{ authenticated: false, user: null }`.
- **Shared utility:** `server/utils/authSession.ts` (HMAC-SHA256 signing/verification using `crypto.timingSafeEqual`, cookie helpers compatible with `h3@1.15.11` & Vitest `h3@2.1.1`, `AuthSession` type).
- **Env vars & conditional registration (`.env.example` + `nuxt.config.ts`):**
  - `NUXT_PRIVATE_AUTH0_DOMAIN`
  - `NUXT_PRIVATE_AUTH0_CLIENT_ID`
  - `NUXT_PRIVATE_AUTH0_CLIENT_SECRET`
  - `NUXT_PRIVATE_AUTH0_SESSION_SECRET`
  - `NUXT_PUBLIC_SITE_URL`
  - `authEnabled = !isGithubPages && Boolean(domain && clientId && clientSecret && sessionSecret)` exposed as `runtimeConfig.public.authEnabled`.
  - Handlers registered in `hooks['nitro:config']` only when `authEnabled` is true (never under `server/api/`). When `authEnabled === false`, client skips calling `/api/auth/me` so static GitHub Pages builds produce zero 404s or console errors.
- **GDPR / Datenschutz (`i18n/locales/{en,de}/legal.json`):** Add `[OWNER TODO: ...]` disclosure entries for **Auth0 (Okta)** OAuth sign-in processing (provider region, AVV/DPA, EU-US DPF/SCC) alongside **Upstash Redis** comment storage/rate-limiting. Preserve existing `SoundCloud` and `Mixcloud` strings in `datenschutz.external_links.body`.
- **Comment schema update (`schemas/comment.ts`):** `displayName` comes from the verified Auth0 session (`user.name`), NOT untrusted POST body; `authorSub` is stored server-side only (for per-user rate limiting — never leaked in public GET/SSE responses). Rate-limit by both `sub` AND daily-salted HMAC-SHA256 IP hash.
- **Auth0 Free tier:** 25,000 MAUs, unlimited social connections (Google/GitHub/LinkedIn/etc.), $0/month.

### 2. Free-Tier SSE Guardrails (`D-02` refinement)
To guarantee **$0/month** on Upstash Redis Free (500k commands/month) + Vercel Hobby Fluid Compute (360 GB-hours provisioned memory, 4 Active CPU-hours):
- **Server poll interval:** **5–10 seconds** (e.g., `8_000ms`), NOT 3s. The comment author still sees their own comment immediately from the `POST` response (optimistic/direct merge).
- **Stream lifetime:** **45–60 seconds** (e.g., `50_000ms`) with `eventStream.push({ event: 'ping', data: '' })` heartbeat at ~20s and clean `Last-Event-ID` reconnect.
- **Client visibility & viewport gating:** Open `EventSource` ONLY when both (a) the comments section is intersecting the viewport (`IntersectionObserver`) AND (b) `document.visibilityState === 'visible'`. Pause/close immediately when hidden or scrolled away; add idle cap so forgotten tabs do not consume Fluid Compute memory.
- **All `h3@1.15.11` caveats still apply:** `createEventStream(event)`, `eventStream.push({ event: 'ping', data: '' })`, `return eventStream.send()`.

### 3. Site-Wide `<UBreadcrumb>` Rollout (`D-07`)
- Extract a reusable `app/components/layout/PageBreadcrumb.vue` (or shared composable `usePageBreadcrumb`) matching the exact styling/icon pattern in `app/components/project/Detail.vue:44-52,148` (`lucide:home` Home link + localized parent + current page label).
- Roll out across **all subpages** (skipping only the home page `/` / `/en` / `/de`):
  - `app/pages/posts/index.vue` (`Home › Posts`) and `app/pages/posts/[slug].vue` (`Home › Posts › Title`)
  - `app/components/project/Detail.vue` (refactor to reuse shared component; `Home › Works/Writing › Title`)
  - `app/pages/works/index.vue` (`Home › Works`) & `app/pages/writing/index.vue` (`Home › Writing`)
  - `app/pages/experience.vue` (`Home › Experience`)
  - `app/components/content/About.vue` (`Home › About`)
  - `app/pages/cv.vue` (`Home › CV`, with `print:hidden`)
  - `app/components/content/Contact.vue` (`Home › Contact`)
  - `app/pages/impressum.vue` (`Home › Legal Notice (Impressum)`) & `app/pages/datenschutz.vue` (`Home › Privacy Policy`)
- Wrap with `print:hidden` where appropriate (especially `cv.vue`) and keep concise spacing so existing mobile `375px` overflow and `768px /de` header checks stay green.
- **Navbar link (`D-01`):** Add `posts` to `app/utils/useNavigation.ts` (and `i18n/locales/{en,de}/navigation.json`), Footer (`app/components/layout/Footer.vue`), and a Home teaser section (`app/components/home/Posts.vue` wired into `app/components/content/Home.vue`). Explicitly check `768px /de` chrome↔navbar clearance in Playwright E2E — note `Navbar.vue` already hides item labels below `lg` (`hidden lg:inline`), showing only icons on `768px`, so check exact pixel width in E2E!
