---
phase: 12-posts-real-time-comments
plan: 04
subsystem: content
tags: [nuxt, vue, breadcrumbs, navigation, posts, i18n, legal]

# Dependency graph
requires:
  - phase: 12-01
    provides: [bilingual posts collections, usePosts composable, and posts routes]
  - phase: 12-02
    provides: [posts and navigation i18n plus datenschutz.comments_auth disclosures]
provides:
  - Reusable localized site-wide PageBreadcrumb component and subpage rollout
  - Posts discoverability from Navbar data, Footer, and a Home latest-posts teaser
  - Datenschutz rendering for the Auth0/Okta and Upstash Redis comments_auth section
affects: [12-05, 12-06, 12-07]

# Actuals (#2632)
actuals:
  tokens: 2622
  tasks: 3
  commits: 4
  plan_head_before: 750f1069b9e9b94c1dd42c12c392983228fcc5fc
  plan_head_after: 8511ce667b9aa950b5ef63d3d8814454b902da39

# Tech tracking
tech-stack:
  added: []
  patterns: [shared localized breadcrumb wrapper, Phase 11 home-teaser skeleton contract, legal disclosure rendering]

key-files:
  created:
    - app/components/layout/PageBreadcrumb.vue
    - app/components/home/Posts.vue
  modified:
    - app/components/project/Detail.vue
    - app/pages/posts/index.vue
    - app/utils/useNavigation.ts
    - app/components/layout/Footer.vue
    - app/components/content/Home.vue
    - app/pages/works/index.vue
    - app/pages/writing/index.vue
    - app/pages/experience.vue
    - app/components/content/About.vue
    - app/pages/cv.vue
    - app/components/content/Contact.vue
    - app/pages/impressum.vue
    - app/pages/datenschutz.vue

key-decisions:
  - "PageBreadcrumb prepends the localized Home root and lucide:home item; callers pass only parent/current segments."
  - "HomePosts uses queryPosts(locale.value), limits the teaser to three rows, uses a ul list, and follows the Phase 11 skeleton contract."
  - "Navbar.vue required no edit because its default isActive branch already handles /posts and labels remain hidden below lg."
  - "Datenschutz renders the existing comments_auth keys as section 5 between contact_processing and external_links."

patterns-established:
  - "Reusable breadcrumb wrapper with localized Home root, mobile wrapping, and optional print hiding"
  - "Home teaser loading states follow the Phase 11 USkeleton accessibility, reduced-motion, and print contract"

requirements-completed: [POST-01]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Reusable localized PageBreadcrumb rolled out across project details, Posts index, and all eight remaining subpages, with CV print hiding"
    requirement: "POST-01"
    verification:
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
      - kind: other
        ref: "pnpm generate (150 routes prerendered)"
        status: pass
    human_judgment: true
    rationale: "Localized visual trails and 375px wrapping require browser review; source assertions, lint, typecheck, and static generation pass."
  - id: D2
    description: "Posts discoverability from Navbar data, the single Footer nav, and a latest-three HomePosts teaser with Phase 11 skeleton"
    requirement: "POST-01"
    verification:
      - kind: other
        ref: "pnpm test (276 tests passed)"
        status: pass
      - kind: other
        ref: "pnpm generate (150 routes prerendered)"
        status: pass
    human_judgment: true
    rationale: "Navbar width at 375px/768px and skeleton/teaser visuals require browser verification; automated checks and prerendering pass."
  - id: D3
    description: "Datenschutz renders Auth0/Okta and Upstash Redis comments_auth disclosures as section 5 with owner TODO and preserved external links"
    verification:
      - kind: other
        ref: "pnpm generate (150 routes prerendered)"
        status: pass
      - kind: other
        ref: "Datenschutz section-order and locale invariant checks"
        status: pass
    human_judgment: true
    rationale: "Legal wording and [OWNER TODO] items require owner legal review; rendering and preservation checks pass."

# Metrics
duration: 3min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 04: Site-wide Breadcrumbs and Posts Discovery Summary

**Reusable localized breadcrumbs across the portfolio, Posts links on Navbar/Footer/Home with a latest-posts teaser, and Auth0/Upstash legal disclosures**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-28T03:55:02Z
- **Completed:** 2026-12-28T03:58:14Z
- **Tasks:** 3 completed, plus one verification fix commit
- **Files modified:** 15 production files, plus SUMMARY and planning metadata

## Accomplishments

- Created `PageBreadcrumb.vue` with an automatic localized Home root, mobile wrapping, and optional print hiding; refactored `project/Detail.vue` and rolled the component out to `posts/index.vue` and all eight remaining subpages, including `print:hidden` on CV.
- Added the Posts navigation entry and Footer link, and created `home/Posts.vue` with the latest three posts, dates, up to two tags, a Phase 11 skeleton, and a localized see-all CTA wired into `Home.vue`.
- Rendered the existing `datenschutz.comments_auth` Auth0/Okta and Upstash Redis disclosures as section 5, preserving `external_links`, SoundCloud, Mixcloud, and the section 7 rights content.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create `PageBreadcrumb.vue` and refactor `Detail.vue` + `posts/index.vue`** — `02dc344` (feat)
2. **Task 2: Link Posts from Navbar, Footer, and new Home teaser** — `bfb3af5` (feat)
3. **Task 3: Roll out breadcrumbs and render `comments_auth` legal section** — `8cabac9` (feat)
4. **Verification fix: correct HomePosts post slug paths** — `8511ce6` (fix)

**Plan metadata:** this SUMMARY commit

_Note: The Task 2 follow-up fix was committed separately after static generation caught the slug-path error; earlier commits were not rewritten._

## Files Created/Modified

- `app/components/layout/PageBreadcrumb.vue` - Reusable localized breadcrumb with Home root, wrapping, and print hiding
- `app/components/home/Posts.vue` - Latest-three Home teaser with Phase 11 skeleton and post links
- `app/components/project/Detail.vue` - Uses the shared breadcrumb while preserving detail layout
- `app/pages/posts/index.vue` - Adds Home › Posts breadcrumb
- `app/utils/useNavigation.ts` - Adds the Posts navigation key and entry
- `app/components/layout/Footer.vue` - Adds Posts inside the existing single nav
- `app/components/content/Home.vue` - Inserts the HomePosts section between Projects and LiveSets
- `app/pages/works/index.vue` - Adds Home › Works breadcrumb
- `app/pages/writing/index.vue` - Adds Home › Writing breadcrumb
- `app/pages/experience.vue` - Adds Home › Experience breadcrumb
- `app/components/content/About.vue` - Adds Home › About breadcrumb
- `app/pages/cv.vue` - Adds print-hidden Home › CV breadcrumb above the screen toolbar
- `app/components/content/Contact.vue` - Adds Home › Contact breadcrumb
- `app/pages/impressum.vue` - Adds Home › Legal Notice breadcrumb
- `app/pages/datenschutz.vue` - Adds breadcrumb and the comments_auth legal section
- `.planning/WINDOWS.md` - Planning metadata recording the verified HomePosts deviation as fixed

## Decisions Made

- The shared breadcrumb owns the localized Home root so callers supply only parent/current segments.
- `HomePosts` uses `queryPosts(locale.value)`, limits results to three, uses `<ul>` rather than `<ol>`, and preserves the Phase 11 skeleton accessibility contract.
- `Navbar.vue` was intentionally left unchanged: its default active-route branch already matches `/posts`, and its existing responsive label classes preserve compact chrome.
- The legal section reuses the Plan 12-02 `comments_auth` copy rather than duplicating translation strings.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] HomePosts passed a post object to `slugOf`**
- **Found during:** Plan-level `pnpm generate` verification after Task 2
- **Issue:** `/en` and `/de` prerendering failed with `path.split is not a function` because the template called `slugOf(post)` while the function expected a path string.
- **Fix:** Changed the call to `slugOf(post.path)` and committed the correction separately without rewriting earlier work.
- **Files modified:** `app/components/home/Posts.vue`
- **Verification:** `pnpm lint && pnpm typecheck && pnpm generate` passed; 150 routes prerendered successfully.
- **Committed in:** `8511ce6`

---

**Total deviations:** 1 auto-fixed (1 bug). **Impact:** Corrected Home teaser post links and restored static generation; no scope creep.

## Issues Encountered

- Static generation initially exposed the HomePosts slug-path bug described above; the fix was verified before close-out.
- Two initial source-check commands were over-escaped or order-sensitive and produced false failures; they were rerun with literal, class-by-class checks and passed without code changes.
- The stub scan found only pre-existing `Contact.vue` placeholder bindings; no new implementation stubs were introduced. The intentional `[OWNER TODO]` legal copy remains an owner-review item, not a code stub.
- Non-blocking existing og-image, chunk-size, and Rollup comment warnings were left unchanged.

## Authentication Gates

None - no authentication or credential gate was encountered.

## User Setup Required

None - no external service configuration was required for this plan. The existing `[OWNER TODO]` legal items still require owner review before live comments launch.

## Next Phase Readiness

- Ready for Plan 12-05; `posts/[slug].vue` was intentionally left untouched for Plan 12-06.
- `POST-01` remains shared/pending because Plan 12-07 also declares it and has no SUMMARY yet. `requirements.ready-ids` returned `ready: []` and `blocked: [POST-01]`; `REQUIREMENTS.md` was not changed.
- Responsive breadcrumb/navbar browser checks and the later Phase 12 E2E suite remain for Plan 12-07.

## Self-Check: PASSED

- All 15 production files exist on disk.
- Commits `02dc344`, `bfb3af5`, `8cabac9`, and `8511ce6` are ancestors of HEAD.
- `pnpm lint && pnpm typecheck` passed; `pnpm test` passed 276 tests; `pnpm generate` prerendered 150 routes after the fix.
- `gsd_run check evaluation-scope --plan 12-04 --commits-only --raw` resolved all four commits.
- Footer retains one nav, CV breadcrumb is print-hidden, legal section order is preserved, and SoundCloud/Mixcloud disclosures remain intact.
- The `.planning/WINDOWS.md` deviation entry is marked fixed; no open ledger entries remain.

---
*Phase: 12-posts-real-time-comments*
*Plan: 04*
*Completed: 2026-12-28*
