---
phase: 02-model-importer-skeleton
plan: 02
subsystem: importer
tags: [importer, notion, gray-matter, vitest]
requires: [02-01]
provides:
  - offline `pnpm import:notion` (importer/cli.ts -> run.ts)
  - committed content/en/<type>/ markdown (15 pages) and public/notion/ assets (26)
affects: [02-03]
tech-stack:
  added: []
key-files:
  created:
    - markuswagner.cloud/importer/{discover,slug,assets,split,clean,write,run,cli}.ts
    - markuswagner.cloud/tests/importer/importer.test.ts
    - markuswagner.cloud/content/en/{experience,education,skills,certifications,project}/*.md
    - markuswagner.cloud/public/notion/**
decisions:
  - "Root page split by a single heading table: H1 My personal experience/Education/Certifications and H2 Resume -> skills; everything else (preamble with contact, Key Clients, Projects, CTA) skipped"
  - "Contact preamble (lines 1-60) is never emitted; tests assert no email/phone"
status: complete
metrics:
  tasks: 3
actuals:
  tokens: 14000
  tasks: 3
  commits: 3
plan_head_before: 5e4125fc7d01398ee576b041acc57cca48cd0921
plan_head_after: 5acf336e84755b66b16e275a651b9835bf0b9501
completed: 2026-12-06
---

# Phase 2 Plan 02: Offline Notion importer Summary

Offline importer that globs the root page by NFC name, splits it by heading into experience/education/skills/certifications plus Notion project subpages, rewrites and copies assets, and writes schema-valid, GENERATED-marked, byte-identical markdown.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Tracer: root page -> one experience page + assets | 50b909d |
| 2 | Heading split, clean, project pages | a520585 |
| 3 | Generated output, idempotency/offline/PII tests | 5acf336 |

## Verification
- `pnpm test`: 19/19 pass.
- `pnpm import:notion` run twice; `git diff --exit-code` on content/en and public/notion clean (idempotent). Output: 15 pages, 26 assets.
- No `mailto:`/`tel:`/email/phone strings in content/.

## Deviations from Plan

**1. [Rule 3 - structure] Extra modules** `importer/run.ts` (orchestration, importable by tests) and `importer/assets.ts` (link rewriting) added; cli.ts only parses args.

**2. [Scope] Company Projects pages also imported** as `project` pages with `kind: company` (personal ones `kind: personal`), not only Personal Projects and Articles. Placeholders ("Project Title", "Untitled") skipped; CSVs ignored.

**3. [Rule 1 - test bug]** The email regex flagged the filename `mediverbund-logo@2x.png`; regex tightened to exclude image extensions/digit-leading domains.

**4.** Skills chunk comes from `## Resume` (includes the Google Drive resume links, not PII under the email/phone rule). Education emitted as its own page since a distinct heading exists. The importer clears `content/en/<type>/` and `public/notion/` before writing (fully generated dirs).

Frontmatter `id` is emitted but dropped by Nuxt Content (per 02-01).

## Known Stubs
None.

## Self-Check: PASSED
Commits 50b909d, a520585, 5acf336 in HEAD; generated files present.
