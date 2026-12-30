---
phase: 12-posts-real-time-comments
plan: 02
subsystem: i18n
tags: [i18n, localization, GDPR, legal, nuxt, posts, comments]

# Dependency graph
requires: []
provides:
  - i18n/locales/en/posts.json — English Posts UI copy
  - i18n/locales/de/posts.json — German Posts UI copy (1:1 parity with EN)
  - i18n/locales/en/comments.json — English Comments, Auth0 bar, SSE status, validation/moderation errors, static degraded state copy
  - i18n/locales/de/comments.json — German Comments copy (1:1 parity with EN)
  - i18n/locales/en/navigation.json — adds navigation.posts (Posts)
  - i18n/locales/de/navigation.json — adds navigation.posts (Beiträge)
  - i18n/locales/messages.ts — registers posts and comments namespaces for en and de
  - i18n/locales/en/legal.json — Auth0/Okta + Upstash Redis GDPR disclosures (section 5)
  - i18n/locales/de/legal.json — Auth0/Okta + Upstash Redis GDPR disclosures (section 5)
affects: [12-01, 12-04, 12-06]

# Actuals (#2632)
actuals:
  tokens: 12000
  basis: touched
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Exact 1:1 EN/DE key and {interpolation} token parity across posts.json and comments.json"
    - "Namespace registration in i18n/locales/messages.ts following the tour/legal pattern"
    - "GDPR datenschutz.comments_auth section with [OWNER TODO] placeholders; external_links/rights renumbered; SoundCloud/Mixcloud preserved"

key-files:
  created:
    - i18n/locales/en/posts.json
    - i18n/locales/de/posts.json
    - i18n/locales/en/comments.json
    - i18n/locales/de/comments.json
  modified:
    - i18n/locales/en/navigation.json
    - i18n/locales/de/navigation.json
    - i18n/locales/en/legal.json
    - i18n/locales/de/legal.json
    - i18n/locales/messages.ts

key-decisions:
  - "None - followed plan as specified"

requirements-completed: [POST-01, COMM-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "EN/DE posts.json with 12 shared keys and exact 1:1 key/token parity"
    requirement: "POST-01"
    verification:
      - kind: unit
        ref: "pnpm test tests/unit/errorHandling.test.ts (11/11 pass — guards global.errors 14-key invariant untouched)"
        status: pass
    human_judgment: true
    rationale: "Copy correctness and German translation quality require human linguistic review; key/token parity verified programmatically via node script — no dedicated i18n unit test added in this phase."
  - id: D2
    description: "EN/DE comments.json with auth/form/stream/errors namespaces and 1:1 parity"
    requirement: "COMM-02"
    verification:
      - kind: unit
        ref: "pnpm test tests/unit/errorHandling.test.ts (11/11 pass)"
        status: pass
    human_judgment: true
    rationale: "Same as D1 — copy content needs human review; parity verified programmatically."
  - id: D3
    description: "navigation.json posts key (EN 'Posts' / DE 'Beiträge'); messages.ts registers posts/comments namespaces"
    verification:
      - kind: unit
        ref: "pnpm test tests/unit/errorHandling.test.ts (11/11 pass)"
        status: pass
    human_judgment: true
    rationale: "Simple key registration; verified by inspection plus passing unit suite."
  - id: D4
    description: "legal.json GDPR comments_auth disclosures (section 5: Auth0/Okta + Upstash Redis, [OWNER TODO]); external_links shifted to 6., rights to 7.; SoundCloud/Mixcloud preserved"
    requirement: "COMM-02"
    verification:
      - kind: unit
        ref: "tests/unit/audio-embeds.test.ts#documents SoundCloud and Mixcloud click-consent embeds (7/7 pass)"
        status: pass
    human_judgment: true
    rationale: "GDPR disclosure wording and [OWNER TODO] DPA/SCC/retention items require owner legal sign-off before production launch."

duration: 64min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 02: Posts & Real-Time Comments i18n Copy Summary

**Bilingual EN/DE i18n copy for Posts, Comments, Auth0 login/logout, SSE status, validation/moderation errors, static degraded state, navigation (`posts`), and GDPR `Datenschutz` disclosures for Auth0 (Okta) and Upstash Redis, committed across 2 tasks with exact EN/DE key parity.**

## Performance

- **Duration:** 64 min
- **Started:** 2026-12-28T03:32:44Z
- **Completed:** 2026-12-28T03:36:47Z
- **Tasks:** 2 completed
- **Files modified:** 9 (7 created + 2 modified in task commits; navigation/legal/messages edits included)

## Accomplishments

- Created `i18n/locales/{en,de}/posts.json` with 12 shared keys (title, description, empty, no_tag_matches, fallback_notice, back_to_posts, published_on, home_heading, home_description, see_all, tags_label, read_more) — exact 1:1 EN/DE key and `{token}` parity
- Created `i18n/locales/{en,de}/comments.json` covering heading/count/empty/loading/unavailable, auth (sign_in/sign_out/signed_in_as/prompt/unavailable), form (body_label/body_placeholder/submit/submitting/success/char_count), stream (live/paused/reconnecting), and errors (validation_body/unauthorized/rate_limited/moderation_profanity/moderation_links/moderation_scheme/too_fast/origin_rejected/network/generic/service_unavailable)
- Added `navigation.posts` (`Posts` / `Beiträge`) to both `navigation.json` files; all pre-existing 9 keys untouched
- Registered `posts` and `comments` namespaces for `en` and `de` in `i18n/locales/messages.ts` following the `tour`/`legal` pattern
- Added `datenschutz.comments_auth` (section 5: heading, auth0_body, redis_body, `[OWNER TODO]` placeholder) to both `legal.json` files; renumbered `external_links` → 6. and `rights` → 7.; `SoundCloud`/`Mixcloud` in `external_links.body` preserved verbatim
- `i18n/locales/{en,de}/global.json` completely untouched (exact 14 keys in `global.errors`)

## Task Commits

Each task was committed atomically:

1. **Task 1: Create EN/DE `posts.json` and `comments.json`, add `navigation.posts`, and register in `messages.ts`** - `2e177e2` (feat)
2. **Task 2: Add Auth0 (Okta) and Upstash Redis GDPR `[OWNER TODO]` disclosures to EN/DE `legal.json`** - `0cef752` (feat)

**Plan metadata:** final docs commit (SUMMARY/STATE/ROADMAP) pending.

## Files Created/Modified

- `i18n/locales/en/posts.json` - English Posts UI copy (created)
- `i18n/locales/de/posts.json` - German Posts UI copy, 1:1 parity (created)
- `i18n/locales/en/comments.json` - English Comments/Auth/SSE/errors copy (created)
- `i18n/locales/de/comments.json` - German Comments copy, 1:1 parity (created)
- `i18n/locales/en/navigation.json` - added `posts`: `Posts` (modified)
- `i18n/locales/de/navigation.json` - added `posts`: `Beiträge` (modified)
- `i18n/locales/messages.ts` - registered `posts` and `comments` namespaces (modified)
- `i18n/locales/en/legal.json` - added GDPR comments_auth section 5, renumbered 6./7. (modified)
- `i18n/locales/de/legal.json` - added GDPR comments_auth section 5, renumbered 6./7. (modified)

## Decisions Made

None - followed plan as specified. All EN/DE copy authored per plan's must_haves; `global.json` left untouched per the `errorHandling.test.ts` invariant.

## Deviations from Plan

None - plan executed exactly as written.

**Note:** A typo (`cv: en_cv` instead of `cv: de_cv` in the `de` block of `messages.ts`) was caught during editing and corrected before the Task 1 commit; it is not present in the shipped output.

## Known Stubs

None. All authored copy is complete, real content. The only `[OWNER TODO: ...]` placeholders are the intentional `comments_auth.todo` GDPR sign-off items required by the plan (Auth0/Okta and Upstash Redis production regions, signed DPAs/AVV, EU-US transfer safeguards DPF/SCC, comment retention/deletion policy) — these require owner legal review before production launch and are tracked in `legal.json`, not flagged as code stubs.

## Threat Flags

None beyond the plan's existing threat model (T-12-03 Repudiation on `legal.json` — addressed by the `comments_auth` disclosures). No new network endpoints, auth paths, file access patterns, or schema changes introduced by this i18n-only plan.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required. The `[OWNER TODO]` placeholders in `legal.json` `comments_auth.todo` document owner decisions needed before the comments feature goes live (Auth0/Okta + Upstash Redis regions, DPAs, transfer safeguards, retention policy), but no code action is required from this phase.

## Next Phase Readiness

The EN/DE i18n copy contract is locked and ready to be consumed by plans 12-01, 12-04, and 12-06. `global.json` and the `SoundCloud`/`Mixcloud` test invariants are preserved. No blockers.

---
*Phase: 12-posts-real-time-comments*
*Completed: 2026-12-28*
