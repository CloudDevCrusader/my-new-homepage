---
phase: 09
review: 09-REVIEW.md
findings:
  - id: W-01
    severity: warning
    disposition: open
    carried: true
    title: "Boolean coercion of runtime config string value"
  - id: W-02
    severity: warning
    disposition: open
    carried: true
    title: "Hardcoded EN/DE strings bypass i18n system"
  - id: W-03
    severity: warning
    disposition: open
    carried: true
    title: "Hardcoded aria-labels and button text not localized"
  - id: W-04
    severity: warning
    disposition: open
    carried: true
    title: "Fragile Nuxt devalue payload manipulation in test helpers"
  - id: W-05
    severity: warning
    disposition: open
    carried: true
    title: "Stale spotlight position when target element is removed from DOM"
  - id: W-06
    severity: warning
    disposition: open
    carried: true
    title: "Inefficient translation function recreates object on every call"
  - id: I-01
    severity: info
    disposition: open
    carried: true
    title: "Hardcoded personal information in app config"
  - id: I-02
    severity: info
    disposition: open
    carried: true
    title: "Hardcoded Calendly URL"
  - id: I-03
    severity: info
    disposition: open
    carried: true
    title: "No cache control headers on flags endpoint"
  - id: I-04
    severity: info
    disposition: open
    carried: true
    title: "memoryStatus not cached from localStorage on first access"
  - id: I-05
    severity: info
    disposition: open
    carried: true
    title: "Shell variable interpolation in Playwright webServer command"
  - id: WR-001
    severity: warning
    disposition: open
    title: "Locale label key mismatch — `language_en`/`language_de` vs `language_english`/`language_german`"
  - id: WR-002
    severity: warning
    disposition: open
    title: "Score badge checks `item.to` but search index uses `id`"
  - id: WR-003
    severity: warning
    disposition: open
    title: "Hardcoded EN/DE strings bypass i18n system"
  - id: IN-001
    severity: info
    disposition: open
    title: "`as never` cast bypasses type checking on collection query options"
  - id: IN-002
    severity: info
    disposition: open
    title: "`kind` field accessed via ad-hoc type cast"
  - id: IN-003
    severity: info
    disposition: open
    title: "`getNavigation` result type-asserted"
  - id: IN-004
    severity: info
    disposition: open
    title: "Unsound type predicate in `projectMeta`"
  - id: IN-005
    severity: info
    disposition: open
    title: "Command ID contains regex-special character `?`"
  - id: IN-006
    severity: info
    disposition: open
    title: "`hookOnce('page:loading:end')` promise may never resolve"
  - id: IN-007
    severity: info
    disposition: open
    title: "Unnecessary optional chaining on always-defined computed"
  - id: IN-008
    severity: info
    disposition: open
    title: "Hardcoded personal information in app config"
open: 22
total: 22
recorded: 2026-12-24T03:47:41.279Z
---

# Phase 09: Code Review Disposition

The first 11 rows are carried from the earlier full review and were not present in the incremental review. The remaining rows are from the current incremental review. Earlier `W-`/`I-` IDs are preserved as recorded.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| W-01 | warning | open | carried — not in current review |
| W-02 | warning | open | carried — not in current review |
| W-03 | warning | open | carried — not in current review |
| W-04 | warning | open | carried — not in current review |
| W-05 | warning | open | carried — not in current review |
| W-06 | warning | open | carried — not in current review |
| I-01 | info | open | carried — not in current review |
| I-02 | info | open | carried — not in current review |
| I-03 | info | open | carried — not in current review |
| I-04 | info | open | carried — not in current review |
| I-05 | info | open | carried — not in current review |
| WR-001 | warning | open | 09-REVIEW.md |
| WR-002 | warning | open | 09-REVIEW.md |
| WR-003 | warning | open | 09-REVIEW.md |
| IN-001 | info | open | 09-REVIEW.md |
| IN-002 | info | open | 09-REVIEW.md |
| IN-003 | info | open | 09-REVIEW.md |
| IN-004 | info | open | 09-REVIEW.md |
| IN-005 | info | open | 09-REVIEW.md |
| IN-006 | info | open | 09-REVIEW.md |
| IN-007 | info | open | 09-REVIEW.md |
| IN-008 | info | open | 09-REVIEW.md |
