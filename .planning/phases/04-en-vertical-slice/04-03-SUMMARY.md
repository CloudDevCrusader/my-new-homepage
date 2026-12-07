---
phase: 04-en-vertical-slice
plan: 03
subsystem: experience-and-about
tags: [nuxt, experience, timeline, about, certifications, education]
requires: [04-01, 04-02]
provides:
  - "/experience vertical timeline from experience_<locale> (optional limit prop for the home teaser)"
  - "About page rendered from profile_<locale> body + Education and Certifications"
affects: [04-04, 04-05]
tech-stack:
  added: []
  patterns: [useImported queries in components, ContentRenderer with arbitrary-variant image constraints]
key-files:
  created:
    - markuswagner.cloud/app/components/experience/Timeline.vue
    - markuswagner.cloud/app/components/experience/TimelineItem.vue
    - markuswagner.cloud/app/components/about/Certifications.vue
  modified:
    - markuswagner.cloud/app/pages/experience.vue
    - markuswagner.cloud/app/components/content/About.vue
    - markuswagner.cloud/content/en/4.about.md
    - markuswagner.cloud/nuxt.config.ts
decisions:
  - "Timeline sorts via queryImportedList order ASC, which is newest-first for the imported role files"
  - "About shows profile body then Education and Certifications; Canvas profile picture, signature and stack section dropped"
  - "TimelineItem hides non-/notion/ logos and open-ended roles render only the start date (no placeholder text)"
metrics:
  duration: ~6min
  completed: 2026-12-07
status: complete
actuals:
  tokens: 3100
  tasks: 2
  commits: 2
  plan_head_before: f5b3f9855dfbe8ff5b5a460fe13b036cbbbd26d0
  plan_head_after: d133167f40fd80392ca4b0c102235166d9fd4df6
---

# Phase 4 Plan 3: Experience timeline and About certifications Summary

`/experience` now renders a Canvas-styled vertical timeline of the 9 imported roles, and the About page shows the imported profile body followed by Education and Certifications.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Tracer: /experience renders the timeline from role files | 8ec6873 |
| 2 | About page with certifications and education from imported content | d133167 |

Tracer gate: automated-only `<verify>` (typecheck + lint) re-ran clean, and an end-to-end `generate` confirmed `/en/experience` and `/de/experience` render company names and `/notion/` logos before expanding.

## Verification

- `pnpm typecheck`: exit 0; `pnpm lint`: exit 0.
- `pnpm generate`: exit 0; build complete in ~12s.
- `/en/experience.html` and `/de/experience.html` exist and contain `Wirl Ingenieure`, `k+k information services`, `Full Stack Cloud-Developer` and `/notion/logo.png`.
- `/en/about.html` exists and contains `certif` (the pre-render grep gate), plus `Education`, `Hi, my name is Markus` and `/notion/aws-solution-architect.png`; certificate/badge images resolve to `/notion/`.

## Deviations from Plan

- **Inherited from 04-02 (not a new deviation):** removed the temporary `nitro.prerender.ignore: ['/en/experience', '/de/experience']` from `nuxt.config.ts` now that the route exists; the plan 04-02 summary explicitly required this in 04-03.
- **Environment note:** `better-sqlite3` in `node_modules` is compiled for Node 26 (NODE_MODULE_VERSION 147) while the default shell Node is 24 (137), so `generate` fails on the default runtime. `generate` was run via `mise exec node@26.14.0` using the pinned pnpm 11.29.0 binary. No repo/config change was made for this.
- **Pre-existing file reused:** the untracked `app/pages/experience.vue` from a prior attempt matched the plan (i18n navigation label + `useSeoMeta` + `Divider` + `<ExperienceTimeline />`) and was kept as-is.
- **About simplification:** dropped `AboutProfilePicture`, `AboutSignature` and the Canvas `stack` section from `About.vue`; the app config `profile.picture` is currently empty, and the plan specifies profile body → Education → Certifications. The stack removal is consistent with D-05 (sample content removal in this phase).

## Known Stubs

None.

## Threat Flags

None — components only render already-imported, PII-filtered profile/experience content; images are restricted to `/notion/`.

## Self-Check: PASSED
