---
phase: "9"
slug: "discovery-tour"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-23"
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
| **Estimated runtime** | ~2s unit / ~45s full E2E |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test tests/unit/discoveryTour.test.ts && pnpm lint && pnpm typecheck`
- **After every plan wave:** Run `pnpm generate && pnpm exec playwright test tests/e2e/discovery-tour.spec.ts`
- **Before `/gsd-verify-work`:** Full suite (`pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm test:e2e`) must be green
- **Max feedback latency:** 45 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 09-01-01 | 01 | 1 | TOUR-01, TOUR-02, TOUR-03 | T-09-01, T-09-SC | Default-off `discovery-tour` flag, strict `localStorage` schema validation, EN/DE i18n parity | unit | `pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts` | ❌ W0 | ⬜ pending |
| 09-02-01 | 02 | 2 | TOUR-01, TOUR-02, TOUR-03 | T-09-02, T-09-03, T-09-SC | `try/catch` storage guard, zero raw HTML rendering, bottom-left mobile/print-safe toaster shell | build + unit | `pnpm test tests/unit/discoveryTour.test.ts tests/server/flags.test.ts && pnpm generate` | ❌ W0 | ⬜ pending |
| 09-03-01 | 03 | 3 | TOUR-01, TOUR-02, TOUR-03 | T-09-04, T-09-05, T-09-SC | Flag-gated `TourTrigger`, reactive zero-step notice, focus trap/restore, keyboard nav, observer/timer teardown, reduced-motion & print guards | build + unit | `pnpm test && pnpm generate` | ❌ W0 | ⬜ pending |
| 09-04-01 | 04 | 4 | TOUR-04 | T-09-06, T-09-SC | Targeted 4-project Phase 9 Playwright E2E per task + full repository zero-regression gate at plan level | e2e | `pnpm exec playwright test tests/e2e/discovery-tour.spec.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/unit/discoveryTour.test.ts` — unit tests for `TOUR-01` (`localStorage` schema/persistence), `TOUR-02` (step filtering + viewport-clamped positioning), `TOUR-03` (EN/DE i18n key parity)
- [ ] `tests/e2e/discovery-tour.spec.ts` — Playwright E2E coverage for `TOUR-01`, `TOUR-02`, `TOUR-03`, `TOUR-04` across `desktop`, `mobile`, `reduced-motion`, `no-js`
- [ ] Extend `playwright.config.ts` `testMatch` for `reduced-motion` and `no-js` projects to `/(?:motion|discovery-tour)\.spec\.ts/`

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 45s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
