# Nitro HTTP Caching Design

Date: 2026-12-23
Size: Small change

## Intent & Why

Improve repeat-visit caching for static assets (fonts, images, stylesheets, CV PDFs, and hashed bundles) using Nitro HTTP `Cache-Control` headers via `routeRules` instead of adding a PWA service worker. Most visitors are not offline/installed-app users, so HTTP caching gives the caching win without service-worker overhead, stale-HTML deploy risks, or extra dependencies.

## Goals, Non-Goals, Anti-Goals

- **Goals**
  - Configure `routeRules` in `nuxt.config.ts` with appropriate `Cache-Control` headers for static asset prefixes (`/_nuxt/**`, `/fonts/**`, `/css/**`, `/_ipx/**`, `/notion/**`, `/assets/**`, `/cv/**`).
  - Explicitly prevent caching on dynamic API endpoints (`/api/**` → `no-store`).
  - Keep both deployment targets working: Vercel (`vercel build` / `nuxt build`, where Nitro emits edge header rules) and GitHub Pages (`NITRO_PRESET=github_pages pnpm generate`).
  - Verify the configured headers via unit/integration tests and a local build/preview header check.
- **Non-Goals**
  - Installing `@vite-pwa/nuxt`, registering a service worker, or adding offline/install UX.
  - Modifying `public/site.webmanifest` or favicon assets.
  - Adding aggressive browser `max-age` caching to prerendered HTML routes (`/en/**`, `/de/**`).
- **Anti-Goals**
  - Using `immutable` on unhashed static asset paths (`/fonts/**`, `/notion/**`, `/assets/**`, `/_ipx/**`, `/cv/**`), which could trap stale files in visitor browsers after an update.
  - Caching `/api/flags`, `/api/assistant`, or `/api/emails/send`.

## Constraints

- Nuxt 4.7 (`nuxt.config.ts`) targeting both Vercel (`nuxt build`) and static GitHub Pages (`NITRO_PRESET=github_pages pnpm generate` with `NUXT_APP_BASE_URL`).
- GitHub Pages does not honor custom HTTP headers; `routeRules` headers apply on Vercel and Node (`nuxt preview` / `nuxt start`) and must not break static generation.
- `nuxt.config.ts` must pass `pnpm lint` (`@nuxt/eslint` stylistic rules) and `pnpm typecheck`.

## Approaches Considered

1. **HTTP `Cache-Control` headers via Nitro `routeRules` (Selected)**
   - Configure cache headers per static asset prefix in `nuxt.config.ts` with zero new dependencies and zero service-worker lifecycle complexity.
   - Trade-off: No offline reading or installability, and headers only take effect on Vercel / Node servers (not GitHub Pages).
2. **Lightweight `@vite-pwa/nuxt` with runtime caching only**
   - Rejected: Adds a new dependency, service-worker boot cost, and dual-deploy lifecycle maintenance when the goal is purely better caching.
3. **Leave Vercel default caching untouched**
   - Rejected: Unhashed static assets (`fonts/`, `notion/`, `assets/`, `_ipx/`, `cv/`) currently revalidate on every visit (`max-age=0`).

## Design

Add top-level `routeRules` in `nuxt.config.ts`:

| Pattern | `Cache-Control` | Rationale |
|---|---|---|
| `/_nuxt/**` | `public, max-age=31536000, immutable` | Content-hashed Vite/Rolldown JS/CSS bundles |
| `/fonts/**` | `public, max-age=2592000, stale-while-revalidate=86400` | Self-hosted `.woff2` fonts (30d fresh, 1d SWR; unhashed filenames) |
| `/css/**` | `public, max-age=86400, stale-while-revalidate=604800` | Self-hosted `nuxt-google-fonts.css` (1d fresh, 7d SWR) |
| `/_ipx/**` | `public, max-age=604800, stale-while-revalidate=2592000` | IPX-optimized responsive WebP thumbnails (7d fresh, 30d SWR) |
| `/notion/**` | `public, max-age=604800, stale-while-revalidate=2592000` | Notion-imported project/article media (7d fresh, 30d SWR) |
| `/assets/**` | `public, max-age=604800, stale-while-revalidate=2592000` | Profile photo and signature SVGs (7d fresh, 30d SWR) |
| `/cv/**` | `public, max-age=3600, stale-while-revalidate=86400` | Generated CV PDFs (1h fresh, 1d SWR so CV updates appear quickly) |
| `/api/**` | `no-store` | Dynamic endpoints (`/api/flags`, `/api/assistant`, `/api/emails/send`) |

HTML routes (`/en/**`, `/de/**`) keep default revalidation (`max-age=0, must-revalidate` on Vercel) so deploys never serve stale HTML referencing removed `_nuxt/` chunks.

## Left to the Builder

- Exact test placement and assertions (e.g., verifying `routeRules` config and/or Nitro build output headers on `nuxt build` / `nuxt generate`).
- Checking `.vercel/output/config.json` or `nuxt preview` response headers during verification.
