---
phase: 12-posts-real-time-comments
plan: 03
subsystem: auth
tags: [auth0, oidc, pkce, hmac, nuxt, nitro, typescript]

# Dependency graph
requires:
  - phase: 12-01
    provides: [conditional Nitro auth handler registration, Auth0 runtime config gates]
provides:
  - Auth0 OIDC Authorization Code + PKCE login and callback flow
  - HMAC-SHA256 signed session/state cookies and CSRF-checked logout
  - Shared static-build-safe useAuth composable
affects: [12-05, 12-06, 12-07]

# Actuals (#2632)
actuals:
  tokens: 7004
  tasks: 3
  commits: 3
  plan_head_before: 1ef0af9211e4ebb7c94718a760ad08d2a90667ac
  plan_head_after: 406b2c1974b09e0ffd6eb044204873ef202370d6

# Tech tracking
tech-stack:
  added: []
  patterns: [pure node:crypto OIDC, signed cookies, conditional server/auth handlers, shared useState auth state]

key-files:
  created:
    - server/utils/authSession.ts
    - server/auth/login.get.ts
    - server/auth/callback.get.ts
    - server/auth/logout.post.ts
    - server/auth/me.get.ts
    - app/composables/useAuth.ts
  modified: []

key-decisions:
  - "Auth0 OIDC PKCE uses pure node:crypto with HMAC-SHA256 signed cookies and timing-safe verification."
  - "Auth handlers remain under server/auth/ and are registered conditionally so static GitHub Pages builds omit them."
  - "useAuth shares auth-user/auth-loaded/auth-loading state and deduplicates in-flight /api/auth/me refreshes."
  - "Federated logout navigation is restricted to the configured Auth0 host or *.auth0.com; local state is cleared on failure."

patterns-established:
  - "Signed base64url JSON payloads with exp enforcement and timing-safe HMAC verification"
  - "Conditional server/auth handlers outside server/api/ for static-build safety"
  - "Shared client auth state with client-only initial refresh and in-flight request deduplication"

requirements-completed: [COMM-01, COMM-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "HMAC-SHA256 session/state cookies, PKCE, safe returnTo/avatar sanitization, and same-origin guards"
    requirement: "COMM-02"
    verification:
      - kind: other
        ref: "pnpm typecheck"
        status: pass
      - kind: other
        ref: "pnpm exec eslint server/utils/authSession.ts"
        status: pass
      - kind: unit
        ref: "tsx pure PKCE/HMAC/returnTo/avatar smoke checks"
        status: pass
    human_judgment: false
  - id: D2
    description: "Conditional Auth0 login, callback, logout, and me handlers with fail-closed state, CSRF, and private-field filtering"
    requirement: "COMM-02"
    verification:
      - kind: integration
        ref: "mocked login/callback/logout/me h3 smoke checks"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
    human_judgment: true
    rationale: "Live Auth0 tenant redirects, token/userinfo responses, and browser cookie behavior require external verification; mocked handler checks pass."
  - id: D3
    description: "Shared useAuth composable with authEnabled gating, deduplicated refresh, safe login URLs, and validated logout navigation"
    requirement: "COMM-02"
    verification:
      - kind: unit
        ref: "useAuth disabled/dedupe/login/logout smoke checks"
        status: pass
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
    human_judgment: true
    rationale: "Browser integration and live session behavior require the later Phase 12 UI/E2E suite; mocked composable checks pass."

# Metrics
duration: 4min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 03: Auth0 OIDC PKCE Summary

**Auth0 OIDC Authorization Code + PKCE with HMAC-signed session cookies, CSRF-checked logout, and a static-build-safe auth composable**

## Performance

- **Duration:** 4 min
- **Started:** 2026-12-28T03:49:14Z
- **Completed:** 2026-12-28T03:53:32Z
- **Tasks:** 3
- **Files modified:** 6 production files

## Accomplishments

- Added `server/utils/authSession.ts` with CSPRNG PKCE, HMAC-SHA256 signed cookies, expiry enforcement, safe relative return paths, HTTPS-only avatars, and same-origin guards.
- Added conditional `server/auth/` login, callback, logout, and me handlers with timing-safe state validation, Auth0 token/userinfo exchange, opaque upstream errors, and no `sub`/token exposure.
- Added `app/composables/useAuth.ts` with shared auth state, authEnabled-gated zero-request static behavior, deduplicated refresh, safe login URLs, and validated federated logout.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create `server/utils/authSession.ts`** — `bf7be34` (feat)
2. **Task 2: Create conditional Auth0 handlers** — `2df7b72` (feat)
3. **Task 3: Create `app/composables/useAuth.ts`** — `406b2c1` (feat)

**Plan metadata:** this SUMMARY commit

## Files Created/Modified

- `server/utils/authSession.ts` - Cookie signing, PKCE, session reading, redirect/avatar sanitization, secure cookie, and Origin helpers
- `server/auth/login.get.ts` - Conditional Auth0 Authorization Code + PKCE redirect handler
- `server/auth/callback.get.ts` - State-validated token exchange, userinfo mapping, session cookie, and safe redirect
- `server/auth/logout.post.ts` - CSRF-checked logout with optional Auth0 federated logout URL
- `server/auth/me.get.ts` - No-store session introspection returning only public user fields
- `app/composables/useAuth.ts` - Shared feature-gated client auth state and login/logout operations

## Decisions Made

- Auth0 OIDC PKCE uses pure `node:crypto` with HMAC-SHA256 signed cookies and timing-safe verification; no Auth0 SDK was added.
- Auth handlers remain under `server/auth/` and are registered conditionally so static GitHub Pages builds omit them.
- `useAuth` shares `auth-user`/`auth-loaded`/`auth-loading` state and deduplicates in-flight `/api/auth/me` refreshes.
- Federated logout navigation is restricted to the configured Auth0 host or `*.auth0.com`; local state is cleared on failure.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Client-mount session refresh and in-flight deduplication**
- **Found during:** Task 3 (`useAuth.ts`)
- **Issue:** The plan defined `refresh()` but did not specify how future AuthBar/Section consumers trigger initial session loading without duplicate requests.
- **Fix:** Added client-only mount refresh and a shared `auth-refresh-promise`; the disabled gate still returns before any network call.
- **Files modified:** `app/composables/useAuth.ts`
- **Verification:** Disabled, concurrent-refresh, login URL, local logout, and federated-logout smoke checks passed.
- **Committed in:** `406b2c1`

---

**Total deviations:** 1 auto-fixed (1 missing critical functionality). **Impact:** Supports the plan's shared-state and zero-duplicate-request requirements; no architectural scope change.

## Issues Encountered

- Initial ESLint findings in the new files (control-character regex, quote style, and a useless assignment) were corrected within their respective task commits; final full lint and typecheck pass.
- Mocked h3 v2 smoke tests required absolute request URLs and inspection of the returned `HTTPResponse` body; these were test-harness adjustments only.

## Authentication Gates

None - no authentication or credential gate was encountered during implementation or mocked verification.

## User Setup Required

None - no USER-SETUP.md was generated. Live Auth0 credentials must be provisioned by the owner for non-static deployments; no credentials were needed for implementation or mocked verification.

## Next Phase Readiness

- Ready for Plan 12-04; no other plan was dispatched.
- `COMM-01` and `COMM-02` remain shared/pending until every declaring sibling plan has a SUMMARY; the registered ready-ID gate returned no ready IDs.
- Live Auth0 tenant verification and browser E2E remain for the later Phase 12 verification plan.

## Self-Check: PASSED

- All six production files exist on disk.
- Commits `bf7be34`, `2df7b72`, and `406b2c1` are ancestors of HEAD.
- `pnpm lint && pnpm typecheck` passed.
- `server/auth/` is outside `server/api/`.
- `gsd_run check evaluation-scope --plan 12-03 --commits-only --raw` resolved three commits.
- Disabled-auth and mocked handler/composable smoke checks passed; stub scan found no placeholders.

---
*Phase: 12-posts-real-time-comments*
*Plan: 03*
*Completed: 2026-12-28*
