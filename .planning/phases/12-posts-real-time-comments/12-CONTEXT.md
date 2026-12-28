# Phase 12: Posts & Real-Time Comments - Context

**Gathered:** 2026-12-28
**Status:** Context locked for Phase 12 planning

<domain>
## Phase Boundary

Phase 12 adds a bilingual Posts section backed by Nuxt Content (`content/{en,de}/posts/`) and a real-time Comments section compatible with Vercel Serverless (persistent store + SSE or managed realtime updates) that degrades gracefully on static GitHub Pages builds, with Zod validation, XSS-safe plain-text rendering, rate limiting, and anti-spam controls. Depends on Phase 11.

</domain>

<decisions>
## Implementation Decisions

### Posts Storage & Routing (POST-01)
- **D-01:** Use Nuxt Content (`content/{en,de}/posts/` → `posts_en`/`posts_de` in `content.config.ts`, kept OUT of `CONTENT_TYPES` and excluded inside `importedExcludes()`) as the Posts source with shared schema conventions, list and detail routes (`/posts`, `/posts/[slug]`), tags, SEO/`hreflang`, and EN/DE fallback parity (reusing existing `noindex, follow` fallback semantics). Link Posts from **Navbar, Footer, and Home** (with `768px /de` chrome↔navbar clearance verified in Playwright E2E). — **Reversibility: reversible**

### Real-Time Comments Architecture (COMM-01)
- **D-02:** Use **Upstash Redis (`@upstash/redis` HTTP/REST) + Nitro SSE** as the Vercel Serverless-compatible persistent store and realtime update channel — lightweight HTTP/REST client, zero DB migrations, native Vercel Marketplace integration, shared rate-limiting + SSE live updates (`createEventStream`, `eventStream.push({ event: 'ping', data: '' })`, `return eventStream.send()` compatible with `h3@1.15.11`), degrading gracefully when Upstash env vars are unset or on static GitHub Pages builds (never assuming persistent raw WebSocket sockets on Vercel Serverless Functions). Include free-tier operating guardrails: 5–10s server poll interval, `IntersectionObserver` + `document.visibilityState` gating, bounded 45–60s stream lifetime with `Last-Event-ID` reconnect, and immediate display of the poster's own `POST` response. — **Reversibility: one-way**
- **D-03:** Conditional Nitro handlers under `server/comments/` and `server/auth/` registered in `nuxt.config.ts` `hooks['nitro:config']` only when `!isGithubPages` and required env vars are present; `runtimeConfig.public.commentsEnabled` + `runtimeConfig.public.authEnabled` gate all client `fetch`/`EventSource` calls so static GitHub Pages builds show a clear EN/DE unavailable/read-only state with zero broken requests or console errors. — **Reversibility: reversible**

### Security, Validation, Moderation & Auth (COMM-02)
- **D-04:** Enforce Zod v4 input validation (`schemas/comment.ts`), plain-text/XSS-safe rendering (Vue mustache `{{ }}` only, never `v-html`), server-side rate limiting (per-user `sub` + daily-salted HMAC-SHA256 IP hash), `Origin` CSRF check, build-time `postSlugs` allowlist, honeypot/anti-spam controls, profanity/link guardrails, and EN/DE UI feedback on all comment endpoints and forms. — **Reversibility: reversible**
- **D-05:** **Auto-publish moderation** — authenticated comments go live immediately for real-time UX after passing Zod validation, server-side rate limiting, honeypot, and profanity/link guardrails. — **Reversibility: reversible**
- **D-06:** **Authentication — Auth0 OAuth** — Auth0 OIDC Authorization Code + PKCE with HMAC-signed `HttpOnly; SameSite=Lax; Secure` session cookie (zero password storage, zero user DB; stores `sub`, display name, and optional sanitized avatar URL). **Public read** of comments; **Auth0 login required to post** (`server/auth/login.get.ts`, `callback.get.ts`, `logout.post.ts`, `me.get.ts`; env vars `NUXT_PRIVATE_AUTH0_DOMAIN`, `NUXT_PRIVATE_AUTH0_CLIENT_ID`, `NUXT_PRIVATE_AUTH0_CLIENT_SECRET`, `NUXT_PRIVATE_AUTH0_SESSION_SECRET`, `NUXT_PUBLIC_SITE_URL`). Add Auth0/Okta + Upstash Redis `[OWNER TODO]` disclosures in `i18n/locales/{en,de}/legal.json`. — **Reversibility: one-way**

### Navigation & Breadcrumbs
- **D-07:** **Site-Wide Breadcrumbs** — Reusable `<UBreadcrumb>` component/composable across **all subpages site-wide** (Posts list & detail, Experience, Works, Writing, About, CV, Contact, Legal — consistent with `app/components/project/Detail.vue`, localized EN/DE, `print:hidden` on print CV). — **Reversibility: reversible**

### the agent's Discretion
- Exact Upstash Redis key schema, TTL/retention policy, and tuned free-tier SSE poll/heartbeat/lifetime values within D-02 guardrails
- Exact profanity/link guardrail rules and per-user / per-IP rate-limit thresholds
- Exact Auth0 session cookie TTL and logout flow (`returnTo` safe relative path validation)
- Visual layout/component composition of Posts list, Post detail, Comments section, and Auth0 login/logout bar matching existing portfolio design tokens

### Folded Todos
None.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` Phase 12 — goal, dependencies, success criteria (`POST-01`, `COMM-01`, `COMM-02`)
- `.planning/REQUIREMENTS.md` `POST-01`, `COMM-01`, `COMM-02`
- `nuxt.config.ts` — Vercel / GitHub Pages build configuration and `nitro.prerender`
- `server/api/` — existing Nitro API handler patterns and rate-limiting conventions
- `server/assistant/chat.ts` — existing server validation, rate-limiting, and graceful degradation pattern

</canonical_refs>
