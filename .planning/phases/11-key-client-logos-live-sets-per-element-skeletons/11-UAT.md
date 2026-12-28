---
status: diagnosed
phase: 11-key-client-logos-live-sets-per-element-skeletons
source: [11-VERIFICATION.md]
started: 2026-12-28T01:02:30Z
updated: 2026-12-28T01:37:01.662Z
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
  root_cause: "Authorization/process failure: Phase 11 publicly renders all 8 imported logos, but Phase 6 owner/legal clearance is unrecorded. The publish checklist has unchecked NDA/trademark sign-offs and lacks the eight-logo inventory; tracking was incorrectly treated as resolution."
  artifacts:
    - path: ".planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md"
      issue: "NDA/trademark sign-off boxes remain unchecked and the eight new logo assets are absent from the clearance inventory."
    - path: "app/components/home/KeyClients.vue"
      issue: "Publicly renders all imported logos without a clearance gate."
    - path: "scripts/check-phase6.sh"
      issue: "Verifies checklist presence only, not actual per-logo approval."
    - path: ".planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-RESEARCH.md"
      issue: "Marks clearance resolved through tracking rather than owner confirmation."
  missing:
    - "Owner/legal per-logo approval for public advertising use, or removal/anonymization of unapproved logos."
    - "Reconcile all eight logo assets and EN/DE client entries with the Phase 6 publish gate."
  debug_session: .planning/debug/owner-logo-display-clearance.md

- gap_id: G-11-4
  truth: "When an `audioEmbeds` entry omits `title`, `HomeLiveSets.vue` header renders `SoundCloud` or `Mixcloud` with no blank label."
  status: failed
  reason: "User reported: when does it omit? it doesnt show"
  severity: major
  test: 4
  root_cause: "The normal import pipeline makes title effectively mandatory: parseAudioEmbed assigns explicit provider titles, so production data never exercises the optional-title fallback. Schema and runtime guard permit omission, but no component/E2E test supplies a title-less entry."
  artifacts:
    - path: "app/utils/audioEmbeds.ts"
      issue: "parseAudioEmbed unconditionally assigns SoundCloud Playlist and Mixcloud Live Sets titles."
    - path: "content/en/profile/profile.md"
      issue: "Generated profile contains explicit embed titles."
    - path: "content/de/profile/profile.md"
      issue: "Generated profile contains explicit embed titles."
    - path: "app/components/home/LiveSets.vue"
      issue: "Provider-label fallback exists but normal imported data never reaches it."
    - path: "tests/e2e/phase11.spec.ts"
      issue: "No component/E2E case supplies an audioEmbeds entry without title."
  missing:
    - "Align import or fixture semantics with the optional-title contract."
    - "Verify the provider-label fallback using a genuinely title-less rendered entry."
  debug_session: .planning/debug/audio-embed-title-fallback.md
