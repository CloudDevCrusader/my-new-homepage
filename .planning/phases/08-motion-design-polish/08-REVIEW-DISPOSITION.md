---
phase: 08
review: 08-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Route-loading mask can get permanently stuck visible when a redirect returns to the current route"
  - id: CR-02
    severity: critical
    disposition: fixed
    title: "AI Assistant \"Stop\" and \"Retry\" controls are non-functional"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Duplicate `@import`, conflicting `@theme` Dracula tokens, and invalid CSS ordering at end of `main.css`"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Non-interactive `ProfilePicture` renders as a focusable `<button>` with no action or `type`"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "`ScrollToTop` leaks its `window` scroll listener and misses initial restored scroll position"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "`LanguageToggle` stays stuck open on focusout/outside click, animates `max-width` without reduced-motion guard, and vanishes without JS"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Impossible-state guard — `LanguageToggle` keeps scheduling hide timers after selector is already collapsed"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "`route-loading.client.ts` cancels the loading timer in `router.afterEach` before async `<Suspense>` page data resolves"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "`AssistantDrawer` blurs live streaming response text and shows no indicator during `'submitted'`"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "`motion.spec.ts` route-mask flash check is vacuous under `reduced-motion` and timing-sensitive on slow runners"
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "`ScrollToTop` hidden button stays in the accessibility tree and uses a redundant role word in `aria-label`"
  - id: IN-01
    severity: info
    disposition: open
    title: "Hardcoded English UI strings and labels on `/de` routes"
  - id: IN-02
    severity: info
    disposition: open
    title: "Dead `isText` prop, unused `message` property, non-null assertions, and redundant `fixed` wrappers"
  - id: IN-03
    severity: info
    disposition: open
    title: "Conflicting background utilities and minor reduced-motion omissions in `SpotlightButton`, `Navbar`, and `app.vue`"
  - id: IN-04
    severity: info
    disposition: open
    title: "Minor English locale typos and potential `v-for` key collision in `Social.vue`"
  - id: IN-05
    severity: info
    disposition: open
    title: "Unconditional 3x reload loop in `motion.spec.ts` section-reveal harness"
open: 6
total: 16
recorded: 2026-12-21T01:54:19.518Z
---

# Phase 08: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 08-REVIEW-FIX.md |
| CR-02 | critical | fixed | 08-REVIEW-FIX.md |
| WR-01 | warning | fixed | 08-REVIEW-FIX.md |
| WR-02 | warning | fixed | 08-REVIEW-FIX.md |
| WR-03 | warning | fixed | 08-REVIEW-FIX.md |
| WR-04 | warning | fixed | 08-REVIEW-FIX.md |
| WR-05 | warning | open | - |
| WR-06 | warning | fixed | 08-REVIEW-FIX.md |
| WR-07 | warning | fixed | 08-REVIEW-FIX.md |
| WR-08 | warning | fixed | 08-REVIEW-FIX.md |
| WR-09 | warning | fixed | 08-REVIEW-FIX.md |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
