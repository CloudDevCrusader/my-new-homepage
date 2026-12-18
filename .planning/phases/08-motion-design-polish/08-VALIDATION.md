---
phase: "8"
slug: "motion-design-polish"
status: draft
nyquist_compliant: false
wave_0_complete: true
created: "2026-12-18"
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.1.2 (unit/pure, `node` environment) and Playwright 1.66.0 (browser e2e against the static build) |
| **Config file** | `markuswagner.cloud/vitest.config.ts` (include `tests/**/*.test.ts`, `tests/assistant/**/*.spec.ts`); `markuswagner.cloud/playwright.config.ts` (projects desktop 1280x800, mobile 375x812, plus reduced-motion and no-js added by 08-01) |
| **Quick run command** | `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test` |
| **Full suite command** | `cd markuswagner.cloud && pnpm generate && pnpm test:e2e` (desktop + mobile; 08-01/02/03 also run `motion.spec.ts` on reduced-motion) |
| **Estimated runtime** | ~90 seconds for lint/typecheck/Vitest; ~3-5 minutes for generate + full Playwright |

---

## Sampling Rate

- **After every task commit:** Run `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test` (fast feedback; 139 Vitest tests)
- **After every plan wave:** Run `cd markuswagner.cloud && pnpm generate && pnpm test:e2e` plus the task's Playwright project set (desktop/mobile, and reduced-motion where the task adds motion or mask assertions)
- **Before `/gsd-verify-work`:** Full suite must be green, including `pnpm generate:cv` and the print/PDF checks
- **Max feedback latency:** ~90 seconds for the quick command; ~5 minutes for a full wave

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 08-01-01 | 01 | 1 | ANIM-01 | T-08-02 / T-08-04 / T-08-SC | Reveal is SSR-safe/progressive, reduced-motion and print force visible, animation.css deleted with no importers | e2e + file checks | `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts --project=desktop --project=reduced-motion --project=no-js` | ❌ new — created by 08-01-01 (motion.spec.ts + reduced-motion/no-js projects); ✅ main.css exists | ⬜ pending |
| 08-02-01 | 02 | 2 | ANIM-02 | T-08-03 / T-08-05 / T-08-SC | Focus ring not clipped/obscured; ScrollToTop out of tab order when hidden and reduced-motion aware; LanguageToggle cannot discard focus; aria-current; motion guards; EN/DE keys match | e2e + Vitest + grep gates | `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/navigation-and-i18n.spec.ts tests/e2e/phase6.spec.ts tests/e2e/phase7.spec.ts --project=desktop --project=reduced-motion` | ❌ new — created by 08-02-01 (motion.spec.ts cases); ✅ existing suites | ⬜ pending |
| 08-03-01 | 03 | 3 | ANIM-03, ANIM-04 | T-08-01 / T-08-06 / T-08-SC | Token/contrast/alias fixes; masks split into aria-hidden layer + polite live region; generate:cv PDFs; print emulation forces visible/animations off | e2e + script + grep gates | `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm generate:cv && pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/phase6.spec.ts tests/e2e/phase7.spec.ts --project=desktop --project=mobile --project=reduced-motion` | ❌ new — created by 08-03-01 (motion.spec.ts cases); ✅ existing suites | ⬜ pending |
| 08-03-02 | 03 | 3 | ANIM-01 | T-08-02 / T-08-04 / T-08-SC | Five section roots each carry exactly one v-reveal; hero/intro and prose/cards carry none; no layout shift | e2e + grep counts | `cd markuswagner.cloud && pnpm lint && pnpm typecheck && pnpm test && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts --project=desktop --project=reduced-motion` | ❌ new — created by 08-03-02 (motion.spec.ts cases) | ⬜ pending |

*Threat IDs are cross-registered: T-08-02 and T-08-04 live in 08-01-PLAN.md's STRIDE register, T-08-03 and T-08-05 in 08-02-PLAN.md, T-08-01 and T-08-06 in 08-03-PLAN.md, and T-08-SC is the shared package-integrity threat in all three.*

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

No separate Wave 0 is required: the scaffolding the old Wave 0 list named is created inside the tasks that own it.

- [x] `tests/e2e/motion.spec.ts` — created by 08-01 Task 1 (tracer), extended by 08-02 Task 2 (focus/guards/scroll behavior) and 08-03 Tasks 3-4 (tokens/print/mask/sections)
- [x] `playwright.config.ts` — 08-01 Task 1 adds the `reduced-motion` and `no-js` (`javaScriptEnabled: false`) projects; desktop/mobile unchanged
- [x] `app/directives/reveal.ts`, `app/plugins/reveal.ts`, `app/assets/style/motion.css` — 08-01 Task 1 implementation prerequisite for ANIM-01
- [x] Translation keys for new a11y labels — 08-02 Task 2 owns the en/de inventory (scroll_to_top, language_open, language_close, language_english, language_german, social_go_to, project_link)
- [x] `pnpm generate` before e2e — every task verify includes `pnpm generate` before the Playwright command; the config serves `.output/public`
- [x] Optional `@axe-core/playwright` scanner — N/A — not adopted (R8): no new dependencies, and the existing harness asserts computed focus/contrast/visibility directly

*No Wave 0 install or scaffold task is required; the items above are task deliverables, not pre-task stubs.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PDF page count and extracted text for both EN/DE CVs | ANIM-03, ANIM-04 | `generate:cv` only asserts size and the `%PDF-` header; no PDF parser is installed and R8 forbids adding one | Run `pnpm generate:cv`, open `public/cv/markus-wagner-cv-en.pdf` and `-de.pdf`, confirm every section/page and extract/search text for key section headings |
| Polite live-region announcement by a screen reader | ANIM-04 | Playwright can assert DOM/aria state, not the assistive-technology announcement | With VoiceOver/NVDA, stream an assistant response and a client-side route change; confirm one polite announcement per state and no double announcement |
| OS-level reduced motion across platforms/browsers | ANIM-01, ANIM-04 | Playwright emulates the media query; it does not exercise OS settings or assistive-tech interplay | Enable Reduce Motion at the OS level on macOS/Windows/iOS/Android, reload EN/DE home/about/experience/project pages, confirm content visible with no reveal and static masks |
| Forced colors / high contrast | ANIM-02, ANIM-03 | Not emulated in the current Playwright projects | Enable forced colors, tab through nav/cards/buttons/footer, confirm the 2px ring uses Highlight and text/background remain readable |
| 200% zoom at 320px in a real browser | ANIM-03 | Playwright viewport emulation approximates but does not replace browser zoom | Set 200% zoom at 320px width, scroll each section, confirm no horizontal overflow, clipped rings or unreadable text |
| View Transitions visual behavior with and without reduce motion | ANIM-04 | Reduced-motion skipping is implemented by Nuxt's plugin; the visual result is best confirmed by eye | Navigate between routes with motion on and off, confirm one fade (no double fade/delay) and no transition under reduce |
| Print/PDF visual completeness beyond automated visibility | ANIM-03, ANIM-04 | Automated checks assert computed visibility/animations; page count and text are manual | Print `/en/cv` and `/de/cv` and the PDF smoke output, confirm every section, no reveal-hidden content, no animations |

*If none: "All phase behaviors have automated verification."* — not applicable; the rows above remain manual.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify (4 task rows across 3 plans, every row has a command)
- [x] Wave 0 covers all MISSING references (no separate Wave 0; scaffolding is task-owned)
- [x] No watch-mode flags
- [x] Feedback latency < 300s for the quick command
- [ ] `nyquist_compliant: true` set in frontmatter after the full suite and `pnpm generate:cv` are green

**Approval:** pending (set to validated by `/gsd:validate-phase` after execution)