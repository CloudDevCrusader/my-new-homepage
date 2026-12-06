---
phase: 01-de-template
plan: 03
subsystem: app-chrome
tags: [identity, cleanup, ci]
requires: []
provides: [markus-wagner-identity, clean-repo-leftovers]
affects: [markuswagner.cloud/app, markuswagner.cloud/.github, .github/copilot-instructions.md]
key-files:
  created: [markuswagner.cloud/public/assets/mw-sign-dark.svg, markuswagner.cloud/public/assets/mw-sign-light.svg]
  modified: [markuswagner.cloud/app/app.config.ts, markuswagner.cloud/app/components/Logo.vue, markuswagner.cloud/README.md, markuswagner.cloud/.github/workflows/build.yml, .github/copilot-instructions.md]
decisions:
  - Text logo and signature only; no invented artwork
status: complete
commits: 3
plan_head_before: cbcaf9dd0d35ec93170bd134afad6aab8c800a7f
plan_head_after: 10468a6c6f76d172be7428d505d887a8f4d48c19
---

# Phase 1 Plan 03: Markus Wagner identity and repo cleanup Summary

Replaced Hugo Richard identity with Markus Wagner (name, email jobsearch@markuswagner.cloud and LinkedIn from the Notion export, URL https://markuswagner.cloud), removed phone, booking link and analytics, removed Docker/LICENSE/funding/renovate/issue templates, CI now runs generate, typecheck and lint, and the root copilot-instructions describe the real layout.

Commits: 84a5bad (task 1), f562470 (task 2), 10468a6 (task 3). The `commits: 3` count is the three task commits; `git rev-list` over the range shows 4 because a concurrent plan 01-01 commit landed in between.

## Deviations from Plan

- **[Rule 3 - Blocking] Logo path:** the logo is `app/components/Logo.vue`, not `layout/Logo.vue`; edited there. Footer's `<Logo :size="8" />` changed to `<Logo />`.
- **[Rule 3] Phone/booking removal required more files:** removed the phone row and MeetingButton usage in `content/Contact.vue`, `home/CTA.vue`, and deleted `MeetingButton.vue` (it depended on the removed `meetingLink`). The `global.meeting` i18n key is now unused (owned by the i18n plan).
- **[Rule 3] Signature.vue** was an inline SVG; rewritten to `<img>` of the mw-sign SVGs with light/dark switching.
- **CTA.vue:** the Vercel deploy button was removed; the section keeps the contact link (no mailto added).
- **Branch:** work was committed on `main` (git `branching_strategy: none`, per orchestrator instruction), not a phase branch.
- **Not touched:** pull_request_template.md, release.yml, label-pr.yml, semantic-pull-request.yml contained no template references.

## Owner follow-ups

- `public/og.png`, favicons, android-chrome icons and apple-touch-icon likely still show template branding; `site.webmanifest` has empty name/short_name. No replacement artwork exists.
- `picture` in app.config is empty (no avatar); profile picture components may need an image.
- `job: 'Software Engineer'` and seo description are placeholders to refine.
- `.env.example` references only Resend (fine).

## Verification

Task 1 and 2 and 3 automated verify commands all passed.

## Known Stubs

- `app.config.ts` `profile.picture: ''` (owner to supply image).

## Self-Check: PASSED
