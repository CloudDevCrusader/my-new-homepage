---
phase: quick-261221-5ap
plan: 01
subsystem: infra
tags: [github-pages, github-actions, nuxt, nitro, ufo, documentation, deployment]
requires: []
provides:
  - Dedicated GitHub Pages static deployment workflow (.github/workflows/pages.yml)
  - Base-URL-aware Nuxt 4 & Nitro github_pages configuration and relative HTML redirects
  - Reusable prefixBaseUrl helper and useAssetPath composable wired across CV PDF, llms*.txt, and /notion/* consumers
  - Codebase-verified README.md and complete .env.example covering GitHub Pages and Vercel deployments
affects:
  - nuxt.config.ts
  - .github/workflows/pages.yml
  - public/index.html
  - public/cv/index.html
  - app/composables/useAssetPath.ts
  - README.md
  - .env.example
tech-stack:
  added: []
  patterns:
    - Conditional Nitro github_pages subfolder indexing (autoSubfolderIndex) with subpath robots.txt disable
    - Base-URL-aware static asset prefixing via ufo joinURL (useAssetPath composable)
    - Official GitHub Pages OIDC deployment (configure-pages@v5, upload-pages-artifact@v3, deploy-pages@v4)
key-files:
  created:
    - .github/workflows/pages.yml
    - app/composables/useAssetPath.ts
  modified:
    - nuxt.config.ts
    - public/index.html
    - public/cv/index.html
    - app/components/home/CTA.vue
    - app/pages/cv.vue
    - app/components/AssistantDrawer.vue
    - app/components/mdc/ProseImg.vue
    - app/components/experience/TimelineItem.vue
    - app/components/project/ImportedList.vue
    - app/components/project/Detail.vue
    - .env.example
    - README.md
key-decisions:
  - "Disabled @nuxt/robots robotsTxt generation only when NUXT_APP_BASE_URL is non-root (!== '/') so subpath GitHub Pages deploys avoid module errors while root deploys keep robots.txt intact"
  - "Kept Nitro prerender.ignore unset (removed '/') because Nitro's ignore list matches by prefix and ignoring '/' suppressed prerendering of all routes while public/index.html is already preserved naturally"
  - "Excluded server-only API keys (NUXT_PRIVATE_RESEND_API_KEY, NUXT_PRIVATE_AI_API_KEY) from .github/workflows/pages.yml so static GitHub Pages builds ship zero secrets and automatically activate graceful fallbacks"
patterns-established:
  - "useAssetPath() / prefixBaseUrl() prefixes single-slash root-relative public/ paths with runtimeConfig.app.baseURL while ignoring external and protocol-relative (//) URLs and avoiding double-prefixing"
requirements-completed:
  - QUICK-261221-5AP
status: complete
duration: 8min
completed: 2026-12-21
commits: 3
plan_head_before: ad8588a422b8f7f2abb2b305cc39832586daeb1b
plan_head_after: 1946c1b3465cf5635f6d9f219257122ac1c0e054
actuals:
  tokens: 7016
  tasks: 3
  commits: 3
---

# Quick Task 261221-5ap: GitHub Pages Deployment & README Rework Summary

**GitHub Pages static deployment workflow (`NITRO_PRESET=github_pages`, automatic `base_path` handling), base-URL-aware static asset resolution (`useAssetPath`), and comprehensive dual-deployment `README.md` + `.env.example`.**

## Performance

- **Duration:** 8 min (`2026-12-21T02:53:35Z` → `2026-12-21T03:01:24Z`)
- **Tasks:** 3 / 3 completed
- **Commits:** 3 atomic commits (`562d2ee`, `e33e391`, `1946c1b`)
- **Files modified/created:** 14 total (2 created, 12 modified)

## Accomplishments

- **GitHub Pages CI/CD Workflow (`.github/workflows/pages.yml`)**: Added a dedicated workflow triggered on `push` to `main` and `workflow_dispatch`, using least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`), `pages` concurrency control (`cancel-in-progress: false`), Node 24 + `pnpm install --frozen-lockfile`, `actions/configure-pages@v5`, artifact assertions (`.nojekyll`, `index.html`, `404.html`, `en/index.html`, `de/index.html`, `llms.txt`, `llms-full.txt`), `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`. Left `.github/workflows/deploy.yml` (Vercel CI) completely untouched.
- **Subpath & Custom-Domain Nuxt Config (`nuxt.config.ts`, `public/index.html`, `public/cv/index.html`)**: Wired `app.baseURL` (`NUXT_APP_BASE_URL || '/'`), `site.url` / `i18n.baseUrl` (`NUXT_PUBLIC_SITE_URL || 'https://markuswagner.cloud'`), conditional `nitro.prerender.autoSubfolderIndex: isGithubPages`, conditional `robots: hasSubpathBase ? { robotsTxt: false } : undefined`, and relative HTML redirects (`./en` and `../en/cv`).
- **Base-URL-Aware Public Assets (`app/composables/useAssetPath.ts` + 7 consumers)**: Added `prefixBaseUrl` / `useAssetPath` using `ufo` `joinURL` (rejecting protocol-relative `//` and external schemes, preserving existing allowlists, and preventing double-prefixing) and wired it into `CTA.vue`, `cv.vue`, `AssistantDrawer.vue`, `ProseImg.vue`, `TimelineItem.vue`, `ImportedList.vue`, and `Detail.vue`.
- **Documentation & Env Template (`.env.example`, `README.md`)**: Documented all optional Resend, AI assistant, and build-time URL env vars in `.env.example`, and reworked `README.md` with verified tech stack, features, flattened repo layout, complete `package.json` scripts table, env vars table, GitHub Pages setup + static-vs-server feature matrix, Vercel deploy instructions, and testing/quality gates.

## Task Commits

1. **Task 1 (tracer): Configure Nuxt 4, static redirects, and dedicated GitHub Pages workflow** — `562d2ee` (`feat(quick-261221-5ap): add GitHub Pages workflow and base-URL-aware Nuxt config`)
2. **Task 2: Make public static asset links base-URL-aware for subpath GitHub Pages hosting** — `e33e391` (`feat(quick-261221-5ap): make static public asset links base-URL-aware`)
3. **Task 3: Align .env.example and rework README.md with verified codebase & dual deployment docs** — `1946c1b` (`docs(quick-261221-5ap): rework README.md and align .env.example`)

## Verification Results

- **GitHub Pages subpath build** (`NITRO_PRESET=github_pages NUXT_APP_BASE_URL=/my-new-homepage/ NUXT_PUBLIC_SITE_URL=https://clouddevcrusader.github.io pnpm generate` under Node 24): Passed — emitted `.output/public/.nojekyll`, `index.html` (`url=./en`), `404.html`, `en/index.html`, `de/index.html`, `en/cv/index.html`, `llms.txt`, `llms-full.txt`, and verified `/my-new-homepage/_nuxt/`, `/my-new-homepage/cv/markus-wagner-cv-en.pdf`, and `/my-new-homepage/notion/` URLs.
- **Standard root build & Phase 6 gate** (`pnpm generate && bash scripts/check-phase6.sh`): Passed with zero regressions.
- **Typecheck & unit tests** (`pnpm typecheck && pnpm test`): Passed (all 21 Vitest test files green, 0 TS errors).
- **ESLint**: Passed with 0 errors across all modified and tracked files (`eslint --ignore-pattern 'tests/e2e/tmp-double.spec.ts' .`). Pre-existing untracked `tests/e2e/tmp-double.spec.ts` (out of scope per task constraints) has 4 formatting errors and was left untouched.
- **Working-tree hygiene**: Verified via `git status --short` that pre-existing uncommitted files (`app/app.vue`, `app/plugins/aos-refresh.client.ts`, `.python-version`, `pyproject.toml`, `src/`, `uv.lock`, `tests/e2e/tmp-double.spec.ts`, `.planning/quick/261218-tvb-*`) remain completely untouched and unstaged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Disabled `@nuxt/robots` `robotsTxt` generation on subpath base URLs**
- **Found during:** Task 1 (tracer build)
- **Issue:** Running `nuxt generate` with `NUXT_APP_BASE_URL=/my-new-homepage/` triggered a `@nuxt/robots` error: `You are not allowed to generate a robots.txt with a base URL, please set { robots: { robotsTxt: false } } in your nuxt.config.`
- **Fix:** Added `robots: hasSubpathBase ? { robotsTxt: false } : undefined` in `nuxt.config.ts`, keeping `robots.txt` enabled for root (`/`) builds and clean for subpath GitHub Pages builds.
- **Files modified:** `nuxt.config.ts`
- **Commit:** `562d2ee`

**2. [Rule 1 - Bug] Omitted `nitro.prerender.ignore: ['/']` after tracer verification**
- **Found during:** Task 1 (tracer build)
- **Issue:** Adding `ignore: ['/']` under `nitro.prerender` matched all routes starting with `/` (Nitro evaluates `ignore` entries as route prefixes), causing `/en`, `/de`, and `/404.html` to be skipped. Removing `ignore` prerendered all 153 routes while preserving `public/index.html` (`url=./en`) cleanly.
- **Fix:** Removed `ignore` from `nitro.prerender` and verified `.output/public/index.html` retains `url=./en` alongside `en/index.html`, `de/index.html`, and `404.html`.
- **Files modified:** `nuxt.config.ts`
- **Commit:** `562d2ee`

## Known Stubs

None.

## Deferred / Out-of-Scope Notes

- Pre-existing untracked `tests/e2e/tmp-double.spec.ts` triggers 4 ESLint formatting errors when running unfiltered `pnpm lint`; intentionally left untouched per task scope boundary.

## Self-Check: PASSED

- All 14 created/modified files verified present on disk.
- All 3 task commits (`562d2ee`, `e33e391`, `1946c1b`) verified as ancestors of `HEAD` (`1946c1b3465cf5635f6d9f219257122ac1c0e054`).
- No unrelated files staged or modified; planning docs left uncommitted for orchestrator Step 8.
