---
phase: "11"
slug: "key-client-logos-live-sets-per-element-skeletons"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-28"
updated: "2026-12-28"
scope_note: "nyquist_compliant and wave_0_complete apply to executed plans 11-01 through 11-06 (all automated coverage re-verified green in the 2026-12-28 Nyquist audit). Blocked/manual-only: 11-07 Tasks 2-4, all of 11-08, 11-09 Task 2 — owner selected stop-requirements at 11-07 Task 2; G-11-2 and G-11-4 remain open."
---

# Phase 11 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Refreshed by the Nyquist audit of 2026-12-28: map rows corrected to actual plan/wave/task structure, all executed tasks (11-01 through 11-06) verified green, blocked items kept manual-only.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.1.2` (`environment: 'node'`) + Playwright `1.66.0` |
| **Config file** | `vitest.config.ts`, `playwright.config.ts` (`projects: desktop, mobile, reduced-motion, no-js`; `phase11` in `reduced-motion` and `no-js` `testMatch`) |
| **Quick run command** | `pnpm vitest run tests/importer/ tests/unit/audio-embeds.test.ts tests/unit/transitions.test.ts` (17 files / 126 tests, ~1s) |
| **Full unit+importer command** | `pnpm vitest run tests/importer/ tests/unit/` (27 files / 200 tests, ~4s) |
| **Full suite command** | `pnpm import:notion && pnpm check:idempotent && pnpm test && pnpm typecheck && pnpm lint && pnpm generate && pnpm test:e2e` |
| **Estimated runtime** | ~5 seconds (quick) / ~120 seconds (full) |

---

## Sampling Rate

- **After every task commit:** Run `pnpm vitest run tests/importer/ tests/unit/` + `pnpm lint`
- **After every plan wave:** Run `pnpm typecheck && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/phase11.spec.ts`
- **Before `/gsd-verify-work`:** Full suite must be green (`pnpm check:idempotent`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm generate`, `pnpm test:e2e`)
- **Max feedback latency:** 15 seconds (unit/importer feedback loop — measured ~1–4s in audit)

---

## Per-Task Verification Map

Task IDs use `plan-task` (zero-padded) matching the actual `<task>` structure of each PLAN.md. Status legend: ✅ green (re-run and passed in the 2026-12-28 audit) · ⬜ pending · ❌ red · ⚠️ flaky · ⏸ blocked / manual-only (not executed, not re-verified).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 11-01-01 | 01 | 1 | CLNT-01, SOUND-01 | T-11-01, T-11-02, T-11-03 | Zod-only schema with optional `clients[]`/`audioEmbeds[]` (CONTENT_TYPES unchanged); fail-closed extraction of all 8 logos + 2 embeds; `clients[].logo` retained past asset pruning; EN/DE propagation | unit/importer | `pnpm vitest run tests/importer/ tests/unit/audio-embeds.test.ts` | ✅ `tests/importer/profile.test.ts`, `schema.test.ts`, `integrity.test.ts`, `pii.test.ts`, `importer.test.ts` | ✅ green |
| 11-01-02 | 01 | 1 | CLNT-01, SOUND-01 | T-11-02, T-11-03 | Fail-closed rejection of `http:`, `javascript:`, `data:`, `vbscript:`, protocol-relative `//`, disallowed hosts; 8 sanitized logos written to `public/notion/`; `import-report.md` 34 assets / `integrity: ok`; typecheck | unit/importer + smoke | `pnpm vitest run tests/importer/profile.test.ts tests/unit/audio-embeds.test.ts && pnpm typecheck` | ✅ | ✅ green (durable tests supersede the one-off `tsx -e` smoke; `pnpm import:notion` regeneration not re-run — forbidden in audit) |
| 11-02-01 | 02 | 1 | CLNT-01, SOUND-01, SKEL-01 | T-11-04 | EN/DE `global.json` 100% key parity for `section_loading`, `clients.*`, `sound.*` with `{provider}` tokens preserved | unit | `pnpm vitest run tests/unit/audio-embeds.test.ts` + `node -e` flattened-key parity check | ✅ | ✅ green (`global parity ok`) |
| 11-02-02 | 02 | 1 | SOUND-01 | T-11-04 | EN/DE `legal.json` flattened key parity; `datenschutz.external_links.body` discloses click-consent SoundCloud/Mixcloud loading in both locales | unit | `pnpm vitest run tests/unit/audio-embeds.test.ts` + `node -e` legal parity check | ✅ | ✅ green (`legal parity ok`) |
| 11-03-01 | 03 | 2 | CLNT-01 | — | 8 imported logos on uniform `#ffffff` `h-24` plates, proper-noun `alt` (no filenames), `<ul>` grid, `:zoomable="false"` (portfolio.spec.ts selector counts preserved), non-destructive `v-show` AOS swap | e2e + unit | `pnpm exec playwright test tests/e2e/phase11.spec.ts tests/e2e/portfolio.spec.ts && pnpm typecheck` | ✅ `tests/e2e/phase11.spec.ts` | ✅ green |
| 11-03-02 | 03 | 2 | SOUND-01 | T-11-05, T-11-06 | Zero `<iframe>`/zero third-party requests before click; single-provider sandboxed iframe on click (`sandbox`, `referrerpolicy`, fixed 300px/180px/120px slots, zero CLS); unload; `role="alert"` error UAlert with external fallback; print fallback; no-JS external links; datenschutz copy | e2e | `pnpm exec playwright test tests/e2e/phase11.spec.ts` (all 4 projects) | ✅ | ✅ green |
| 11-03-03 | 03 | 2 | CLNT-01, SOUND-01 | — | `Home.vue` reading order: KeyClients after Skills, LiveSets after Projects, separators intact | static + e2e | `pnpm typecheck` + scoped `pnpm exec eslint <phase11 files>` + `tests/e2e/phase11.spec.ts` | ✅ | ✅ green (repo-wide `pnpm lint` has 3 pre-existing errors in `infrastructure/auth0.ts`, outside Phase 11 scope) |
| 11-04-01 | 04 | 2 | SKEL-01 | T-11-07 | `[data-route-mask]` / `route-loading-skeleton` removed from `app/app.vue`; `routeLoading` state and standalone `sr-only` polite live region preserved | unit/e2e | `pnpm vitest run tests/unit/transitions.test.ts && pnpm exec playwright test tests/e2e/motion.spec.ts` | ✅ | ✅ green |
| 11-04-02 | 04 | 2 | SKEL-01 | T-11-07 | Inline geometry-matched skeletons on Intro/Skills/Projects (`v-if` skeleton + `v-show` content); zero SSG/no-JS skeleton leaks; reduced-motion/print safe | unit/e2e | `pnpm vitest run tests/unit/transitions.test.ts && pnpm typecheck && pnpm exec playwright test tests/e2e/motion.spec.ts` | ✅ | ✅ green |
| 11-05-01 | 05 | 2 | SKEL-01 | T-11-08 | Inline skeletons on ImportedList/Timeline (compact + full)/Detail; `<UEmpty>` branches preserved; `[data-aos]` kept mounted via `v-show` | unit/e2e | `pnpm vitest run tests/unit/transitions.test.ts && pnpm typecheck && pnpm exec playwright test tests/e2e/motion.spec.ts` | ✅ | ✅ green |
| 11-05-02 | 05 | 2 | SKEL-01 | T-11-08 | Inline skeletons on `cv.vue` (single unconditional root preserved), About, Certifications | unit | `pnpm vitest run tests/unit/transitions.test.ts && pnpm typecheck` + scoped eslint | ✅ | ✅ green |
| 11-06-01 | 06 | 3 | CLNT-01, SOUND-01 | T-11-02, T-11-03 | Wave 0 unit/importer tests: allowlist accept/reject incl. spoofs, fail-closed extraction, schema purity + optional fields, EN/DE i18n parity | unit/importer | `pnpm vitest run tests/importer/ tests/unit/` | ✅ `tests/unit/audio-embeds.test.ts`, updated `profile.test.ts`/`schema.test.ts` | ✅ green (27 files / 200 tests) |
| 11-06-02 | 06 | 3 | CLNT-01, SOUND-01, SKEL-01 | T-11-09 | `playwright.config.ts` includes `phase11` in `reduced-motion` + `no-js` `testMatch`; `motion.spec.ts` migrated off route-mask (count 0, inline skeletons on slow nav, zero flash on fast nav, aborted-nav AOS opacity 1, print/reduced-motion/static-HTML); `phase11.spec.ts` CLNT-01 + SOUND-01 across all 4 projects | e2e | `pnpm exec playwright test tests/e2e/phase11.spec.ts tests/e2e/motion.spec.ts` | ✅ | ✅ green (84 passed, 52 project-gated skips, 0 failed) |
| 11-06-03 | 06 | 3 | D-06, D-07 | T-11-09 | Full verification gate: import determinism, Vitest, typecheck, lint, generate, SSG skeleton-leak check, Playwright | mixed | Read-only audit subset: `pnpm vitest run tests/importer/ tests/unit/ && pnpm typecheck && pnpm exec playwright test tests/e2e/phase11.spec.ts tests/e2e/motion.spec.ts tests/e2e/portfolio.spec.ts` + grep of existing `.output/public/{en,de}.html` (0 `data-route-mask`, 0 `section-skeleton-`) | ✅ | ✅ green for read-only subset; `pnpm import:notion` / `check:idempotent` / `generate` not re-run (forbidden in audit; determinism + generate verified at execution per 11-06-SUMMARY) |
| 11-07-01 | 07 | 1 | CLNT-01, LEGAL-02 | T-11-10 | Eight-logo pending clearance inventory + fail-closed Phase 6 gate validators + negative harness | script | artifacts present on disk (`importer/client-clearance.json`, `scripts/check-*.mjs`); harness **not** run (forbidden: temporarily writes the real inventory) | ✅ files exist | ⏸ blocked plan — not re-verified |
| 11-07-02 | 07 | 1 | CLNT-01, LEGAL-02 | T-11-10 | Owner/legal per-logo `approve-public-advertising` decisions with evidence metadata | human checkpoint | — | — | ⏸ blocked — owner selected `stop-requirements`; G-11-2 open |
| 11-07-03 | 07 | 1 | LEGAL-02 | T-11-10 | Owner resolution of every pre-existing Phase 6 sign-off row | human checkpoint | — | — | ⏸ blocked / manual-only |
| 11-07-04 | 07 | 1 | CLNT-01, LEGAL-02 | T-11-10 | All-eight output + skeleton contract + complete gate verification (precondition: Tasks 2–3 complete) | e2e/gate | — | — | ⏸ blocked (precondition-gated) |
| 11-08-01 | 08 | 2 | SOUND-01 | T-11-11 | G-11-4: title-less parser/importer semantics + optional-title tests | unit | — | — | ⏸ blocked / manual-only (depends on 11-07 approvals; do not execute) |
| 11-08-02 | 08 | 2 | SOUND-01 | T-11-11 | G-11-4: regenerate title-less profiles preserving exact all-eight clients (precondition-gated) | import | — | — | ⏸ blocked / manual-only |
| 11-08-03 | 08 | 2 | SOUND-01 | T-11-11 | G-11-4: rendered EN/DE provider-label fallback + fresh gates | e2e/gate | — | — | ⏸ blocked / manual-only |
| 11-09-01 | 09 | 2 | CLNT-01, SOUND-01, SKEL-01 | T-11-12, T-11-13, T-11-14 | Read-only end-to-end requirements/clearance tracer | read-only audit | — | no `11-09-SUMMARY.md` exists | ⏸ not executed / not verified in this audit |
| 11-09-02 | 09 | 2 | CLNT-01 | T-11-12 | Owner/legal decision for the exact eight-logo public-use scope | human checkpoint | — | — | ⏸ blocked / manual-only |

---

## Wave 0 Requirements

- [x] `tests/unit/audio-embeds.test.ts` — unit tests for embed host allowlist, HTTPS scheme guard, Mixcloud `externalUrl` derivation, `indify.co` exclusion, and EN/DE i18n parity for Phase 11 keys — **exists, green** (part of 27 files / 200 tests)
- [x] `tests/e2e/phase11.spec.ts` — E2E coverage for Key Client logos (EN/DE, themes, 375px mobile overflow, print) and Live Sets click-to-load facades (zero third-party requests before click, single-provider mount, unload, zero CLS, no-JS fallback, print hiding, `datenschutz` copy) — **exists, green** (84 passed / 0 failed across 4 projects)
- [x] `playwright.config.ts` — `phase11` included in `reduced-motion` and `no-js` `testMatch` regexes — **verified in config and by project-scoped runs**
- [x] Update `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts`, and `tests/e2e/motion.spec.ts` (remove `[data-route-mask]` assertions, verify inline skeletons) — **done, green** (motion.spec.ts asserts route-mask count 0 + inline skeleton behavior)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual legibility and aesthetic balance of all 8 client logo plates across all 8 themes (`dracula`, `neo`, `light`, `dark`, 4 Catppuccin) | CLNT-01 | Subjective visual balance & brand aesthetics | Switch through all 8 themes in `ThemePicker.vue` on `/en` and `/de` (desktop + mobile) and confirm uniform plate framing. UAT test 1: pass (2026-12-28). |
| Public client logo NDA/display clearance confirmation | CLNT-01 | Legal/owner authorization — **BLOCKED**: owner selected `stop-requirements` at 11-07 Task 2; G-11-2 open | Owner verifies display permission for all 8 logos before production launch (cross-reference Phase 6 `PUBLISH-CHECKLIST.md`). UAT test 2: issue (major) — remains open; do not implement 11-07 Tasks 2–4 or 11-08 until a per-ID decision is recorded. |
| Real audio playback inside clicked SoundCloud/Mixcloud iframes | SOUND-01 | External third-party streaming/region availability | Click `Load SoundCloud player` and `Load Mixcloud player` on `/en`, verify players render and play without console errors. UAT test 3: pass (2026-12-28). |
| Optional-`title` provider-label fallback with genuinely title-less imported data | SOUND-01 | **BLOCKED**: G-11-4 open; `parseAudioEmbed` still injects provider titles and 11-08 is not executed (depends on 11-07 approvals) | After a requirements-approved 11-08 execution: verify `audio-embed-title-soundcloud`/`audio-embed-title-mixcloud` render `SoundCloud`/`Mixcloud` from title-less real profiles. UAT test 4: issue (major) — remains open. |
| 11-07 Tasks 2–4 owner/legal checkpoints (per-logo approvals; Phase 6 sign-off rows; all-eight gate verification) | CLNT-01, LEGAL-02 | Blocking-human checkpoints; precondition-gated | Owner/legal record per-ID `approve-public-advertising` decisions with evidence/date/initials, then resolve all Phase 6 rows; only then may Task 4 run. |
| 11-09 Task 2 owner/legal decision for the exact eight-logo public-use scope | CLNT-01 | Blocking-human checkpoint | Present the eight exact IDs and pending state; record `approve-exact-all-eight` (per-ID metadata) or `return-to-requirements`. |

---

## Validation Sign-Off

- [x] All **executed** tasks (11-01 through 11-06) have `<automated>` verify or Wave 0 dependencies; blocked tasks are documented manual-only / human checkpoints
- [x] Sampling continuity: no 3 consecutive executed tasks without automated verify
- [x] Wave 0 covers all MISSING references (all 4 items done and green)
- [x] No watch-mode flags in audit commands
- [x] Feedback latency < 15s (Vitest quick loop measured ~1s; full unit+importer ~4s)
- [x] `nyquist_compliant: true` set in frontmatter — **scoped to executed plans 11-01 through 11-06** (see `scope_note`)

**Approval:** pending — owner/legal. G-11-2 and G-11-4 remain open; owner selected `stop-requirements` at 11-07 Task 2. Blocked items (11-07 Tasks 2–4, all of 11-08, 11-09 Task 2) must remain manual-only until a per-ID owner/legal decision is recorded.

---

## Nyquist Audit Log (2026-12-28, State A)

Read-only re-verification of executed scope; no implementation, generated content, public assets, PLAN.md, or blocked artifacts were modified. No new test files were needed — every executed requirement already has durable automated coverage plus repeatable read-only commands.

| Command | Result |
|---------|--------|
| `pnpm vitest run tests/importer/ tests/unit/audio-embeds.test.ts tests/unit/transitions.test.ts` | ✅ 17 files / 126 tests passed |
| `pnpm vitest run tests/importer/ tests/unit/` | ✅ 27 files / 200 tests passed |
| `pnpm typecheck` | ✅ exit 0 |
| `pnpm lint` (repo-wide) | ⚠️ exit 1 — 3 pre-existing `no-unused-vars` errors in `infrastructure/auth0.ts` (outside Phase 11 scope; pre-existing working-tree state). Scoped `eslint` over all Phase 11 files: **0 errors** |
| `pnpm exec playwright test tests/e2e/phase11.spec.ts tests/e2e/motion.spec.ts` | ✅ 84 passed, 52 skipped (intentional per-project gating), 0 failed |
| `pnpm exec playwright test tests/e2e/portfolio.spec.ts` | ✅ 49 passed, 1 skipped, 0 failed (selector-count regression guard) |
| `node -e` EN/DE flattened parity checks (11-02 plan verify) | ✅ `global parity ok`, `legal parity ok` |
| Grep of existing `.output/public/en.html` + `de.html` | ✅ 0 `data-route-mask`, 0 `section-skeleton-` (SSG skeleton-leak check) |

Not re-run (forbidden in this audit): `pnpm import:notion`, `pnpm generate`, `pnpm generate:cv`, `pnpm check:idempotent`, the 11-07 clearance gate harness (`scripts/test-phase6-clearance-gate.mjs`), package installation, and any Plan 11-08 task. Import determinism and static generate were verified green at execution time (11-01-SUMMARY, 11-06-SUMMARY).

## Validation Audit 2026-12-28

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
