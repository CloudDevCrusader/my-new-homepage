---
phase: "04"
slug: "en-vertical-slice"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-07"
---

# Phase 04 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.x |
| **Config file** | `markuswagner.cloud/vitest.config.ts` |
| **Quick run command** | `cd markuswagner.cloud && corepack pnpm exec vitest run tests/importer/phase4-*.test.ts` |
| **Full suite command** | `cd markuswagner.cloud && corepack pnpm test` |
| **Estimated runtime** | ~2 seconds |

---

## Sampling Rate

- **After every task commit:** Run `corepack pnpm exec vitest run tests/importer/phase4-*.test.ts`
- **After every plan wave:** Run `corepack pnpm test`
- **Before `/gsd-verify-work`:** Full suite must be green (99 tests)
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | SECT-03 | T-04-01 | Role split preserves source content, no external images | integration | `vitest run tests/importer/phase4-experience.test.ts` | ✅ | ✅ green |
| 04-01-02 | 01 | 1 | SECT-03, SECT-06 | T-04-01 | Idempotent re-import, PII still absent | integration | `vitest run tests/importer/phase4-experience.test.ts tests/importer/phase4-sections.test.ts` | ✅ | ✅ green |
| 04-02-01 | 02 | 2 | SECT-04, SECT-05 | T-04-05 | Kind split cannot leak company items into `/writing` | integration | `vitest run tests/importer/phase4-projects.test.ts` | ✅ | ✅ green |
| 04-02-02 | 02 | 2 | SECT-04, SECT-05 | T-04-05 | Detail kind mismatch → 404/null; DE→EN fallback | unit-behavioral | `vitest run tests/importer/phase4-composable.test.ts` | ✅ | ✅ green |
| 04-03-01 | 03 | 3 | SECT-03 | T-04-06 | Timeline renders only imported, PII-filtered fields | integration | `vitest run tests/importer/phase4-experience.test.ts` | ✅ | ✅ green |
| 04-03-02 | 03 | 3 | SECT-06 | T-04-06 | Certifications/education from imported content, `/notion/` images | integration | `vitest run tests/importer/phase4-sections.test.ts` | ✅ | ✅ green |
| 04-04-01 | 04 | 4 | SECT-01, SECT-02 | T-04-06 | Home contact is allowlisted only (no phone) | integration + e2e gate | `vitest run tests/importer/phase4-sections.test.ts` | ✅ | ✅ green |
| 04-04-02 | 04 | 4 | SECT-03, SECT-04, SECT-05 | T-04-07 | Featured/teaser data from imported collections | integration + e2e gate | `vitest run tests/importer/phase4-projects.test.ts` | ✅ | ✅ green |
| 04-05-01 | 05 | 5 | SECT-01..06 | T-04-07 | Canvas samples removed; layout/nav/footer/Resend intact | shell gate | `bash scripts/check-phase4.sh` | ✅ | ✅ green |
| 04-05-02 | 05 | 5 | SECT-01..06 | — | Full suite + idempotent import + static generate | gate | `corepack pnpm test && bash scripts/check-phase4.sh` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

- [x] `markuswagner.cloud/tests/importer/` — schema, importer, merge, integrity, PII, profile, collections
- [x] `markuswagner.cloud/tests/importer/phase4-*.test.ts` — project kind split, timeline order, sections, composable fallback
- [x] `markuswagner.cloud/scripts/check-phase4.sh` — leftover + rendered-output gate

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| SFC visual rendering (timeline, home sections) | SECT-01..06 | No `@nuxt/test-utils`; plain Vitest cannot resolve Nuxt `~~/` aliases | Run `mise exec node@26 -- node ./node_modules/nuxt/bin/nuxt.mjs generate` from `markuswagner.cloud/` and inspect `.output/public/en/*.html` (experience, about, works, writing, home) |
| DE prerendered HTML content | D-08 | `.output` is gitignored, so not part of the permanent suite | After generate, confirm `.output/public/de/works.html` contains EN project titles; logic covered by `phase4-composable.test.ts` |

---

## Validation Sign-Off

- [x] All tasks have automated verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-07
