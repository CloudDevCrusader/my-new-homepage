# External Integrations

**Analysis Date:** 2026-12-06

## APIs & External Services

**Email Delivery:**
- Resend - Email service for contact form submissions
  - SDK/Client: `resend` (6.39.0, `my-canvas/package.json`)
  - Auth: `NUXT_PRIVATE_RESEND_API_KEY` (environment variable)
  - Endpoint: `POST /api/emails/send` (`my-canvas/server/emails/send.ts`)
  - Usage: Receives contact form data and sends to configured recipient

**Analytics & Monitoring:**
- Vercel Analytics - Performance and usage metrics
  - Package: `@vercel/analytics` (2.0.1, markuswagner.cloud)
  - Module: `@vercel/analytics/nuxt`
  - Tracking: Automatically sends user interaction events

- Vercel Speed Insights - Real-world performance metrics
  - Package: `@vercel/speed-insights` (2.1.1, markuswagner.cloud)
  - Module: `@vercel/speed-insights/nuxt`
  - Tracking: Collects Core Web Vitals data

**Git Integration:**
- GitHub - Source control and Nuxt Studio CMS backing
  - Used for: Repository hosting and CMS content storage
  - Studio Configuration: `my-canvas/nuxt.config.ts` line 103-108
  - Studio Repo: owner: `HugoRCD`, repo: `canvas`, branch: `main`
  - Auth: `STUDIO_GITHUB_CLIENT_ID`, `STUDIO_GITHUB_CLIENT_SECRET` (env vars, see `.env.example`)

**CMS & Content Management:**
- Nuxt Studio - Headless CMS for content editing
  - Package: `nuxt-studio` (1.8.2)
  - Admin route: `/admin`
  - GitHub backing for versioning
  - Both applications support Studio integration

## Data Storage

**Databases:**
- SQLite (via better-sqlite3)
  - Package: `better-sqlite3` (12.11.1, `my-canvas` only)
  - File-based local database
  - Used for: Persistent data storage (portfolio/canvas app)
  - No external database service required

**File Storage:**
- Local filesystem only
  - Markdown files stored in `my-canvas/content/[locale]/` and `my-canvas/content/[locale]/articles/`
  - Portfolio source: `notion-export/` directory

**Static Content:**
- @nuxt/content (3.17.0) - File-based markdown/JSON storage
  - Location: `my-canvas/content/`
  - Supports: Multilingual content (en, fr)
  - Fetched via Nuxt Content API

## Caching

**Browser/CDN Caching:**
- Vercel Edge caching (inferred from deployment)
- Nuxt prerendering configured in `my-canvas/nuxt.config.ts`:
  - Routes: `/en`, `/fr`
  - `autoSubfolderIndex: false`
  - `crawlLinks: true`

**Data Fetching:**
- No explicit Redis/Memcached detected
- Nitro layer caching available via `defineCachedEventHandler` and `defineCachedFunction`

## Authentication & Identity

**Auth Provider:**
- GitHub OAuth (for Nuxt Studio CMS only)
  - Implementation: GitHub OAuth flow for Studio admin access
  - Env vars required: `STUDIO_GITHUB_CLIENT_ID`, `STUDIO_GITHUB_CLIENT_SECRET`
  - Public users: No auth required (public portfolio sites)

**Session Management:**
- None required for public sites
- Studio admin access controlled by GitHub identity

## Monitoring & Observability

**Error Tracking:**
- Not detected - No explicit error tracking service (Sentry, Rollbar, etc.)
- Vercel platform provides built-in error reporting

**Logs:**
- Application logs: stdout/stderr (Nuxt default)
- Server logs: Captured by Nitro runtime
- Production logs: Vercel platform logs

**Performance Tracking:**
- Vercel Speed Insights (real user metrics)
- Vercel Analytics (page views, interaction tracking)

## CI/CD & Deployment

**Hosting:**
- Vercel (inferred from @vercel analytics packages and integration patterns)
- Nuxt 4 SSR support with Node.js runtime

**CI Pipeline:**
- GitHub Actions (likely, based on GitHub repo usage)
- Not detected in repo root (no .github/workflows present, except template in my-canvas)
- Builds triggered on push/PR to main branch (standard Vercel integration)

**Build & Deploy:**
- Vercel auto-deploys on git push
- Build command: `nuxt build` (from package.json scripts)
- Output: `.output/server/index.mjs` for server-side rendering

## Environment Configuration

**Required Environment Variables (my-canvas):**
- `NUXT_PRIVATE_RESEND_API_KEY` - Resend email API key (required for `/api/emails/send`)

**Required Environment Variables (Nuxt Studio):**
- `STUDIO_GITHUB_CLIENT_ID` - GitHub OAuth client ID
- `STUDIO_GITHUB_CLIENT_SECRET` - GitHub OAuth client secret

**Optional Environment Variables:**
- `NUXT_NO_SSR` - Disable server-side rendering (Nuxt default)
- `NUXT_COMPONENT_ISLANDS` - Enable component islands hydration

**Env File Location:**
- `.env.example` present in `my-canvas/` for reference
- Actual `.env` file (not committed) contains secrets
- **Note:** `.env*` files are excluded from version control

## Webhooks & Callbacks

**Incoming Webhooks:**
- Not detected

**Outgoing Callbacks:**
- Resend email sending via `POST /api/emails/send` endpoint
  - Handler: `my-canvas/server/emails/send.ts`
  - Triggered by: Contact form submission
  - Receives: `email`, `subject`, `message`, `phone`, `fullname`
  - Sends to: `contact@hrcd.fr` via Resend

## Content APIs

**Nuxt Studio API:**
- Preview API: `https://api.nuxt.studio` (configured in `my-canvas/nuxt.config.ts`, line 51)
- Dev mode: `true` (enables local preview)
- Branch: `main` (synced with GitHub repo)

**Nuxt Content API:**
- File-based JSON/markdown parsing
- Mounted at `/content/` route (implicit)
- Multi-locale support via `content/[locale]/` structure

## Third-Party Scripts

**Google Analytics / Tracking:**
- Vercel Analytics handles tracking (no manual Google Analytics setup detected)

**Font Loading:**
- @nuxt/fonts (if used, not explicitly listed but pattern available)
- Fallback: System fonts via Tailwind

**Icon Loading:**
- Iconify CDN (remote icon serving)
- Lucide icons via @iconify-json/lucide
- Simple Icons via @iconify-json/simple-icons
- Custom icons from `my-canvas/app/assets/icons/`

## API Rate Limiting

**Resend:**
- No explicit rate limiting configured in code
- Relies on Resend's default API quotas (verify in Resend dashboard)

## Security & Secrets Management

**Secret Storage:**
- Environment variables via `.env` (development) and Vercel environment (production)
- Secrets listed in `my-canvas/.env.example`:
  - `NUXT_PRIVATE_RESEND_API_KEY`
  - `STUDIO_GITHUB_CLIENT_ID`
  - `STUDIO_GITHUB_CLIENT_SECRET`

**Key Naming Convention:**
- `NUXT_PRIVATE_*` - Server-only secrets (not exposed to client)
- `STUDIO_*` - Nuxt Studio-specific configuration

---

*Integration audit: 2026-12-06*
