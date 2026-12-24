---
phase: "9"
slug: "discovery-tour"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-23"
updated: "2026-12-24"
---

# Phase 9 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.1.2` (`environment: 'node'`) + Playwright `1.66.0` (`desktop`, `mobile`, `reduced-motion`, `no-js`) |
| **Config file** | `vitest.config.ts`, `playwright.config.ts` |
| **Quick run command** | `pnpm test tests/unit/discoveryTour.test.ts` |
| **Full suite command** | `pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e` |
| **Estimated runtime** | ~2s unit / ~1.5m full E2E |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test tests/unit/discoveryTour.test.ts && pnpm lint && pnpm typecheck`
- **After every plan wave:** Run `pnpm generate && pnpm exec playwright test tests/e2e/discovery-tour.spec.ts`
- **Before `/gsd-verify-work`:** Full suite (`pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e`) must be green
- **Max feedback latency:** 45 seconds targeted / ~1.5m full repository gate

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 09-01-01 | 01 | 1 | TOUR-01, TOUR-02, TOUR-03 | T-09-01, T-09-SC | Default-off `discovery-tour` flag, strict `localStorage` schema validation, EN/DE i18n parity | unit | `pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts` | ✅ | ✅ green |
| 09-02-01 | 02 | 2 | TOUR-01, TOUR-02, TOUR-03 | T-09-02, T-09-03, T-09-SC | `try/catch` storage guard, zero raw HTML rendering, bottom-left mobile/print-safe toaster shell | build + unit | `pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts && pnpm generate` | ✅ | ✅ green |
| 09-03-01 | 03 | 3 | TOUR-01, TOUR-02, TOUR-03 | T-09-04, T-09-05, T-09-SC | Flag-gated `TourTrigger`, reactive zero-step notice, focus trap/restore, keyboard nav, observer/timer teardown, reduced-motion & print guards | build + unit | `pnpm test && pnpm generate` | ✅ | ✅ green |
| 09-04-01 | 04 | 4 | TOUR-04 | T-09-06, T-09-SC | Targeted 4-project Phase 9 Playwright E2E per task + full repository zero-regression gate at plan level | e2e | `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `tests/unit/discoveryTour.test.ts` — unit tests for `TOUR-01` (`localStorage` schema/persistence), `TOUR-02` (step filtering + viewport-clamped positioning), `TOUR-03` (EN/DE i18n key parity)
- [x] `tests/e2e/discovery-tour.spec.ts` — Playwright E2E coverage for `TOUR-01`, `TOUR-02`, `TOUR-03`, `TOUR-04` across `desktop`, `mobile`, `reduced-motion`, `no-js`
- [x] Extend `playwright.config.ts` `testMatch` for `reduced-motion` and `no-js` projects to `/(?:motion|discovery-tour)\\.spec\\.ts/`

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 45s targeted
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated — full E2E 297 passed / 101 skipped / 0 failed; targeted Discovery Tour suite 35 passed.

## Validation Audit 2026-12-24

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |

## Validation Audit 2026-12-24

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
