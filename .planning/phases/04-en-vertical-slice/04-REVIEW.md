---
phase: 04-en-vertical-slice
reviewed: 2026-12-07T09:46:47Z
depth: standard
files_reviewed: 36
files_reviewed_list:
  - markuswagner.cloud/app/components/about/Certifications.vue
  - markuswagner.cloud/app/components/content/About.vue
  - markuswagner.cloud/app/components/content/Home.vue
  - markuswagner.cloud/app/components/experience/Timeline.vue
  - markuswagner.cloud/app/components/experience/TimelineItem.vue
  - markuswagner.cloud/app/components/home/ExperienceTeaser.vue
  - markuswagner.cloud/app/components/home/Intro.vue
  - markuswagner.cloud/app/components/home/Projects.vue
  - markuswagner.cloud/app/components/home/Skills.vue
  - markuswagner.cloud/app/components/home/Social.vue
  - markuswagner.cloud/app/components/project/Detail.vue
  - markuswagner.cloud/app/components/project/ImportedList.vue
  - markuswagner.cloud/app/composables/useImported.ts
  - markuswagner.cloud/app/pages/experience.vue
  - markuswagner.cloud/app/pages/works/[slug].vue
  - markuswagner.cloud/app/pages/works/index.vue
  - markuswagner.cloud/app/pages/writing/[slug].vue
  - markuswagner.cloud/app/pages/writing/index.vue
  - markuswagner.cloud/app/utils/useNavigation.ts
  - markuswagner.cloud/content.config.ts
  - markuswagner.cloud/i18n/locales/de/navigation.json
  - markuswagner.cloud/i18n/locales/en/navigation.json
  - markuswagner.cloud/importer/clean.ts
  - markuswagner.cloud/importer/experience.ts
  - markuswagner.cloud/importer/run.ts
  - markuswagner.cloud/nuxt.config.ts
  - markuswagner.cloud/schemas/content-frontmatter.ts
  - markuswagner.cloud/scripts/check-leftovers.sh
  - markuswagner.cloud/scripts/check-phase4.sh
  - markuswagner.cloud/tests/importer/collections.test.ts
  - markuswagner.cloud/tests/importer/experience.test.ts
  - markuswagner.cloud/tests/importer/importer.test.ts
  - markuswagner.cloud/tests/importer/phase4-composable.test.ts
  - markuswagner.cloud/tests/importer/phase4-experience.test.ts
  - markuswagner.cloud/tests/importer/phase4-projects.test.ts
  - markuswagner.cloud/tests/importer/phase4-sections.test.ts
findings:
  critical: 0
  warning: 6
  info: 7
  total: 13
  necessity: 2
status: issues_found
---

# Phase 04: Code Review Report

**Reviewed:** 2026-12-07T09:46:47Z
**Depth:** standard
**Files Reviewed:** 36
**Status:** issues_found

## Summary

Reviewed the Phase 4 importer, shared frontmatter contract, Nuxt Content wiring, imported-content composables, home/about/works/writing/experience components and pages, the phase gate scripts, and the Phase 4 tests. Generated `content/en/**` and `content/de/**` were treated as output, not source, and the pre-existing UI defects recorded in `04-UI-REVIEW.md` are intentionally not repeated here.

The implementation is coherent and the full suite is green, but the green signal is weaker than it appears: the configured `typecheck` script checks no application files, and the Phase 4 sanitizer/parser guards are narrower than the guarantees they claim. No current committed content produces an end-user outage, so there are no Critical findings; the warnings below are latent correctness/security gaps that will bite when the Notion export or tooling changes.

## Narrative Findings (AI reviewer)

### Warnings

#### WR-01: Open-ended roles are assigned the `---` separator as their end date; full-date headings are silently dropped

**File:** `markuswagner.cloud/importer/experience.ts:15`, `:52-56`
**Issue:** The role splitter assumes the first non-empty line after a `## YYYY-MM` heading is an end date, but never validates it. For an open-ended/current role (no end-date line), that line is the `---` rule, so `to` becomes the literal string `---`. The timeline then renders `2025-07 – ---`. Verified with a fixture: `splitExperience()` produced `{"from":"2025-07","to":"---"}`. Separately, `DATE_H2` only accepts `YYYY-MM`, so a source heading such as `## 2025-07-15` is not recognised as a boundary and its whole role is merged into the previous role (probe: 0 chunks). `TimelineItem.vue:12-19` already documents/supports absent `to`, but the parser can never emit that state.
**Fix:**
```ts
const DATE_H2 = /^##\s+(\d{4}-\d{2}(?:-\d{2})?)\s*[—–-]*\s*$/
// ...
const candidate = (block[i] ?? '').trim()
const to = /^\d{4}-\d{2}(?:-\d{2})?$/.test(candidate) ? candidate : undefined
if (to) { used.add(i); i++ }
```
Leave `to` out of `data` when no valid end date exists, and add an open-ended fixture plus a full-date-heading test to `experience.test.ts`.

#### WR-02: `pnpm typecheck` checks nothing, and Phase 4 code fails a real app typecheck

**File:** `markuswagner.cloud/app/composables/useImported.ts:30` (root cause: `markuswagner.cloud/package.json:12`)
**Issue:** The root `tsconfig.json` is a solution file with `"files": []` and project references. `tsc --noEmit` does not build referenced projects, so `pnpm typecheck` typechecks zero files and always exits 0. Running the app project directly (`tsc --noEmit -p .nuxt/tsconfig.app.json`) reports a real Phase 4 error:
```
app/composables/useImported.ts(30,42): error TS2345: Argument of type '"order"' is not assignable to parameter of type
'"seo" | "body" | "description" | "title" | "meta" | "id" | "date" | "path" | "navigation" | "stem" | "extension"'.
```
`queryCollection(name)` receives the `keyof Collections` union, which collapses the builder's column type to the base fields; `order` is a valid runtime column but not accepted by the inferred union type.
**Fix:** make the verification real (`nuxt typecheck`, or `tsc --noEmit -p .nuxt/tsconfig.app.json` plus the server project) and type the builder explicitly, e.g.:
```ts
type OrderedCollectionQuery = {
  order: (field: string, direction: 'ASC' | 'DESC') => { all: () => Promise<ImportedPage[]> }
}
name => (queryCollection(name) as unknown as OrderedCollectionQuery).order('order', 'ASC').all()
```
Do not rely on the current green `typecheck` output as evidence for any Phase 4 claim.

#### WR-03: The D-07 image sanitizer misses common external-image forms, and the gate/tests share the blind spot

**File:** `markuswagner.cloud/importer/clean.ts:7-9` (also `scripts/check-phase4.sh:33`, `tests/importer/phase4-experience.test.ts:79-82`, `tests/importer/phase4-sections.test.ts:53-55`)
**Issue:** `clean()` only removes `src="http(s)://…"` and `![…](http(s)://…)`. Verified with a fixture:
- `![x](//evil.example/x.png)` survives,
- `<img src="//evil.example/y.png">` survives,
- `srcset="https://…"`, single-quoted/unquoted `src`, and reference-style images are likewise untouched.

`rewriteAssets` treats `//` as remote (`assets.ts:11,35-38`) and passes it through, and the phase gate/test regexes use the same `src="http` / `![…](http` shape, so the D-07 guarantee ("all images come from `public/notion/`") is not actually enforced. The committed export currently has no such refs, so this is latent rather than an active leak.
**Fix:** make the sanitizer cover the forms the renderer can emit, and assert it directly:
```ts
.replace(/<img\b[^>]*\b(?:src|srcset)\s*=\s*(?:"\s*(?:\/\/|https?:\/\/)|'\s*(?:\/\/|https?:\/\/)|(?:\/\/|https?:\/\/))[^>]*>/gi, '')
.replace(/!\[[^\]]*\]\(\s*(?:\/\/|https?:\/\/)[^)]*\)/gi, '')
.replace(/^\s*\[[^\]]+\]:\s*(?:\/\/|https?:\/\/)\S+/gim, '')
```
Extend the gate and tests to the same alternation (including `//`) so the guard fails when the sanitizer regresses.

#### WR-04: Required-frontmatter assertions pass when fields are `undefined`

**File:** `markuswagner.cloud/tests/importer/phase4-experience.test.ts:54-64` (also `tests/importer/importer.test.ts:48-57`)
**Issue:** `expect(String(role.data.to)).not.toBe('')` is true when `to` is missing (`String(undefined) === 'undefined'`). The same pattern is used for `company`, `position`, and `logo`. The test therefore cannot catch a parser regression that omits these fields, and it happily accepts the `to: "---"` corruption described in WR-01. `importer.test.ts` uses `toBeTruthy()` on the same fields, which is stronger for existence but still does not constrain `to`.
**Fix:**
```ts
expect(role.data.to, role.file).toMatch(/^\d{4}-\d{2}$/)
expect(role.data.company, role.file).toMatch(/\S/)
expect(role.data.position, role.file).toMatch(/\S/)
expect(role.data.logo, role.file).toMatch(/^\/notion\/\S+$/)
```
Add a deliberately open-ended fixture and assert the parser leaves `to` unset (once WR-01 is fixed).

#### WR-05: The composable test imports `esbuild` without declaring it

**File:** `markuswagner.cloud/tests/importer/phase4-composable.test.ts:11`
**Issue:** `esbuild` is not in `dependencies`/`devDependencies`; it resolves only because the workspace uses `shamefullyHoist: true` and Vite pulls it transitively (resolved version 0.28.2). A stricter install layout, a different package manager invocation, or removing the hoist flag makes the test suite fail with `Cannot find package 'esbuild'`.
**Fix:** add `esbuild` to `devDependencies` at the version already in the lockfile, or extract the pure fallback/kind helpers into a dependency-free module and test those directly (the current esbuild bundling is doing manual work that a small helper would avoid).

#### WR-06: `content_en`/`content_de` declare required fields the real pages do not provide; generated types are unsound

**File:** `markuswagner.cloud/content.config.ts:6-10`
**Issue:** `commonContentSchema` requires `title`, `description`, and `date` (`z.string().nonempty()`), but the page wrappers do not satisfy it: `content/en/1.index.md` has none of the three, and `4.about.md`/`5.contact.md` have no `date`. Nuxt Content does not reject these files at build time — the generated content database contains `/en` with an empty title and `NULL` date, and `/en/about` with `NULL` date — while the generated `ContentEnCollectionItem` type declares `title: string`, `description: string`, `date: string`. Any future code that trusts the type (for example, formatting `page.date`) will operate on `null`/`''`. The empty home title is also what surfaces as the duplicated `<title>` in the UI review.
**Fix:** make the schema match the actual wrappers:
```ts
const commonContentSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  date: z.string().optional(),
})
```
or add real `title`/`description`/`date` frontmatter to every wrapper. In either case, fix WR-02 so the mismatch is typechecked rather than hidden.

### Info

#### IN-01: `GENERATED by` filter in the home intro guards an impossible state

**File:** `markuswagner.cloud/app/components/home/Intro.vue:15-21`, `:28-31`
**Issue:** `textOf()` exists only to exclude a paragraph containing `GENERATED by`. The importer prepends the marker as an HTML comment, and Nuxt Content strips comment nodes before exposing `body.value`; the built payload (`.output/public/en/_payload.json`) and `en.html` contain zero occurrences of `GENERATED`. The first `p` is always the real intro, so the predicate is always true and `textOf` is dead code.
**Category:** necessity
**Fix:** remove `textOf` and use `body.value.find(node => Array.isArray(node) && node[0] === 'p')`. If the marker ever needs suppressing, do it in the importer or a single renderer-level filter, not ad hoc in the hero.

#### IN-02: The timeline's single-date/open-ended branch cannot be reached

**File:** `markuswagner.cloud/app/components/experience/TimelineItem.vue:12-19`
**Issue:** `range` contains a branch for `from` without `to` ("Open-ended roles (no `to`) render only their start date"), but `splitExperience` always assigns a non-empty string to `to` (`experience.ts:52-56,98`) — currently even `"---"` for open-ended roles. The branch is unreachable until WR-01 is fixed, and until then the comment describes behavior the data never delivers.
**Category:** necessity
**Fix:** fix the parser to emit `to: undefined` for open-ended roles and keep the branch (now meaningful), or delete the branch and the comment. Do not leave both in the current contradictory state.

#### IN-03: The detail lookup hardcodes the `/project/` collection prefix

**File:** `markuswagner.cloud/app/composables/useImported.ts:37` (config: `markuswagner.cloud/content.config.ts:23`)
**Issue:** `queryImportedProject` builds `/project/${slug}` while the collection prefix is `/${type}` in `content.config.ts`. They currently agree, but the coupling is implicit: changing the config prefix silently makes every detail page return `null` (404). The composable test mocks `queryCollection` and cannot catch this.
**Fix:** export the prefix from the shared schema module (e.g. `collectionPath(type, slug)`) and use it in both `content.config.ts` and `useImported.ts`, or add an integration test that queries the real collection metadata.

#### IN-04: The profile body bypasses `rewriteAssets`

**File:** `markuswagner.cloud/importer/run.ts:63` (compare `:81`, `:132`)
**Issue:** Every other imported body is passed through `clean(rewriteAssets(...))`, but the profile is written as `clean(profile.body)` only. A local image in the Short Introduction/Key Strengths region would keep its export-relative path and 404 on the site; an external image would still be stripped by `clean`, but an external `srcset`/protocol-relative image would not. The current profile has no images, so this is latent.
**Fix:** `body: clean(rewriteAssets(profile.body, root.exportDir, ctx))`, matching the other sections.

#### IN-05: Config tests assert source-code text instead of collection behavior

**File:** `markuswagner.cloud/tests/importer/collections.test.ts:12-52`
**Issue:** The tests read `content.config.ts` and assert literal strings (`prefix: \`/${type}\``, `exclude: [...importedExcludes('en')]`, absence of variable names). A behavior-preserving refactor (renaming a variable, changing quote style, extracting a helper) breaks the suite, while a real collection regression can still pass if the text remains. They also do not verify that `LOCALES`/`CONTENT_TYPES` produce the collections the composable queries.
**Fix:** prefer asserting the exported `collections` object (with the Nuxt/SEO helpers stubbed) or the generated collection manifest; keep at most a small smoke test for the loops.

#### IN-06: The projects test re-runs the full import for every assertion and leaks temp directories

**File:** `markuswagner.cloud/tests/importer/phase4-projects.test.ts:62-115` (same pattern in `phase4-experience.test.ts:31-36` and `phase4-sections.test.ts:22-23`)
**Issue:** `run()` calls `runImport()` inside each `it`, so the real Notion export is imported repeatedly (six times in the projects file), and the `mkdtempSync` directories are never removed. This makes the suite slower and leaves artifacts in the OS temp directory, which obscures failures caused by stale output.
**Fix:** import once in `beforeAll`, assert against the result, and remove the directory in `afterAll`.

#### IN-07: `kind` is an unconstrained string, so a bad value silently removes a project from both lists

**File:** `markuswagner.cloud/schemas/content-frontmatter.ts:16`
**Issue:** `kind: z.string().optional()` accepts `company`, `personal`, `freelance`, `part-time`, or anything else. `queryImportedProjects` filters by exact `company`/`personal`, and the UI has no fallback, so a typo in generated (or hand-edited) frontmatter makes a project disappear from `/works` and `/writing` without any error. The importer currently derives `kind` from the source folder, so this is latent.
**Fix:** narrow the schema to the values the UI understands:
```ts
kind: z.enum(['company', 'personal', 'freelance', 'part-time']).optional(),
```
and keep the importer's folder mapping as the source of truth.

---

_Reviewed: 2026-12-07T09:46:47Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
