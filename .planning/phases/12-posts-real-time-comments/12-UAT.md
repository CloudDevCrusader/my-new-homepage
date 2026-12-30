---
status: testing
phase: 12-posts-real-time-comments
source:
  - 12-01-SUMMARY.md
  - 12-02-SUMMARY.md
  - 12-03-SUMMARY.md
  - 12-04-SUMMARY.md
  - 12-05-SUMMARY.md
  - 12-06-SUMMARY.md
  - 12-07-SUMMARY.md
started: "2026-12-28T13:19:00.000Z"
updated: "2026-12-28T15:20:19.000Z"
---

## Current Test

number: 3
name: Site-Wide Breadcrumbs & Responsive Layout (Desktop, 768px Tablet, 375px Mobile & Print CV)
expected: |
  Breadcrumb trails (`Home › ...` / `Start › ...`) appear cleanly across subpages (`/posts`, `/posts/[slug]`, `/works`, `/works/[slug]`, `/writing`, `/experience`, `/about`, `/cv`, `/contact`, `/impressum`, `/datenschutz`), wrap cleanly on mobile without horizontal overflow, never collide with the navbar/chrome at 768px `/de`, and are hidden in Print preview on `/en/cv`.
awaiting: user response

## Tests

### 1. Bilingual Posts List, Tag Filtering & Home/Nav Discovery
expected: Navigating to `/en` and `/de` shows "Posts" / "Beiträge" in the Navbar and Footer plus the latest-posts teaser on the Home page. Clicking through to `/en/posts` and `/de/posts` displays both posts with cards, dates, and tag filter chips; clicking a tag filters the grid and clicking "All" / "Alle" restores it. German copy reads naturally.
result: pass

### 2. Post Detail Page, Bilingual Fallback & Content Search
expected: Opening `/en/posts/bilingual-static-portfolios-with-nuxt-content` and `/de/posts/bilingual-static-portfolios-with-nuxt-content` shows clean prose with a single heading, tags, and a working "Back to Posts" link. Opening `/de/posts/building-reliable-serverless-comments` shows the English fallback notice banner. Searching for a post title in the search / command palette (`Cmd/Ctrl+K`) finds and opens the post.
result: pass

### 3. Site-Wide Breadcrumbs & Responsive Layout (Desktop, 768px Tablet, 375px Mobile & Print CV)
expected: Breadcrumb trails (`Home › ...` / `Start › ...`) appear cleanly across subpages (`/posts`, `/posts/[slug]`, `/works`, `/works/[slug]`, `/writing`, `/experience`, `/about`, `/cv`, `/contact`, `/impressum`, `/datenschutz`), wrap cleanly on mobile without horizontal overflow, never collide with the navbar/chrome at 768px `/de`, and are hidden in Print preview on `/en/cv`.
result: [pending]

### 4. Static / Unconfigured Comments Graceful Degradation
expected: On a static or unconfigured build (no Upstash/Auth0 env vars), post detail pages display the localized "Comments unavailable" info notice cleanly with no stuck loading skeletons and zero console or failed network errors in DevTools.
result: [pending]

### 5. Live Comments Flow: Auth0 Sign-In, Auto-Publish, Real-Time SSE & Moderation
expected: On a live-configured deployment/dev server (Upstash Redis + Auth0 env vars set): public comments load without signing in; signing in via Auth0 shows your name/avatar; posting a comment displays it immediately as plain text (HTML tags like `<b>test</b>` render literally); a second tab receives the new comment live via SSE; profanity/excess links/rapid submit return localized error alerts; signing out clears the session. (Reply `blocked` or `skip` if live Auth0/Upstash credentials are not provisioned yet.)
result: [pending]

### 6. Privacy Policy (`Datenschutz`) Auth0 & Upstash Redis Disclosures
expected: Visiting `/en/datenschutz` and `/de/datenschutz` shows section 5 covering Auth0 (Okta) and Upstash Redis (with the `[OWNER TODO]` legal sign-off checklist) between Contact Processing (4) and External Links (6, with SoundCloud/Mixcloud preserved) and Your Rights (7).
result: [pending]

### 7. Posts collections isolation, EN/DE i18n parity, conditional nuxt.config.ts hooks, Zod v4 schema & client dedupe unit tests (5/5 files, 24/24 pass)
expected: Posts collections isolation, EN/DE i18n parity, conditional nuxt.config.ts hooks, Zod v4 schema & client dedupe unit tests (5/5 files, 24/24 pass)
result: pass
source: automated
coverage_id: D1

### 8. Auth0 PKCE session/routes, Upstash Redis store, atomic Lua dual rate limiter, EN/DE moderation & GET/POST/SSE server tests (5/5 files, 38/38 pass)
expected: Auth0 PKCE session/routes, Upstash Redis store, atomic Lua dual rate limiter, EN/DE moderation & GET/POST/SSE server tests (5/5 files, 38/38 pass)
result: pass
source: automated
coverage_id: D2

### 9. Playwright E2E phase12.spec.ts + navigation-and-i18n, portfolio, and catalog-seo-a11y regression specs across desktop, mobile, reduced-motion, and no-js
expected: Playwright E2E phase12.spec.ts + navigation-and-i18n, portfolio, and catalog-seo-a11y regression specs across desktop, mobile, reduced-motion, and no-js
result: pass
source: automated
coverage_id: D3

### 10. Full CI gate: pnpm lint, pnpm typecheck, pnpm test (47/47, 338/338), pnpm infra:test (3/3, 18/18), pnpm generate (150 routes), and NITRO_PRESET=github_pages pnpm generate (150 routes, zero .output/public/api)
expected: Full CI gate: pnpm lint, pnpm typecheck, pnpm test (47/47, 338/338), pnpm infra:test (3/3, 18/18), pnpm generate (150 routes), and NITRO_PRESET=github_pages pnpm generate (150 routes, zero .output/public/api)
result: pass
source: automated
coverage_id: D4

## Summary

total: 10
passed: 6
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps

[none yet]

## Deferred Follow-Ups

- test: 2
  idea: "search a new command for search"
  deferred_at: 2026-12-28
