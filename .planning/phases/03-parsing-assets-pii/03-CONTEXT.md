# Phase 3: Parsing, assets, PII - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Complete the importer started in Phase 2: merge CSV metadata into project frontmatter, enforce asset integrity, drop and report placeholders/orphans, import the intro as a `profile` page, and publish contact details only through an explicit allowlist. No rendering work beyond what Phase 2 provides (Phase 4).

</domain>

<decisions>
## Implementation Decisions

### Intro and contact (IMPORT-04, IMPORT-05)
- **D-01:** Import the intro as a `profile` page (type `profile`). The raw contact block (root page lines ~10-60: email, phone, LinkedIn asides, job-search note) is NEVER copied.
- **D-02:** Contact details come only from an explicit allowlist file (committed, e.g. `importer/contact-allowlist.json`). Allowed by default: email and LinkedIn. The phone number is excluded by default (it can be enabled only by adding it to the allowlist). The duplicate LinkedIn entry is deduped.
- **D-03:** A test fails if any email/phone/`tel:`/`mailto:` string appears in generated output that is not allowlisted.
- **D-04:** The "Key Strengths" and job-search note text may be imported into the profile body only if they contain no contact data (check by the D-03 test).

### CSV merge (IMPORT-02)
- **D-05:** Merge `*_all.csv` columns (Date, Milestone, My Participation, Project Description, Tags, Technologies, URL, Link) into the frontmatter of each project record. The markdown page body stays as it is. On conflicts the CSV wins. Match page to CSV row by normalized title (NFC, trimmed, case-insensitive; handles trailing spaces like `Apollo KPI Dashboard `).
- **D-06:** Handle the BOM, quoted multiline cells, hash suffixes, NFC/NFD names and URL-encoded paths. The Phase 2 frontmatter schema gains optional fields for the merged columns (still only `id` and `title` required).

### Asset integrity (IMPORT-02, IMPORT-03)
- **D-07:** Any referenced local asset or internal link that does not resolve under `public/notion/` FAILS the import. External `https` links are left untouched.
- **D-08:** Placeholder pages (`Untitled`, `Project Title`) and orphan CSVs (e.g. `Projects …csv` with no pages) are dropped and listed in an import report (console output, deterministic order). No report file is committed unless trivial.

### the agent's Discretion
- Report format and CSV library choice (csv-parse was dropped in Phase 2 research; add it behind the dependency gate or parse the simple CSV with a small tested parser).
- Allowlist file shape and location.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` Phase 3, `.planning/REQUIREMENTS.md` IMPORT-02..05
- `.planning/phases/02-model-importer-skeleton/02-CONTEXT.md`, `02-02-SUMMARY.md` (importer layout: `importer/run.ts`, `assets.ts`, `write.ts`)
- `.planning/research/PITFALLS.md` — Notion export quirks, PII
- `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` (intro and contact lines 1-60)
- `notion-export/Markus Wagner’s Portfolio/*_all.csv`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `markuswagner.cloud/importer/*` (discovery, NFC slugging, asset copying, deterministic writer, `import:notion`), `schemas/content-frontmatter.ts`, 22 vitest tests against the real export.

### Established Patterns
- Tests run on the real `notion-export/`; output is idempotent and carries a GENERATED marker.

### Integration Points
- `content/en/profile/`, project frontmatter fields, `importer/contact-allowlist.json`.

</code_context>

<specifics>
## Specific Ideas

- The CSV `URL ` column header has a trailing space; match headers trimmed.

</specifics>

<deferred>
## Deferred Ideas

- Report-file format (left to the agent).
- DE content: Phase 5.

</deferred>
