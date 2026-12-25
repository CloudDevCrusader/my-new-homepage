# Phase 10: Design Refresh & Content - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-25
**Phase:** 10-Design Refresh & Content
**Areas discussed:** Visual variants/themes, UI-review findings, Content adjustment

---

## Visual variants/themes

| Option | Description | Selected |
|--------|-------------|----------|
| Extend existing theme picker | Reuse usePortfolioTheme + themes.ts 5-theme engine; add variant themes to the same picker | ✓ |
| Separate opt-in variant toggle | A distinct toggle (opt-in) separate from the theme picker | |
| New default theme + opt-out variants | Replace default theme; variants available as opt-out rather than opt-in | |

**User's choice:** Extend existing theme picker

| Option | Description | Selected |
|--------|-------------|----------|
| 2-3 variants (light/dark/neo) | Small, curated set with clear names | ✓ |
| 4+ variants (themed collections) | Larger set organized by style | |
| You decide | Agent discretion | |

**User's choice:** 2-3 variants (light/dark/neo)

| Option | Description | Selected |
|--------|-------------|----------|
| Opt-in only (current default stays) | Variants are additional choices; default theme unchanged | ✓ |
| One variant becomes new default | Pick one variant as the new site-wide default | |
| You decide | Agent discretion | |

**User's choice:** Opt-in only (current default stays)

| Option | Description | Selected |
|--------|-------------|----------|
| Inside ThemePicker.vue | Add variant options alongside existing themes in the same settings panel | ✓ |
| Adjacent to ThemePicker | Separate toggle button next to ThemePicker in default.vue navbar/settings area | |
| You decide | Agent discretion | |

**User's choice:** Inside ThemePicker.vue

**Notes:** 2-3 variants (light/dark/neo), opt-in only, toggle inside ThemePicker.vue, existing default theme unchanged.

---

## UI-review findings

| Option | Description | Selected |
|--------|-------------|----------|
| Build-breaking + collisions first | Fix await build failure, chrome↔navbar collision, mobile toast↔dialog overlap | ✓ |
| Visual polish (typography/spacing) | Fix toast title/tooltip/button typography deviations and off-scale gap-3 | |
| You decide | Agent discretion | |

**User's choice:** Build-breaking + collisions first

| Option | Description | Selected |
|--------|-------------|----------|
| Targeted patches only | Fix specific findings without redesigning pages | |
| Broader redesign pass | Address findings across all surfaces: home/hero, section lists, detail pages, CV/print, navigation/footer/command palette | ✓ |
| You decide | Agent discretion | |

**User's choice:** Broader redesign pass

| Option | Description | Selected |
|--------|-------------|----------|
| EN+DE parity | All redesign fixes apply to both EN and DE surfaces simultaneously | ✓ |
| EN-first, DE catch-up | Fix EN surfaces first; DE parity handled as a separate pass | |
| You decide | Agent discretion | |

**User's choice:** EN+DE parity

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, include palette | Command palette gets visual fixes too | ✓ |
| No, keep palette separate | Command palette changes deferred | |
| You decide | Agent discretion | |

**User's choice:** Yes, include palette

| Option | Description | Selected |
|--------|-------------|----------|
| Fix in same pass | Address typography and spacing deviations alongside collision/build fixes | ✓ |
| Defer to later pass | Fix collisions and build break now; typography/spacing later | |
| You decide | Agent discretion | |

**User's choice:** Fix in same pass

**Notes:** Build-breaking await in useContentSearchIndex.ts:87:20, chrome↔navbar collision at 768px (/de), mobile toast↔dialog overlap, gap-3, typography deviations — all fixed in same pass with EN+DE parity, including command palette.

---

## Content adjustment

| Option | Description | Selected |
|--------|-------------|----------|
| Notion re-import only | All content changes flow through notion-export/ → pnpm import:notion | |
| i18n overrides for DE, Notion for EN | EN from Notion re-import; DE adjustments via importer/overrides/de/ | |
| Mixed approach | Some via Notion re-import, some via i18n override files (MDC pages) | ✓ |

**User's choice:** Mixed approach

| Option | Description | Selected |
|--------|-------------|----------|
| Strict EN+DE parity | Every EN change has matching DE change before Phase 10 completes | |
| EN-first, DE catch-up | EN content adjusted first; DE parity in follow-up pass | ✓ |
| You decide | Agent discretion | |

**User's choice:** EN-first, DE catch-up

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, full PII re-review | Run PII allowlist check on all adjusted content; phone off by default | ✓ |
| No, existing allowlist sufficient | Trust existing Phase 3 PII allowlist | |
| You decide | Agent discretion | |

**User's choice:** Yes, full PII re-review

| Option | Description | Selected |
|--------|-------------|----------|
| Notion/i18n only | All content flows through Notion export + i18n overrides; no hand-authored MDC | ✓ |
| Limited MDC hand-authoring | Hand-author new homepage section content directly in MDC pages | |
| You decide | Agent discretion | |

**User's choice:** Notion/i18n only

**Notes:** Mixed approach (Notion re-import + i18n overrides + MDC pages), EN-first DE catch-up, full PII re-review, no hand-authored MDC content.

---

## the agent's Discretion

None explicitly deferred — all decisions were user-made.

---

## Deferred Ideas

- New homepage sections (stats, timeline, testimonials) — not discussed in this session
- Multi-route guided tours that auto-navigate across /works, /experience, /cv mid-tour (from Phase 9)
- Analytics event tracking per tour step (from Phase 9)
- DE translation content (v2, deferred per REQUIREMENTS.md)
- Tag filtering from skill to project, contact form, open-to-work banner, photo (v2 deferred)
