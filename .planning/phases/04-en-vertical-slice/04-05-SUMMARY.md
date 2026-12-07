---
phase: 04-en-vertical-slice
plan: 05
subsystem: cleanup-and-gate
tags: [nuxt, cleanup, content, verification, idempotency]
requires: [04-01, 04-02, 04-03, 04-04]
provides:
  - "Canvas sample collections/content/assets/components removed (D-05)"
  - "scripts/check-phase4.sh gate (leftovers, /imported, external images, required pages, Hugo)"
  - "Full green verification suite: test, typecheck, lint, generate, check-phase4, check:idempotent"
affects: [05-i18n, 06-cv-legal]
tech-stack:
  added: []
  patterns: [explicit-path removals, gate script composing the Phase 1 leftover check]
key-files:
  created:
    - markuswagner.cloud/scripts/check-phase4.sh
  modified:
    - markuswagner.cloud/content.config.ts
    - markuswagner.cloud/scripts/check-leftovers.sh
    - markuswagner.cloud/tests/importer/collections.test.ts
    - markuswagner.cloud/content/de/1.index.md
    - markuswagner.cloud/content/de/4.about.md
  deleted:
    - markuswagner.cloud/content/{en,de}/projects/ (14 json)
    - markuswagner.cloud/content/{en,de}/articles/ (6 md)
    - markuswagner.cloud/content/{en,de}/faq.json
    - markuswagner.cloud/content/{en,de}/2.works.md, 3.writing.md
    - markuswagner.cloud/content/stack.json
    - markuswagner.cloud/public/projects/ (7 webp), public/articles/ (5 files)
    - markuswagner.cloud/app/pages/articles/[...slug].vue
    - markuswagner.cloud/app/components/{ArticleCard,content/Works,content/Writing,home/Faq,project/Card,project/List}.vue
decisions:
  - "Removed the unused `stack` collection + content/stack.json: grep showed no consumer after the Canvas stack section was dropped"
  - "Excluded generated public/notion assets from the Phase 1 leftover grep to stop a base64 `+33` false positive; PII is still covered by pii.test.ts"
  - "DE home/about wrappers reduced to bare component blocks; sitemap.loc fixed to /de and /de/about (no new DE text)"
metrics:
  duration: ~3min
  completed: 2026-12-07
status: complete
actuals:
  tokens: 18135
  tasks: 2
  commits: 2
plan_head_before: e9cad99bc61bbe518ca8982469e212e846fc1931
plan_head_after: a0861a8df6ad877fd3eab8c07746f1ed2c1bfc17
requirements-completed: [SECT-01, SECT-02, SECT-03, SECT-04, SECT-05, SECT-06]
coverage:
  - id: D1
    description: "All Canvas sample collections/content/assets/components are gone; remaining wrappers are thin"
    requirement: SECT-06
    verification:
      - kind: e2e
        ref: "bash scripts/check-phase4.sh; absent dirs; content tree shows only 1/4/5 wrappers + imported dirs"
        status: pass
    human_judgment: false
  - id: D2
    description: "No external image URLs in rendered EN content (D-07)"
    requirement: SECT-04
    verification:
      - kind: e2e
        ref: "grep -rnE 'src=\"http|!\\[[^]]*\\]\\(http' content/en => 0 matches"
        status: pass
    human_judgment: false
  - id: D3
    description: "Both locales build; DE still renders via EN fallback with empty DE collections (D-08)"
    requirement: SECT-01
    verification:
      - kind: e2e
        ref: "nuxt generate; .output/public/en.html and de.html exist; /de/works writes and /de/writing generated"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full verification suite green and import idempotent (D-06)"
    requirement: SECT-06
    verification:
      - kind: e2e
        ref: "test 65 passed; typecheck 0; lint 0; generate 0; check-phase4 OK; check:idempotent ok"
        status: pass
    human_judgment: false
  - id: D5
    description: "Certifications still render on /about from imported content"
    requirement: SECT-06
    verification:
      - kind: e2e
        ref: "About page renders AboutCertifications from certifications_<locale>"
        status: pass
    human_judgment: false
---

# Phase 4 Plan 5: Canvas sample removal and phase gate Summary

Removed every remaining Canvas sample collection, asset and unused component, then gated the whole EN vertical slice with `scripts/check-phase4.sh` — test, typecheck, lint, generate and a second idempotent import all exit 0.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Remove Canvas sample collections, content, assets and unused components | ff59ee4 |
| 2 | Phase 4 gate script and full verification | a0861a8 |

## Verification (exact commands & results)

Run in `markuswagner.cloud/` unless noted.

- `corepack pnpm test` → **65 passed (9 files)**.
- `corepack pnpm typecheck` → exit 0 (`tsc --noEmit`).
- `corepack pnpm lint` → exit 0 (`eslint .`).
- `mise exec node@26 -- node ./node_modules/nuxt/bin/nuxt.mjs generate` → exit 0, build complete (~11s), both locales prerendered.
- `bash scripts/check-phase4.sh` → `OK: no leftovers` / `OK: phase 4 gate passed` (exit 0).
- `corepack pnpm check:idempotent` → `integrity: ok` / `idempotent: ok` (exit 0, run on the committed tree). `git status --short -- content public/notion` is empty afterwards.
- Absence checks: `content/{en,de}/projects`, `content/{en,de}/articles`, `content/{en,de}/faq.json`, `2.works.md`, `3.writing.md`, `app/components/content/{Works,Writing}.vue` all absent.
- Output checks: `en.html`, `en/works.html`, `en/writing.html`, `en/experience.html`, `en/about.html` present; 8 company-project detail pages and 3 writing detail pages; `de.html` present.
- Grep gates: external image URLs in `content/en` = 0; `Hugo` in generated HTML = 0; `/imported` in app/config = 0.

## Files Created/Modified

- `scripts/check-phase4.sh` — new gate: composes `check-leftovers.sh --build`, forbids `/imported`, Canvas dirs, external images in `content/en`, missing EN pages/detail pages, and `Hugo` in output HTML.
- `scripts/check-leftovers.sh` — added `--exclude-dir=notion` so generated imported assets are not scanned for phone heuristics.
- `content.config.ts` — dropped `commonArticleSchema`/`commonProjectSchema`/`commonFaqSchema`, the `articles_*`/`projects_*`/`faq_*`/`stack` collections and the `*/articles` excludes; only imported collections + page wrappers remain.
- `content/de/1.index.md`, `content/de/4.about.md` — stripped to thin `::home`/`::about` wrappers, `sitemap.loc` corrected to `/de` and `/de/about`.
- `tests/importer/collections.test.ts` — asserts the Canvas collections/schemas and article excludes are gone (written before the config change; RED then GREEN).
- Deleted all sample projects/articles/faq JSON+markdown, `public/projects`/`public/articles`, `content/stack.json`, `app/pages/articles/[...slug].vue`, and the unused `ArticleCard`, `content/Works`, `content/Writing`, `home/Faq`, `project/Card`, `project/List` components.

## Deviations from Plan

**1. [Rule 1 - Bug] Phase 1 leftover gate false-positive on imported base64**
- **Found during:** Task 2 (running `check-leftovers.sh --build`).
- **Issue:** `public/notion/riddle-rush-responsive-showcase.svg` embeds a base64 PNG containing the substring `+33`, which the `phone-analytics-booking` pattern matched as a French phone country code.
- **Fix:** added `--exclude-dir=notion` to the grep excludes in `scripts/check-leftovers.sh`. PII in generated content is still enforced by `pii.test.ts` (runs in the same suite), and `check-phase4.sh` still greps output HTML for template identity.
- **Files modified:** `scripts/check-leftovers.sh` (committed with Task 2, a0861a8).

**2. [Rule 1 - Bug] DE About sitemap.loc pointed at the EN URL**
- The plan only called out `de/1.index.md`, but `de/4.about.md` still had `sitemap.loc: /en/about`; corrected to `/de/about` while thinning the wrapper.

**3. Unused `stack` collection removed**
- Grep found no consumer of the `stack` collection after the Canvas stack section was dropped in 04-03, so both the collection and `content/stack.json` were removed (the plan delegated this decision).

**4. i18n `writing.*` keys retained**
- After deleting `content/Writing.vue` and `articles/[...slug].vue`, the `writing.*` message keys are unused, but removing the namespace was optional per the plan and would add churn with no behaviour change; left in place.

**Environment note:** `pnpm` is not on PATH in this shell, so `check:idempotent` (which calls `pnpm import:notion` internally) was run with a temporary `pnpm → corepack pnpm` shim on PATH. The script itself is unchanged and passed.

## Known Stubs

None.

## Threat Flags

None — the change only removes sample content/components; contact rendering still uses Phase 3 allowlisted profile frontmatter and images remain `/notion/` only.

## Next Phase Readiness

- Canvas samples are fully gone; home, timeline, works, writing, about, contact and the Resend form still build for `en` and `de`.
- Plan 04-05 completes Phase 4 (SECT-01..06). Phase 5 can add DE content/fallback, the switcher and hreflang on this clean base.

## Self-Check: PASSED
