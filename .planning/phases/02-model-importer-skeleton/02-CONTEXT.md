# Phase 2: Model + importer skeleton - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Define ONE Zod schema module used by both the importer and `content.config.ts`, add per-locale collections (`*_en`, `*_de`) for the new unified types, and an offline `pnpm import:notion` that writes committed output, with vitest for parsers. Deep parsing of the real export, CSV merge and PII allowlisting are Phase 3; rendering is Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Model and Canvas collections
- **D-01:** Add NEW unified collections alongside the existing Canvas ones (`content`, `articles`, `projects`, `faq` x en/de). Canvas collections are removed in Phase 4 when the sections render from the new model. Do not break the Phase 1 site in this phase.
- **D-02:** New unified record types: `experience`, `education`, `project` (company and personal, distinguished by a `kind` field), `skill`, `certification`, `profile`. Only `id` and `title` (or `position` for experience) are required; everything else optional (MODEL-02). Images/links are plain strings, not `.url()`.
- **D-03:** Per-locale collections are generated in a loop from the same schema (`experience_en`, `experience_de`, ...).

### Experience record (from the Notion "My personal experience" section)
The export HAS 9 dated roles plus an Education section (corrects the earlier research). Each role maps to:
- `from` and `to` (from the `## 2023-11—` / next-line date pair; `to` optional/null means present)
- `position` (the `## Full Stack Cloud-Developer` heading)
- `company` name and `companyUrl` (the line after the position, link optional, trailing "(Freelance)"/"(Part Time)" kept as `employmentType`)
- `logo` (the image under the date, copied to `public/notion/`)
- `summary` (the intro bullet under the logo, i.e. the job description)
- `coreBusiness[]` (bullets under `### Core Business`)
- `tasks[]` (bullets under `### My Tasks` / `### Core Tasks:`)
- optional `photo` (decorative image before the date) and `note` (the `<aside>` callout)
- **D-04:** One markdown file per role with frontmatter plus body sections (not YAML/JSON data files).

### SIMPLIFICATION (supersedes D-02, D-04 and the experience record fields above)
- **D-07:** Simplified approach: the importer copies and cleans the Notion markdown into `content/en/` with minimal frontmatter (`id`, `title`, `type`, optional `order`). Nuxt Content renders the markdown BODIES as-is (logo, dates, position, core business and tasks stay as markdown in the body).
- **D-08:** DROP per-type Zod schemas (experience/education/project/skill/certification/profile) and remark section-parsing. Keep ONE small shared Zod frontmatter schema module used by both the importer and `content.config.ts` (MODEL-01, MODEL-02).
- **D-09:** Per-locale collections (`*_en`, `*_de`) are still generated from that one schema (MODEL-03). Experience page splitting (one page per role) is allowed only as simple heading-based splitting of the root page into markdown files; no structured fields.
- **D-10:** Tests still run against the real export, covering discovery, slug/NFC handling and idempotent output.

### Importer output
- **D-05:** One markdown/data file per record under `content/en/<type>/`, assets under `public/notion/`. DE overrides live as separate files in `content/de/` (Phase 5 fills them). Generated files carry a "generated" header and must not be hand-edited.

### Tests
- **D-06:** Vitest tests run directly against the real `notion-export/` (no hand-made fixtures). This means `notion-export/` must stay in git. ROADMAP says "on fixtures"; this decision overrides the wording.

### the agent's Discretion
- Script location (`markuswagner.cloud/scripts/` vs a repo-root `importer/`), tooling (tsx, csv-parse, gray-matter per research), file naming/slugs, the exact schema file path that both `content.config.ts` and the importer can import.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` — Phase 2 goal and success criteria
- `.planning/REQUIREMENTS.md` — MODEL-01..03, IMPORT-01, IMPORT-06
- `.planning/research/ARCHITECTURE.md`, `.planning/research/STACK.md`, `.planning/research/PITFALLS.md` — importer design, Notion export quirks
- `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` — root page (lines ~197-430 experience, ~450-480 education, skills, certifications, intro/contact)
- `.planning/phases/01-de-template/01-CONTEXT.md` — Phase 1 decisions
- `markuswagner.cloud/content.config.ts` — existing Canvas collections

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `markuswagner.cloud/content.config.ts` already builds `*_en`/`*_de` collections with zod and `asSeoCollection`; the loop pattern extends it.

### Established Patterns
- pnpm per app, no test runner yet (vitest is new), TypeScript, ESLint stylistic config.

### Integration Points
- `content/<locale>/<type>/` for Nuxt Content, `public/notion/` for assets, a `package.json` script `import:notion`.

</code_context>

<specifics>
## Specific Ideas

- Experience layout the user described: date range, company logo, job description, position, company core business, tasks.

</specifics>

<deferred>
## Deferred Ideas

- CSV merge, PII allowlist, skills/certifications parsing: Phase 3.
- Rendering the timeline: Phase 4.

</deferred>
