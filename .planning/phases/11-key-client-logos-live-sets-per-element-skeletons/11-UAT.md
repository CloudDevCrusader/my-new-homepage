---
status: complete
phase: 11-key-client-logos-live-sets-per-element-skeletons
source: [11-VERIFICATION.md]
started: 2026-12-28T01:02:30Z
updated: 2026-12-28T01:34:37.419Z
---

## Current Test

[testing complete]

## Tests

### 1. Visual legibility and aesthetic balance of all 8 Key Client logo plates across all 8 themes
expected: All 8 logos appear crisp, centered, and balanced inside uniform white plates on all 8 themes across desktop and mobile.
result: pass

### 2. Owner NDA / public display clearance for all 8 client logos
expected: Site owner confirms legal permission to display all 8 client logos publicly before production launch (cross-reference Phase 6 `PUBLISH-CHECKLIST.md`).
result: issue
reported: "wrong how can we use them just as advertisement?"
severity: major

### 3. Real third-party audio playback inside clicked SoundCloud and Mixcloud iframes
expected: Click `Load SoundCloud player` and `Load Mixcloud player` on `/en` and `/de`: players render cleanly within their fixed slots, audio plays without console/sandbox errors (check `WR-07`), and `Unload player` cleanly tears down the frame. Also note `WR-01` (no load timeout fallback if blocked).
result: pass

### 4. Omitted optional embed title DOM fallback (11-03 backstop)
expected: When an `audioEmbeds` entry omits `title`, `HomeLiveSets.vue` header renders `SoundCloud` or `Mixcloud` with no blank label.
result: issue
reported: "when does it omit? it doesnt show"
severity: major

### 5. Print immediately before scrolling & slow-navigation print/a11y check
expected: Open `/en` fresh and invoke Print immediately without scrolling — confirm all 8 client logos render (check `WR-08` `loading="lazy"` behavior) and concise readable SoundCloud/Mixcloud links appear.
result: pass

## Summary

total: 5
passed: 3
issues: 2
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-11-2
  truth: "Site owner confirms legal permission to display all 8 client logos publicly before production launch (cross-reference Phase 6 `PUBLISH-CHECKLIST.md`)."
  status: failed
  reason: "User reported: wrong how can we use them just as advertisement?"
  severity: major
  test: 2
  artifacts: []
  missing: []

- gap_id: G-11-4
  truth: "When an `audioEmbeds` entry omits `title`, `HomeLiveSets.vue` header renders `SoundCloud` or `Mixcloud` with no blank label."
  status: failed
  reason: "User reported: when does it omit? it doesnt show"
  severity: major
  test: 4
  artifacts: []
  missing: []
