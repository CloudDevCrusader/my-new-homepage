---
phase: 12-posts-real-time-comments
plan: 05
subsystem: comments
tags: [upstash, redis, nitro, sse, auth0, moderation, rate-limiting, h3]

# Dependency graph
requires:
  - phase: 12-01
    provides: [comment schemas, build-time post slug allowlist, Upstash dependency, and conditional handler registration]
  - phase: 12-03
    provides: [Auth0 session reading and same-origin CSRF helpers]
provides:
  - Lazy Upstash Redis comment persistence with capped monotonic ZSET sequences
  - Atomic per-user and daily-salted per-IP rate limiting
  - EN/DE moderation and anti-spam guardrails
  - Public comment GET, Auth0-protected POST, and bounded h3-compatible SSE handlers
affects: [12-06, 12-07]

# Actuals (#2632)
actuals:
  tokens: 6239
  tasks: 3
  commits: 3
  plan_head_before: a6c1d4cef9ed26a075231023220216698a6cc724
  plan_head_after: 28d66692f906606393cb9a7851b49337bc743e9d

# Tech tracking
tech-stack:
  added: []
  patterns: [lazy serverless Redis initialization, atomic Lua fixed-window rate limits, explicit public record projection, bounded SSE polling with cursor reconnect]

key-files:
  created:
    - server/utils/commentsStore.ts
    - server/utils/commentsModeration.ts
    - server/comments/index.get.ts
    - server/comments/index.post.ts
    - server/comments/stream.get.ts
  modified: []

key-decisions:
  - "Initialize Upstash lazily from runtime config with UPSTASH_REDIS_REST_* and KV_REST_API_* fallbacks, returning null when credentials are absent."
  - "Use monotonic INCR sequence scores in a 200-comment ZSET and atomic Lua INCR+EXPIRE rate-limit windows for both user-sub and daily-salted IP hashes."
  - "Construct public CommentRecord objects explicitly so authorSub and future internal fields cannot leak; store trimmed plain text rather than HTML-escaped content."
  - "Keep handlers under server/comments/ and use only the h3@1.15.11/h3@2.x-compatible createEventStream, object push, and eventStream.send() subset with 8s poll, 20s heartbeat, and 50s lifetime."

patterns-established:
  - "Daily-salted HMAC-SHA256 IP hashing with no raw IP persistence, plus independent user-sub hashing for authenticated rate limits"
  - "Unicode-safe token boundaries for conservative EN/DE profanity checks without Scunthorpe false positives"
  - "Bounded SSE streams with non-overlapping polls, Last-Event-ID cursors, heartbeat pings, and timer cleanup"

requirements-completed: [COMM-01, COMM-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Lazy Upstash Redis store with capped monotonic comments, atomic dual rate limits, hashed client identifiers, and public comment projection"
    requirement: "COMM-01"
    verification:
      - kind: other
        ref: "pnpm typecheck"
        status: pass
      - kind: other
        ref: "mocked store and rate-limit smoke checks"
        status: pass
    human_judgment: true
    rationale: "Mocked Redis behavior passes, but live Upstash persistence and credential fallback require external verification in the later integration suite."
  - id: D2
    description: "Build-time slug allowlist, minimum fill-time, dangerous scheme, URL-count, and Unicode-safe EN/DE profanity moderation"
    requirement: "COMM-02"
    verification:
      - kind: other
        ref: "pnpm lint && pnpm typecheck"
        status: pass
      - kind: other
        ref: "moderation smoke checks including safe words and zero-width bypasses"
        status: pass
    human_judgment: false
  - id: D3
    description: "Public conditional comment GET and Auth0-protected POST with Origin, validation, honeypot, rate-limit, moderation, and auto-publish behavior"
    requirement: "COMM-02"
    verification:
      - kind: other
        ref: "pnpm lint && pnpm typecheck and comment handler module-load checks"
        status: pass
    human_judgment: true
    rationale: "Live Auth0 sessions, Origin behavior, and Redis-backed route integration require the later server route tests and external verification."
  - id: D4
    description: "Bounded public SSE stream with Last-Event-ID reconnect, 8s non-overlapping polling, 20s heartbeat, 50s lifetime, and public comment events"
    requirement: "COMM-01"
    verification:
      - kind: other
        ref: "pnpm lint && pnpm typecheck and SSE source invariant scans"
        status: pass
    human_judgment: true
    rationale: "Browser reconnects, live h3 runtime behavior, and timer cleanup require the planned fake-timer and browser integration tests."

# Metrics
duration: 3min
completed: 2026-12-28
status: complete
---

# Phase 12 Plan 05: Upstash Comments Store and Conditional Handlers Summary

**Upstash-backed comment persistence with atomic dual rate limits, EN/DE moderation, Auth0-protected submission, and bounded h3-compatible SSE**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-28T04:01:24Z
- **Completed:** 2026-12-28T04:04:23Z
- **Tasks:** 3
- **Files modified:** 5 production files

## Accomplishments

- Created `server/utils/commentsStore.ts` with lazy Upstash initialization, environment fallbacks, monotonic `INCR` sequences, capped 200-comment ZSETs, safe string/object member parsing, and explicit `authorSub`-free public records.
- Added atomic Lua `INCR`+`EXPIRE` rate limits for per-user and daily-salted per-IP burst/window keys, plus SSE open limiting with `Retry-After` and machine-readable `429` errors.
- Created `server/utils/commentsModeration.ts` with build-time slug allowlisting, 1.5s fill-time checks, dangerous scheme and URL-count guards, and Unicode-safe EN/DE profanity token matching.
- Created conditional `server/comments/index.get.ts`, `index.post.ts`, and `stream.get.ts` handlers implementing public reads, Auth0/Origin checks, honeypot silent drops, moderation/auto-publish, and bounded SSE reconnects.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create the Upstash comment store and atomic rate limiter** — `7e463d7` (feat)
2. **Task 2: Create moderation and validation guardrails** — `fd9a00f` (feat)
3. **Task 3: Create conditional GET, POST, and SSE handlers** — `28d6669` (feat)

**Plan metadata:** this SUMMARY commit

## Files Created/Modified

- `server/utils/commentsStore.ts` - Lazy Redis client, ZSET CRUD, hashes, atomic rate limits, and public projection
- `server/utils/commentsModeration.ts` - Pure slug, timing, URL/scheme, and profanity helpers
- `server/comments/index.get.ts` - Public conditional comment list/delta handler
- `server/comments/index.post.ts` - Auth0-protected validated comment submission and auto-publish
- `server/comments/stream.get.ts` - Bounded h3-compatible SSE polling and heartbeat handler

## Decisions Made

- Upstash credentials are read lazily from runtime config with `UPSTASH_REDIS_REST_*` and Vercel Marketplace `KV_REST_API_*` fallbacks; no Redis client is constructed at module import time.
- IP hashes use the existing header precedence and a UTC-day HMAC salt, falling back to SHA-256 of the Redis token when no dedicated secret is configured; raw IPs are never persisted or logged.
- Public records are constructed field-by-field instead of spreading stored objects, preventing `authorSub` and future internal fields from leaking through GET, POST, or SSE responses.
- Comment handlers remain outside `server/api/`; the existing conditional `nuxt.config.ts` registration supplies static-build omission.
- SSE uses only the compatible `createEventStream(event)`, object `push`, and `return eventStream.send()` APIs, with non-overlapping 8s polls, 20s pings, and a 50s lifetime.

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed. **Impact:** No scope, architectural, or dependency changes.

## Issues Encountered

- Initial new-file lint formatting and an event-derived hash-secret consistency issue were corrected before their respective task commits; final lint and typecheck pass.
- Two ad hoc smoke commands initially had harness-only issues (top-level await and an incorrect zero-width fixture); the corrected commands passed without production changes.
- The working tree contained unrelated pre-existing changes; they were preserved and not staged or committed.
- No live Upstash or Auth0 credentials were available, so external live-service verification remains with the planned integration/E2E work.

## Authentication Gates

None - no external CLI or service authentication gate was encountered during implementation or mocked verification.

## User Setup Required

None - no USER-SETUP.md was generated and no secrets were used. Live Upstash and Auth0 credentials must be provisioned by the owner for non-static deployments.

## Next Phase Readiness

- Ready for Plan 12-06 to consume the comment GET/POST/SSE contracts from the client UI.
- `COMM-01` and `COMM-02` remain shared/pending because Plans 12-06 and 12-07 also declare them and have no SUMMARY yet. `requirements.ready-ids` returned `ready: []` and `blocked: [COMM-01, COMM-02]`; `REQUIREMENTS.md` was not changed.
- Dedicated server route tests, fake-timer SSE tests, live Auth0/Upstash verification, and browser E2E remain for Plan 12-07.

## Self-Check: PASSED

- All five planned production files exist on disk.
- Commits `7e463d7`, `fd9a00f`, and `28d6669` are ancestors of HEAD.
- `pnpm lint && pnpm typecheck` passed; `pnpm test` passed 37 files and 276 tests.
- `server/comments/` contains zero `pushComment(` calls, returns `eventStream.send()`, and is outside `server/api/`.
- `gsd_run check evaluation-scope --plan 12-05 --commits-only --raw` resolved all three task commits.
- Mocked store, moderation, hashing, and rate-limit smoke checks passed.
- Stub scan found no implementation placeholders; no threat surface beyond the plan's existing threat model was introduced.

---
*Phase: 12-posts-real-time-comments*
*Plan: 05*
*Completed: 2026-12-28*
