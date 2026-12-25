---
phase: 10
slug: design-refresh-content
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-25"
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.1.2 + Playwright ^1.66.0 |
| **Config file** | `vitest.config.ts`, `playwright.config.ts` |
| **Quick run command** | `pnpm vitest run tests/unit/themes.test.ts -x` |
| **Full suite command** | `pnpm test` + `pnpm test:e2e` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm vitest run tests/unit/themes.test.ts -x`
- **After every plan wave:** Run `pnpm test` + `pnpm test:e2e`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 1 | DSGN-01 | T-10-01 | Build passes after `useContentSearchIndex` fix | build verification | `pnpm generate` | ❌ Wave 0 | ⬜ pending |
| 10-01-02 | 01 | 1 | DSGN-01 | T-10-02 | No chrome↔navbar overlap at 768px /de | E2E visual | `pnpm test:e2e` | ✅ | ⬜ pending |
| 10-01-03 | 01 | 1 | DSGN-01 | T-10-03 | No mobile toast↔dialog overlap on tour Start | E2E | `pnpm test:e2e` | ✅ | ⬜ pending |
| 10-01-04 | 01 | 1 | DSGN-01 | T-10-04 | Typography scale compliance (16/600 toast, 12/600 tooltip, 400/600 buttons) | visual regression | E2E capture + computed style check | ❌ Wave 0 | ⬜ pending |
| 10-02-01 | 02 | 2 | DSGN-02 | T-10-05 | Notion import produces valid frontmatter | unit | `pnpm vitest run tests/importer/` | ✅ | ⬜ pending |
| 10-02-02 | 02 | 2 | DSGN-02 | T-10-06 | PII allowlist check passes (phone off by default) | unit | `pnpm vitest run tests/assistant/pii.test.ts` | ✅ | ⬜ pending |
| 10-04-01 | 04 | 4 | DSGN-04 | T-10-07 | Theme variants switch without build errors | unit + build | `pnpm vitest run tests/unit/themes.test.ts` + `pnpm generate` | ✅ | ⬜ pending |
| 10-04-02 | 04 | 4 | DSGN-04 | T-10-08 | WCAG AA contrast on variant palettes | manual | Visual inspection + contrast checker | ❌ Wave 0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/e2e/` coverage for 768px /de chrome↔navbar non-overlap — covers DSGN-01 D-05
- [ ] `tests/e2e/` coverage for mobile toast↔dialog overlap regression — covers DSGN-01 D-05
- [ ] Automated typography scale test (toast title 16/600, tooltip 12/600, buttons 400/600) — covers DSGN-01 D-09
- [ ] `tests/unit/themes.test.ts` extension for variant ThemeId entries — covers DSGN-04 D-01
- [ ] WCAG contrast validation step for variant palettes — covers DSGN-04 (manual, no automated tool)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| WCAG AA contrast on variant palettes | DSGN-04 | No automated contrast test tool configured | Visual inspection + contrast checker against W3C SC 1.4.3 (4.5:1 normal / 3:1 large) |

*All other phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
