# Phase 2: Model + importer skeleton - Research

**Researched:** 2026-12-06
**Domain:** Shared Zod model for Nuxt Content v3 + offline Notion importer (TypeScript, vitest)
**Confidence:** MEDIUM-HIGH (stack/versions verified; Nuxt Content `id` handling and content_en glob collision are flagged for a Wave 0 check)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Add NEW unified collections alongside the existing Canvas ones (`content`, `articles`, `projects`, `faq` x en/de). Canvas collections are removed in Phase 4 when the sections render from the new model. Do not break the Phase 1 site in this phase.
- **D-02:** New unified record types: `experience`, `education`, `project` (company and personal, distinguished by a `kind` field), `skill`, `certification`, `profile`. Only `id` and `title` (or `position` for experience) are required; everything else optional (MODEL-02). Images/links are plain strings, not `.url()`.
- **D-03:** Per-locale collections are generated in a loop from the same schema (`experience_en`, `experience_de`, ...).
- **D-04:** One markdown file per role with frontmatter plus body sections (not YAML/JSON data files). Experience maps: `from`, `to` (optional/null = present), `position`, `company`, `companyUrl`, `employmentType`, `logo`, `summary`, `coreBusiness[]`, `tasks[]`, optional `photo`, `note`.
- **D-05:** One markdown/data file per record under `content/en/<type>/`, assets under `public/notion/`. DE overrides live as separate files in `content/de/` (Phase 5 fills them). Generated files carry a "generated" header and must not be hand-edited.
- **D-06:** Vitest tests run directly against the real `notion-export/` (no hand-made fixtures). `notion-export/` must stay in git (verified: 57 tracked files).

### the agent's Discretion
- Script location, tooling, file naming/slugs, exact schema file path importable by both `content.config.ts` and the importer.

### Deferred Ideas (OUT OF SCOPE)
- CSV merge, PII allowlist, skills/certifications parsing: Phase 3.
- Rendering the timeline: Phase 4.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MODEL-01 | One shared Zod schema module for importer and `content.config.ts` | Schema at `markuswagner.cloud/schemas/content-model.ts`, relative imports from both |
| MODEL-02 | Only `id` and `title` required | All other fields `.optional()`; `.passthrough()` not needed; see `id` caveat (Pitfall 2) |
| MODEL-03 | Per-locale collections from same schema | Loop over `types x locales` in `content.config.ts` |
| IMPORT-01 | `pnpm import:notion` offline, writes `content/` + `public/notion/` | `tsx importer/cli.ts`, deterministic writer |
| IMPORT-06 | Vitest covers parsers | vitest 5.1.2 against real `notion-export/` (D-06) |
</phase_requirements>

## Summary

The site is `markuswagner.cloud/` (pnpm, Nuxt 4.7.0, `@nuxt/content` ^3.17.0, zod 4.6.7 resolved top-level). `content.config.ts` is plain TS loaded by Nuxt Content at build; relative imports from it work, so one schema file next to it, imported by both `content.config.ts` and a `tsx`-run importer, satisfies MODEL-01. The schema must be a **plain module with only a `zod` import** (no Nuxt auto-imports, no `#imports`, no `@nuxt/content`) so tsx and vitest can load it.

The importer is a small pipeline (`discover` -> `parse` -> `normalize` -> `write`) in `markuswagner.cloud/importer/`, run by `tsx`. Phase 2 delivers the skeleton plus a real first parser (experience + education from the root page), because the real page's structure is regular enough and Phase 3 builds on it. Experience parsing should use **remark (mdast) to split into nodes**, then a small state machine over nodes, not regex over raw text. Heading-based splitting is robust to Notion quirks (trailing spaces, empty bullets, `**Core Tasks:**` variants).

**Primary recommendation:** Schema in `markuswagner.cloud/schemas/content-model.ts`; importer in `markuswagner.cloud/importer/`; add `tsx`, `gray-matter`, `unified`, `remark-parse`, `csv-parse` (csv only wired in Phase 3, may be deferred) and `vitest`; collections generated in a loop; **explicitly exclude the new type directories from `content_en`/`content_de`** or the existing `en/**/*.md` glob will swallow them.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Content model (Zod) | Build-time shared module | — | Imported by importer (Node/tsx) and `content.config.ts` (build) |
| Notion parsing/normalising | Offline CLI (Node) | — | Runs on dev machine, output is committed |
| Content validation at build | Nuxt Content (build) | Importer (pre-write) | Same schema both places |
| Asset copying | Offline CLI | CDN/Static (`public/notion/`) | Static files served as-is |
| Rendering | (Phase 4) | — | Out of scope |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zod | 4.6.7 (installed, `^4.6.7`) | Schema | Already used by `content.config.ts`; node_modules/zod/package.json shows `"version": "4.6.7"` [VERIFIED: markuswagner.cloud/node_modules/zod/package.json:3] |
| tsx | 4.23.15 | Run importer TS | Published 2026-09-20 [VERIFIED: npm registry] |
| vitest | 5.1.2 | Tests | Published 2026-11-25; engines `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`; Node here is v26.14.0 [VERIFIED: npm registry] |
| gray-matter | 4.0.3 | Write/read frontmatter | Stable (2023), `stringify` for output [VERIFIED: npm registry] |
| unified + remark-parse | 11.0.5 / 11.0.0 | mdast of root page | Position info, robust splitting [VERIFIED: npm registry] |
| csv-parse | 7.0.3 | Notion `*_all.csv` | Needed Phase 3 (`bom: true`); add now or defer [VERIFIED: npm registry] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| remark | markdown-it | Token stream is flatter; mdast gives nested list/heading nodes more directly |
| gray-matter stringify | `yaml` package | Better key order control; gray-matter is enough if keys are inserted in fixed order |

**Installation (in `markuswagner.cloud/`):**
```bash
pnpm add -D tsx vitest gray-matter unified remark-parse csv-parse @types/mdast
```
**Release-age gate:** `pnpm-workspace.yaml` sets `minimumReleaseAge: 2880` (minutes = 2 days). vitest 5.1.2 (published 2026-11-25) is older than that, so no exclude needed; if a newer patch is picked, install fails until aged [VERIFIED: pnpm-workspace.yaml + npm time].

## Package Legitimacy Audit

I did not run the `gsd-tools package-legitimacy` seam (not wired in this session). Manual checks: `npm view <pkg> scripts.postinstall` returned empty for vitest, tsx, gray-matter, csv-parse (no postinstall scripts). All are mainstream packages named in `.planning/research/STACK.md`, but names from that file are not an authoritative source, so:

| Package | Registry | Source | Verdict | Disposition |
|---------|----------|--------|---------|-------------|
| tsx, vitest, gray-matter, csv-parse, unified, remark-parse | npm | existence + no postinstall verified | [ASSUMED] legit (well-known) | Planner: single `checkpoint:human-verify` on the install task, or run the legitimacy seam before install |

## Architecture Patterns

### System Architecture

```
notion-export/ (git-tracked, NFC-normalise on read)
   │  discover: glob root page *.md by pattern (never hard-code ’ path), strip <32hex>
   ▼
root page text ──remark-parse──▶ mdast ──split by H1──▶ sections
   │                                   ├─ "My personal experience" ─▶ experience parser ─▶ Experience[]
   │                                   └─ "Education" ──────────────▶ education parser  ─▶ Education[]
   ▼
schema.parse() (shared Zod, schemas/content-model.ts) ── fail ─▶ report + non-zero exit
   ▼
writer: content/en/<type>/<slug>.md (GENERATED header) + copy assets ▶ public/notion/
   ▼
content.config.ts (same schemas, loop types x [en,de]) ─▶ Nuxt Content SQLite at build
```

### Recommended Project Structure
```
markuswagner.cloud/
├── schemas/content-model.ts      # ONLY zod imports; exports schemas, TYPES, LOCALES
├── importer/
│   ├── cli.ts                    # entry (tsx), arg parsing, report, exit code
│   ├── discover.ts               # find root page, NFC, hash strip
│   ├── parse/experience.ts       # + education.ts, shared mdast helpers
│   ├── write.ts                  # deterministic md writer, GENERATED header
│   └── slug.ts
├── tests/importer/*.test.ts      # vitest, real notion-export
├── vitest.config.ts
└── tsconfig.importer.json        # NOT referenced by Nuxt tsconfig (see below)
```
Avoid `content/schemas.ts` (ARCHITECTURE.md suggestion): files under `content/` are scanned by collections. Avoid `shared/` (Nuxt 4 auto-scans it into app+server contexts).

### (1) Shared schema module
- `content.config.ts` loaded by Nuxt Content via the Nuxt toolchain; relative import `import { ... } from './schemas/content-model'` is standard. Use extensionless relative import (works under jiti and tsx with `moduleResolution: Bundler`). [ASSUMED: jiti resolution of extensionless `.ts` import from content.config; confirm in Wave 0 by `pnpm nuxt prepare`]
- tsx resolves the same file. Neither side may import Nuxt aliases (`~`, `#imports`).
- Typecheck gap: `markuswagner.cloud/tsconfig.json` has `"files": []` and only references `.nuxt/tsconfig.*.json`; `tsconfig.node.json` includes only `nuxt.config.*`, modules, etc. [VERIFIED: tsconfig.json; .nuxt/tsconfig.node.json:118-153]. So `schemas/`, `importer/`, `tests/` are NOT typechecked by `pnpm typecheck`. Add `tsconfig.importer.json` (`include: ["schemas","importer","tests","vitest.config.ts"]`, `module: ESNext`, `moduleResolution: Bundler`, `strict`, `noEmit`, `types: ["node"]`) and script `typecheck:importer: tsc -p tsconfig.importer.json`. Do not add it to the Nuxt `references`.

Schema sketch (all optional except id/title; strings not `.url()` per D-02):
```ts
import { z } from 'zod'
const s = z.string().optional()
const list = z.array(z.string()).optional()
export const LOCALES = ['en', 'de'] as const
export const experience = z.object({
  id: z.string().min(1),
  title: z.string().min(1),           // see Open Question 1: position as title?
  position: s, company: s, companyUrl: s, employmentType: s,
  from: s, to: z.string().nullable().optional(),   // null/absent = present
  logo: s, photo: s, summary: s, note: s,
  coreBusiness: list, tasks: list,
})
// education, project (kind: z.enum(['company','personal']).optional()), skill, certification, profile ...
export const SCHEMAS = { experience, education, project, skill, certification, profile } as const
export type RecordType = keyof typeof SCHEMAS
```
Experience requires `title` in the generic rule; D-02 says "`title` (or `position` for experience)". Simplest satisfying both: importer sets `title = position` and the schema still requires only `id`+`title`.

### (3) Per-locale loop in content.config.ts
```ts
import { SCHEMAS, LOCALES } from './schemas/content-model'
const modelCollections = Object.fromEntries(
  LOCALES.flatMap(locale => Object.entries(SCHEMAS).map(([type, schema]) => [
    `${type}_${locale}`,
    defineCollection({ type: 'page', source: { include: `${locale}/${type}/*.md`, prefix: `/${locale}/${type}` }, schema }),
  ])),
)
export const collections = { ...existingCollections, ...modelCollections }
```
Do not wrap in `asSeoCollection` (not needed; Phase 4 may). TS key typing: cast `as Record<string, DefinedCollection>` if `typecheck` complains.

**Collision (must fix):** existing `content_en` has `include: 'en/**/*.md', exclude: ['en/articles/*.md']`, schema requiring `description`/`date` [VERIFIED: content.config.ts]. New files in `content/en/experience/*.md` would match it and fail schema/duplicate-route. Add to both `content_en`/`content_de` excludes: `${locale}/${type}/**` for every model type (generate from `Object.keys(SCHEMAS)`). Note existing `en/projects/*.json` is a different (plural, JSON) glob; the new singular `project/` dir does not collide with it but is confusingly close; keep singular per D-02 and add a comment.

### (4) Experience entry representation and parser

Real structure (verified by reading lines ~197-430 of root page). Per role, in order:
```
![photo](...)            # decorative, belongs to the entry that FOLLOWS it (it sits before the date heading)
## 2023-11—              # heading text = from + em dash
2025-06                  # next paragraph = to (may be absent => present)
---
![logo](...)             # logo (may have empty alt)
- summary bullet         # optional (absent for DTAD, Alarm IT, zoi...)
## Full Stack Cloud-Developer␠   # position (trailing space; may be "(Dual work) Apprenticeship...")
[DTAD GmbH](https://dtad.com)    # company line: paragraph; link optional; "(Freelance)"/"(Part Time)" suffix
---
<aside>💡 ... </aside>   # optional note (zoi)
### Core Business        # bullets (may include empty "- ", nested bullets)
### My Tasks             # also "### Core Tasks:" and "### My Core Tasks"; Mediverbund has none
```
There are 9 dated roles (2025-07 Riddle Rush/Wirl, 2025-07 Compoundio, 2023-11 DTAD, 2023-05 Alarm IT Factory, zoi, 2016-05 netvico, 2015-11 Fridie, 2015-07 Mediverbund, 2012-07 k+k). The first photo follows `# My personal experience`; the k+k entry has none after it before `# Key Clients`. Education (`# Education`): two entries with the same `## 2000—` / `2012` date pair + `---`, but the title heading differs (`## ***Degree***` + institution line vs `## Apprenticeship` + institution line) then map links/unsplash image URLs (decorative; ignore). Phase 3 will pin education details; Phase 2 only needs the parser shape.

**Parsing approach:**
1. `unified().use(remarkParse)` on the whole page (NFC-normalised, `\r\n` -> `\n`); keep `position.offset` to slice raw text where needed. `<aside>` blocks are `html` nodes.
2. Section split: iterate `root.children`, start a section at each depth-1 heading; "experience" = heading text `My personal experience`, ends at next depth-1 heading (`Key Clients...`).
3. Entry split: a date heading is a depth-2 heading whose text matches `/^(\d{4}(?:-\d{2})?)\s*[—–-]?\s*$/`. Entry = nodes from the date heading up to the next date heading, **minus a trailing `image`-only paragraph** (that image is the next entry's `photo`). Attach it to the next entry, and the section's first image (right after the H1) to the first entry.
4. Within an entry state machine over nodes: paragraph after date heading matching `^\d{4}(-\d{2})?$` -> `to`; first image after `thematicBreak` -> `logo`; first top-level `list` before the position heading -> `summary` (text of first item); the depth-2 non-date heading -> `position` (trim, strip `***`); next paragraph -> company (extract first `link` node -> `companyUrl`, text -> `company`; regex `\((Freelance|Part Time)\)\s*$` -> `employmentType`, removed from company); `html` node starting `<aside` -> `note` (strip tags/emoji); depth-3 heading classified by `/core business/i` -> coreBusiness, `/tasks/i` -> tasks (covers `My Tasks`, `Core Tasks:`, `My Core Tasks`). List items: flatten to text, keep nested items as indented sub-bullets in the string (or `- ` prefixed), drop empty items.
5. Body markdown = rendered sections (summary, `## Core Business`, `## Tasks`) for D-04, with the same content duplicated in frontmatter arrays (frontmatter is the data contract; body is for rendering).
Regex over raw text is fragile (CRLF, trailing spaces, `[S](http://ASP.net)upport` mangled links, empty bullets, nested lists); mdast avoids those. Stringify list items with `mdast-util-to-string`; add that package (no extra legitimacy beyond unified ecosystem; tag [ASSUMED]).

Quirk list the parser must tolerate: trailing space in headings; empty `- ` bullets; blank-line-separated bullets (loose lists); missing `to` (treat as present only if literally absent after dash; the real data always has one); missing summary/Core Tasks; heading `(Dual work) Apprenticeship to Software Developer`; broken links like `https://zoi..tech` (keep string verbatim; do not validate as URL).

### (5) Output naming and generated header
- Path: `content/en/<type>/<slug>.md`. Experience slug = `${from}-${slugify(company ?? position)}` with `from` as `YYYY-MM`, e.g. `2023-11-dtad-gmbh`; duplicate-slug guard appends `-2` deterministically in source order (two roles start `2025-07`, companies differ, so no collision today). `id` = slug. Slugify: NFKD, strip diacritics, `’`/punctuation removed, lower-case, `[^a-z0-9]+`->`-`, trim; `ä->ae`, `ö->oe`, `ü->ue`, `ß->ss` handled before NFKD (German names such as Kärcher).
- Header: gray-matter cannot emit YAML comments reliably, so write the file manually as `---\n<frontmatter via gray-matter stringify>---\n<!-- GENERATED by pnpm import:notion from notion-export/. Do not edit; changes are overwritten. -->\n\n<body>`. Put the HTML comment as the first body line (MDC ignores HTML comments). Also add a README-style `content/en/.generated` marker is unnecessary.
- Determinism (Phase 4 criterion "second run no diff"): fixed key order (build objects in schema order, omit undefined), no timestamps, `\n` endings, final newline, sort records by slug, importer cleans only its own generated type dirs (delete `content/en/<type>/*.md` that start with the GENERATED marker, never touch hand-written files).
- Assets: copy to `public/notion/<sanitised-name>`; Phase 2 copies logo/photo of experience entries only (resolve `Markus%20Wagner%E2%80%99s%20Portfolio/x.png` via `decodeURIComponent` + NFC against the export folder found by glob). Unresolved asset = hard error (anticipates IMPORT-03). Frontmatter stores `/notion/<name>`.

### Tooling and scripts
```json
"import:notion": "tsx importer/cli.ts",
"test": "vitest run",
"test:watch": "vitest",
"typecheck:importer": "tsc -p tsconfig.importer.json"
```
CLI default input `../notion-export` (repo root is parent of `markuswagner.cloud/`); `--input`/`--out` overrides. No network: no fetch usage anywhere; add a vitest test that greps importer sources for `fetch(`/`http.request` or stubs `globalThis.fetch` to throw during the run.
ESLint: `eslint.config.mjs` uses `createConfigForNuxt` with stylistic; `eslint .` will lint importer/tests (fine, stylistic = no semicolons, single quotes, 2 spaces, comma-dangle). Existing code already follows that.
`pnpm-workspace.yaml` has `allowBuilds` for esbuild: false. tsx/vitest bring esbuild/rolldown; esbuild's postinstall is only a binary-verify optimisation, so `false` is OK but run `pnpm install` and `pnpm test` once to confirm [ASSUMED].

### (6) Vitest setup against real export
- `vitest.config.ts`: `test: { include: ['tests/**/*.test.ts'], environment: 'node' }`. Do NOT use `@nuxt/test-utils`.
- Do not hard-code the curly-apostrophe path. In `discover.ts`: list `../notion-export` entries, `normalize('NFC')`, pick the `*.md` whose normalised name matches `/^Markus Wagner.s Portfolio [0-9a-f]{32}\.md$/` (the `.` matches U+2019 or `'`). Same for the asset dir `Markus Wagner’s Portfolio/`. Asset hrefs are URL-encoded (`%E2%80%99`) and may be NFD on macOS-created exports: `decodeURIComponent` then compare NFC-normalised against an index built from `readdir` (map NFC(name) -> real name). Use the real name for `fs` access.
- Tests (all real data): discovery finds exactly one root page; experience parser returns 9 entries; first = `from '2025-07'`, `to '2026-06'`, position `Full Stack Cloud-Developer`, company `Wirl Ingenieure & Co. KG`, employmentType `Freelance`, logo `LOGO.png`; DTAD company link `https://dtad.com`; zoi has `note` and `Core Tasks:` tasks; k+k position starts `(Dual work)`; no empty strings in coreBusiness/tasks; education has 2 entries; every output validates with the shared schema; `{ id: 'x', title: 'y' }` parses for each type; sparse real record parses; run into a temp dir twice -> identical bytes; no network. Pin counts as assertions so export drift is caught (re-exporting Notion intentionally updates tests).
- Avoid snapshot of full text; snapshot small structured objects (`toMatchInlineSnapshot`) for 2 entries.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Markdown structure | line regexes | remark-parse mdast | Nested lists, html asides, trailing spaces |
| Frontmatter YAML | string concat | gray-matter `stringify` | Quoting/escaping (`:`, `&`, quotes in company names) |
| CSV | split(',') | csv-parse `bom: true` | Quoted multi-line cells (Phase 3) |
| Validation | hand checks | shared Zod `safeParse` | Single source of truth |

## Runtime State Inventory
Not a rename/refactor phase; omitted.

## Common Pitfalls

### Pitfall 1: content_en glob swallows new collections
`en/**/*.md` already matches `en/experience/*.md`. Fails build on `description` missing or double-indexes. Fix with generated excludes; verify with `pnpm generate`.

### Pitfall 2: `id` field vs Nuxt Content's reserved id
Nuxt Content's SQL table uses `id TEXT PRIMARY KEY` and the `id` column is special-cased [VERIFIED: node_modules/@nuxt/content/dist/module.mjs:2652,2671 `if (key === "id") return \`${key} TEXT PRIMARY KEY\``]. A user schema key named `id` may conflict with the internal id (path-derived). Not tested. Mitigation, decide in Wave 0 by running `pnpm nuxt prepare && pnpm generate` with a sample file: if it conflicts, `content.config.ts` uses `schema.omit({ id: true })` (importer still emits `id` in frontmatter? then it lands in `meta`; alternative is writing `slug` for content and keeping `id` only in the importer model). Keep the shared module exporting both the importer record schema and a `contentSchema(type)` helper so this is one-file.

### Pitfall 3: `.url()` and `.nonempty()` copied from Canvas schemas
Rejects sparse real data (broken `https://zoi..tech`). Use plain optional strings.

### Pitfall 4: Importing Nuxt-only code in the schema module
Breaks tsx/vitest. Only `zod`.

### Pitfall 5: Hard-coded curly apostrophe / NFD paths
Glob + NFC index (see above).

### Pitfall 6: Photo attributed to the wrong entry
The decorative image before a date heading belongs to the next role (see parser step 3). Test it explicitly.

### Pitfall 7: Non-deterministic output / hand-edit overwrite
Fixed key order, sorted records, only delete own generated files.

### Pitfall 8: PII leaking early
Phase 2 reads only the experience/education sections, never `tel:`/contact asides; the profile type is defined in the schema but not populated until Phase 3.

## Code Examples

Section split + entry split sketch:
```ts
import { unified } from 'unified'
import remarkParse from 'remark-parse'
const tree = unified().use(remarkParse).parse(text.normalize('NFC').replace(/\r\n/g, '\n'))
const DATE = /^(\d{4}(?:-\d{2})?)\s*[—–-]?\s*$/
const isDate = (n: any) => n.type === 'heading' && n.depth === 2 && DATE.test(toString(n))
```
Writer:
```ts
import matter from 'gray-matter'
const out = matter.stringify(`<!-- GENERATED ... -->\n\n${body}\n`, frontmatterObj)
```
(gray-matter output puts content after the closing `---`; confirm trailing-newline stability in a test.)

## State of the Art

| Old | Current | Impact |
|-----|---------|--------|
| zod 3 in Nuxt Content | zod 4.6.7 resolved; Content peers accept `^3.25.76 \|\| ^4.1.8` [VERIFIED: pnpm-lock.yaml:67] | Use `import { z } from 'zod'` as existing config does |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Extensionless relative import from `content.config.ts` resolves under Nuxt Content's loader | (1) | Need `.ts` extension or different location |
| A2 | `id` in a Content schema conflicts or is shadowed | Pitfall 2 | Collections fail; use omit/`slug` |
| A3 | esbuild `allowBuilds: false` does not break tsx/vitest | Tooling | Flip allowBuilds |
| A4 | Packages legitimate (not run through legitimacy seam) | Audit | Supply chain |
| A5 | `mdast-util-to-string` acceptable extra dep | Parser | Minor |

## Open Questions

1. **`title` for experience** — set `title = position` (e.g. all "Full Stack Cloud-Developer") or `title = "Position @ Company"`? Recommend `"<position> — <company>"` for unique titles; `position` and `company` stay separate fields. Needs user confirm (affects Phase 4 display).
2. **`id` vs Nuxt Content** — resolved by Wave 0 experiment (Pitfall 2).
3. **`to` semantics** — all 9 real roles and both education entries carry a `to`; the current job is the first (2025-07 to 2026-06, a future/ended date?). Confirm whether `to` should be treated as end date as written (recommended: yes) and whether "present" is ever needed.
4. **Page vs data type for collections** — recommended `type: 'page'` with markdown body (D-04); no SEO wrapper yet.
5. **Dir naming** — singular `project/` next to legacy `projects/*.json` is confusing but removed in Phase 4; accept.
6. **Phase 2 scope of real parsing** — recommend experience + education real, others (project, skill, certification, profile) schema + empty-output stubs, since Phase 3 owns them. Confirm.
7. **ROADMAP wording "fixtures"** vs D-06 real export: follow D-06.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node | tsx/vitest | ✓ | v26.14.0 | — |
| pnpm | install | ✓ | 12.26.0 (shell) vs packageManager `pnpm@11.29.0` | corepack mismatch may warn |
| npm registry | install only | ✓ | — | — |
| Network at import time | — | not needed | — | — |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 5.1.2 (new) |
| Config file | `markuswagner.cloud/vitest.config.ts` (Wave 0) |
| Quick run command | `pnpm test -- tests/importer/experience.test.ts` |
| Full suite command | `pnpm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MODEL-01 | importer and content.config import same module | unit (static check: both files contain `schemas/content-model` import; schema file imports only `zod`) | `pnpm test -- tests/importer/schema.test.ts` | ❌ Wave 0 |
| MODEL-02 | `{id,title}` parses for every type; sparse real record parses | unit | same | ❌ Wave 0 |
| MODEL-03 | `*_en` and `*_de` for every type exist | unit (import `content.config.ts` collections keys) + `pnpm generate` | `pnpm test -- tests/importer/collections.test.ts`; `pnpm generate` | ❌ Wave 0 |
| IMPORT-01 | CLI runs offline, writes content + assets, idempotent | integration (temp out dir, run twice, compare bytes; fetch stubbed to throw) | `pnpm test -- tests/importer/cli.test.ts` | ❌ Wave 0 |
| IMPORT-06 | Parsers covered | unit on real export (9 roles, 2 education) | `pnpm test` | ❌ Wave 0 |

### Sampling Rate
- Per task commit: `pnpm test` (< 10 s expected) + `pnpm lint` + `pnpm typecheck:importer`
- Per wave merge: above + `pnpm typecheck` + `pnpm generate`
- Phase gate: all green, `git status` clean after a second `pnpm import:notion`

### Wave 0 Gaps
- [ ] `vitest.config.ts`, `tsconfig.importer.json`, `tests/importer/*.test.ts`
- [ ] Install devDependencies (above)
- [ ] Wave 0 experiment: `id` in Nuxt Content schema + content_en exclusion (`pnpm generate`)

## Security Domain

### Applicable ASVS Categories (level 1)
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V5 Input Validation | yes | Zod parse of every record; treat export text as untrusted (no HTML passthrough of `<aside>`/`<img>`; strip tags) |
| V12 Files | yes | Asset paths resolved only inside the export dir (reject `..` after decode), output only under `content/` and `public/notion/` |
| V2/V3/V4/V6 | no | — |

| Threat | STRIDE | Mitigation |
|--------|--------|------------|
| Path traversal via `%2e%2e` in image href | Tampering | decode, `path.resolve`, assert prefix |
| Contact PII leakage | Info disclosure | Phase 2 never parses contact asides; Phase 3 allowlist |
| Supply-chain (new devDeps) | Tampering | legitimacy check, lockfile commit, `minimumReleaseAge` retained |

## Sources

### Primary (HIGH)
- Read this session: `.planning/phases/02-model-importer-skeleton/02-CONTEXT.md`, `markuswagner.cloud/{package.json,content.config.ts,nuxt.config.ts,tsconfig.json,eslint.config.mjs,pnpm-workspace.yaml}`, `.nuxt/tsconfig.node.json`, root Notion page (lines 1-539), `.planning/research/{STACK,ARCHITECTURE,PITFALLS}.md` (grep), `ROADMAP.md` Phase 2, `REQUIREMENTS.md`
- npm registry (`npm view`): versions, dates, engines, postinstall

### Tertiary (LOW)
- Nuxt Content/jiti import behaviour and `id` handling: training knowledge + partial grep of module.mjs; confirm in Wave 0 [ASSUMED]
- I did not read `01-CONTEXT.md` in depth or `.planning/research/FEATURES.md`/`SUMMARY.md`; the Phase 1 context does not change the above.

## Metadata
**Confidence:** stack HIGH; architecture MEDIUM-HIGH; Nuxt Content `id`/glob behaviour MEDIUM (needs Wave 0 check)
**Research date:** 2026-12-06 — **Valid until:** 2027-01-05
