---
phase: 12
slug: posts-real-time-comments
status: planned
nyquist_validation: true
created: 2026-12-28
updated: 2026-12-28
---

# Phase 12 — Validation Strategy

> Per-phase validation contract aligned with executable plans `12-01` through `12-07` and locked decisions `D-01`–`D-07` (including the Auth0 OAuth PKCE, free-tier SSE, and site-wide breadcrumb addendum).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.1.2` (`environment: 'node'`) + Playwright `1.66.0` |
| **Config files** | `vitest.config.ts`, `playwright.config.ts` |
| **Quick run command** | `pnpm test tests/unit/posts-collections.test.ts tests/unit/posts-i18n.test.ts tests/unit/comments-config.test.ts tests/unit/comment-schema.test.ts tests/unit/comments-client.test.ts tests/server/auth-session.test.ts tests/server/auth-routes.test.ts tests/server/comments-store.test.ts tests/server/comments-moderation.test.ts tests/server/comments-routes.test.ts` |
| **Full unit/importer/infra suite** | `pnpm test && pnpm infra:test` |
| **Build & static validation** | `pnpm lint && pnpm typecheck && pnpm generate` |
| **E2E suite** | `pnpm exec playwright test tests/e2e/phase12.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/catalog-seo-a11y.spec.ts` |
| **GitHub Pages preset check** | `NITRO_PRESET=github_pages pnpm generate` |

---

## Sampling Rate

- **After every task:** Run targeted Vitest spec(s) or `pnpm lint && pnpm typecheck` (`< 30s`).
- **After every wave:** Run `pnpm lint && pnpm typecheck && pnpm test`.
- **Phase gate (`12-07` Task 3, before `/gsd-verify-work`):** Full `pnpm lint && pnpm typecheck && pnpm test && pnpm infra:test && pnpm generate && pnpm exec playwright test tests/e2e/phase12.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/catalog-seo-a11y.spec.ts && NITRO_PRESET=github_pages pnpm generate` green.

---

## Per-Requirement & Decision Verification Map

| Req / Decision | Plan | Behavior | Test Type | Automated Command | File Status |
|----------------|------|----------|-----------|-------------------|-------------|
| **POST-01 / D-01** | `12-01` | `posts_en` / `posts_de` collections exist separately from `CONTENT_TYPES`, reuse `schemas/post.ts`, and exclude `${locale}/posts/**` inside `importedExcludes()`; importer never wipes `content/{en,de}/posts/` | unit | `pnpm test tests/importer/schema.test.ts tests/importer/collections.test.ts tests/importer/phase4-sections.test.ts tests/assistant/corpus.spec.ts tests/unit/posts-collections.test.ts` | Importer + corpus exist; `posts-collections.test.ts` in `12-07` |
| **POST-01 / D-01** | `12-01`, `12-04` | `/en/posts`, `/de/posts`, `/en/posts/<slug>`, `/de/posts/<slug>` render with tags, tag filtering, `hreflang`, `index, follow` on translated DE post, `noindex, follow` on EN-only fallback DE post, `useContentSearchIndex` indexing, and links from **Navbar (`a#posts`), Footer (single `<nav>`), and Home (`HomePosts.vue`)** | e2e | `pnpm exec playwright test tests/e2e/phase12.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/catalog-seo-a11y.spec.ts` | Existing E2E green; `phase12.spec.ts` in `12-07` |
| **POST-01 / D-01** | `12-04`, `12-07` | Adding `posts` to Navbar causes zero chrome↔navbar collision at `768px /de` and zero horizontal overflow at `375px` mobile | e2e | `pnpm exec playwright test tests/e2e/phase12.spec.ts --project=desktop --project=mobile` | `phase12.spec.ts` in `12-07` |
| **POST-01 / D-01** | `12-01`, `12-07` | `reduced-motion` and `no-js` profiles render posts list/detail cleanly with zero stuck Phase 11 skeletons | e2e | `pnpm exec playwright test tests/e2e/phase12.spec.ts --project=reduced-motion --project=no-js` | `phase12.spec.ts` + `playwright.config.ts` in `12-07` |
| **D-07** | `12-04`, `12-06` | Site-wide reusable `<UBreadcrumb>` (`PageBreadcrumb.vue`) renders across all subpages (`posts/index`, `posts/[slug]`, `project/Detail.vue`, `works/index`, `writing/index`, `experience`, `content/About.vue`, `cv` with `print:hidden`, `content/Contact.vue`, `impressum`, `datenschutz`) | e2e | `pnpm exec playwright test tests/e2e/phase12.spec.ts --project=desktop` | `phase12.spec.ts` in `12-07` |
| **COMM-01 / D-02, D-03** | `12-01`, `12-07` | `nuxt.config.ts` registers `server/comments/*` and `server/auth/*` only when `!isGithubPages` and required env vars exist; exposes `commentsEnabled`, `authEnabled`, and build-time `postSlugs`; supports `KV_REST_API_*` fallback; preserves `routeRules['/api/**'] === 'no-store'` | unit | `pnpm test tests/unit/cache-rules.test.ts tests/unit/comments-config.test.ts` | `cache-rules.test.ts` exists; `comments-config.test.ts` in `12-07` |
| **COMM-01 / D-02** | `12-05`, `12-07` | Upstash Redis store (`@upstash/redis` mocked): lazy init, monotonic `INCR` seq scores, 200-item ZSET cap via `ZREMRANGEBYRANK`, `listComments`/`listCommentsAfter` cursor fetch, `authorSub` stripped via `toPublicComment` | server unit | `pnpm test tests/server/comments-store.test.ts` | `comments-store.test.ts` in `12-07` |
| **COMM-01 / D-02** | `12-05`, `12-07` | Nitro SSE stream (`server/comments/stream.get.ts`): `h3@1.15.11` compatible (`createEventStream`, `eventStream.push({ event: 'ping', data: '' })`, `return eventStream.send()` — never `pushComment()`), `Last-Event-ID` reconnect, 8s poll, 20s ping, 50s bounded lifetime, timer cleanup on close | server unit | `pnpm test tests/server/comments-routes.test.ts` | `comments-routes.test.ts` in `12-07` |
| **COMM-01 / D-02, D-03** | `12-06`, `12-07` | Pure `mergeComments` deduplicates immediate `POST` response against SSE echo; `EventSource` gated by `IntersectionObserver` + `document.visibilityState`; static GitHub Pages build renders EN/DE `[data-testid="comments-unavailable"]` with zero `/api/comments` or `/api/auth/me` requests and zero console errors | unit + e2e | `pnpm test tests/unit/comments-client.test.ts && pnpm exec playwright test tests/e2e/phase12.spec.ts` | `comments-client.test.ts` + `phase12.spec.ts` in `12-07` |
| **COMM-02 / D-04, D-05** | `12-01`, `12-05`, `12-07` | Zod v4 `schemas/comment.ts` (excludes untrusted `displayName`; validates `postSlug`, `body`, `honeypot`, `startedAt`, control chars); moderation checks (`isAllowedPostSlug`, `isTooFastSubmission`, max 2 URLs, blocked `javascript:`/`data:`/`vbscript:`, EN/DE word-boundary profanity with false-positive safety) | unit | `pnpm test tests/unit/comment-schema.test.ts tests/server/comments-moderation.test.ts` | Both in `12-07` |
| **COMM-02 / D-04, D-05, D-06** | `12-05`, `12-07` | `POST /api/comments`: `Origin` CSRF (`403`), Auth0 session required (`401`), honeypot silent drop (`202`), atomic Lua dual rate limit (user `sub` + daily-salted HMAC-SHA256 IP hash → `429` + `Retry-After`), moderation (`400`), auto-publish (`201`) storing raw unescaped plain text and stripping `authorSub` | server unit | `pnpm test tests/server/comments-routes.test.ts tests/server/comments-store.test.ts` | Both in `12-07` |
| **COMM-02 / D-06** | `12-03`, `12-07` | Auth0 OIDC PKCE (`server/utils/authSession.ts`, `server/auth/{login,callback,logout,me}.*`): CSPRNG `state` + `S256` PKCE, timing-safe HMAC-SHA256 cookie sign/verify, `HttpOnly; SameSite=Lax; Secure`, safe relative `returnTo`, `https://` avatar sanitization, CSRF logout, `/api/auth/me` never exposes `sub` or tokens | server unit | `pnpm test tests/server/auth-session.test.ts tests/server/auth-routes.test.ts` | Both in `12-07` |
| **COMM-02 / D-04** | `12-06`, `12-07` | Strict plain-text XSS safety (`{{ }}` only, zero `v-html` inside `app/components/comments/`); optional `E2E_LIVE_COMMENTS=1` mocked live Auth0 + XSS + SSE test block | grep + e2e | `test "$(grep -rn 'v-html' app/components/comments/ | wc -l | tr -d ' ')" = "0" && E2E_LIVE_COMMENTS=1 pnpm exec playwright test tests/e2e/phase12.spec.ts` | `phase12.spec.ts` in `12-07` |
| **COMM-02 / D-06** | `12-02`, `12-07` | EN/DE i18n parity for `posts.json`, `comments.json`, `navigation.posts`, and `legal.json` `datenschutz.comments_auth` (`[OWNER TODO]` for Auth0/Okta + Upstash Redis); preserves `global.errors` (14 keys) and `SoundCloud`/`Mixcloud` | unit | `pnpm test tests/unit/posts-i18n.test.ts tests/unit/errorHandling.test.ts tests/unit/audio-embeds.test.ts` | `errorHandling` + `audio-embeds` exist; `posts-i18n.test.ts` in `12-07` |

---

## Plan-to-Wave Execution Map

| Wave | Plans | Focus |
|------|-------|-------|
| 1 | `12-01` (blocking legitimacy gate + tracer), `12-02` | Posts schema/collections/routes/`nuxt.config.ts`/`@upstash/redis`/`.env.example` + EN/DE i18n & legal disclosures |
| 2 | `12-03`, `12-04` | Auth0 OIDC PKCE handlers & `useAuth` + Site-wide `PageBreadcrumb`, Posts Navbar/Footer/Home teaser, `datenschutz.vue` section |
| 3 | `12-05` | Upstash Redis store, atomic Lua dual rate limiter, moderation guardrails, conditional `server/comments/*` (`h3@1.15.11` SSE) |
| 4 | `12-06` | `useComments` (IO + visibility SSE gating), `comments/{AuthBar,Item,Form,Section}.vue`, wire breadcrumb & comments into `posts/[slug].vue` |
| 5 | `12-07` | 10 Vitest unit/server test files, `playwright.config.ts`, `tests/e2e/phase12.spec.ts`, and full CI/build/GitHub Pages gate |

---

## Manual-Only Verifications

| Behavior | Why Manual | Test Instructions |
|----------|------------|-------------------|
| Package legitimacy check for `@upstash/redis` (`T-12-SC`) | Sandbox blocks external npm registry (`403 Forbidden`) | Blocking checkpoint `12-01` Task 1: verify `npmjs.com/package/@upstash/redis` and `npm view @upstash/redis version repository.url scripts.postinstall` before `pnpm add @upstash/redis`. |
| Live Auth0 + Upstash Redis + Vercel SSE across two browser tabs | Requires real Auth0 tenant credentials & Upstash Redis attached to Vercel deployment | On preview deploy with env vars set at Build & Runtime: open `/en/posts/<slug>` in two tabs, sign in via Auth0 in Tab A, post comment, confirm immediate display in Tab A and live SSE delivery in Tab B (~8s), confirm reload persistence, confirm `Last-Event-ID` reconnect after 50s, confirm Redis has no raw IPs and `/api/auth/me` exposes no `sub`. |
| Real GitHub Pages static deploy | Runs in GitHub Actions with `NITRO_PRESET=github_pages` | Confirm `.github/workflows/pages.yml` passes, visit `/en/posts/<slug>` and `/de/posts/<slug>`, verify EN/DE unavailable notice renders with zero 404s or console errors. |
| Pre-publish legal sign-off (`[OWNER TODO: ...]`) | Owner/legal review | Replace `[OWNER TODO: ...]` placeholders in `i18n/locales/{en,de}/legal.json` with confirmed Auth0 (Okta) and Upstash Redis regions, AVV/DPAs, EU-US DPF/SCC safeguards, and retention period prior to launch. |

---

## Validation Sign-Off

- [x] Every requirement (`POST-01`, `COMM-01`, `COMM-02`) and locked decision (`D-01`–`D-07`) maps to plan tasks and `<automated>` checks
- [x] Existing repo invariants guarded (`CONTENT_TYPES`, `importedExcludes`, `global.errors`, `SoundCloud`/`Mixcloud`, `routeRules['/api/**']`, `footer nav` count, `h3@1.15.11` SSE, Phase 11 `USkeleton`)
- [x] Blocking human legitimacy gate placed before `@upstash/redis` install (`12-01` Task 1, `T-12-SC`)
- [ ] All Wave 5 automated gates verified green during execution (`nyquist_compliant` confirmed post-execution)

**Approval:** ready for execution
