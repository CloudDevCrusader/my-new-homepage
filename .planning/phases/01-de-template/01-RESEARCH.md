# Phase 1: De-template - Research

**Researched:** 2026-12-06
**Domain:** Nuxt 4 / Nuxt Content 3 / @nuxtjs/i18n 10 template strip-down, static generation for Vercel
**Confidence:** HIGH for repo facts (all read or grepped this session); MEDIUM for Vercel settings (not verified against live docs)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Keep the layout, nav, home, works, about, contact and articles shell (`app/pages`, `app/components`). Content is swapped, structure is not removed.
- **D-02:** Module removal is decided per module during planning. Candidates: Quasar, content-island, Studio, Resend, vue-sonner, better-sqlite3. A module is dropped only if nothing the kept shell needs depends on it. The researchers recommend dropping Studio.
- **D-03:** Keep the Canvas sample projects and articles as placeholders until importer output replaces them (Phase 4).
- **D-04:** Replace ALL Hugo Richard identity now: name, bio, URLs (canvas.hrcd.fr), socials, metadata, package `name`/`author`. This satisfies roadmap criteria 1 and 4 for identity; sample projects/articles are exempt.
- **D-05:** Replace `fr` with `de` (`i18n/`, `content/fr` becomes `content/de` or is removed). DE content may fall back to EN (see REQUIREMENTS I18N-01).
- **D-06:** Keep the Canvas look. Only swap colors, logo and fonts.

### the agent's Discretion
- Order of module removal, DE locale file layout, and how the DE nav labels are produced.

### Deferred Ideas (OUT OF SCOPE)
- Dockerfile/CI cleanup was not selected for discussion; the planner decides.
- Visual redesign: not in v1.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BASE-01 | Strip Canvas branding, Hugo Richard content, canvas.hrcd.fr URLs, unused modules (Quasar, content-island, Studio, Resend) | Module triage + identity inventory below |
| BASE-02 | Replace `fr` with `de`; builds with `en` and `de` | fr→de touch list below |
| BASE-03 | `nuxt generate` deploys to Vercel | Baseline generate verified; `/` prerender gap and Vercel notes below |
</phase_requirements>

## Summary

`markuswagner.cloud/` is a full HugoRCD Canvas copy. Baseline run this session (before any change): `pnpm generate` **succeeds** (Build complete in 31.0s, `.output/public` produced), `pnpm typecheck` passes, `pnpm lint` has 1 pre-existing error (`app/app.config.ts:89` eol-last). [VERIFIED: ran the commands this session] So the phase is a safe strip, not a repair.

Quasar, content-island and better-sqlite3-as-direct-dependency have **no usage in app/ or server/** (grep for `quasar|content-island|sqlite` over `app server` returned nothing; they appear only in `nuxt.config.ts`, `package.json`, `pnpm-workspace.yaml`). They are safe to drop outright. Studio, Resend and vue-sonner are coupled to the kept shell and need small code edits (see table). Studio is only referenced from config, `nuxt.schema.ts` and the CTA/`.env.example`.

Important discoveries the planner needs: (1) `toast` is auto-imported from vue-sonner via `imports.presets` and used in 3 kept files, so removing vue-sonner requires replacing it with Nuxt UI's `useToast()` (Nuxt UI is kept and `app.config.ts` already has `ui.notifications` config). (2) `routeRules['/'] = { prerender: false }` is a Studio workaround, and the baseline generate output has **no `index.html`** (only `en.html`), so the site root would 404 on Vercel. (3) `app/app.config.ts` contains Hugo's **phone number** and `nuxt.schema.ts` is a Studio/Content-preview schema. (4) `.github/copilot-instructions.md` describes `markuswagner.cloud/` as a "separate Nuxt UI starter" and `my-canvas/` as the Canvas app, which contradicts ROADMAP/CONTEXT; the instructions file is stale and should be updated by the planner.

**Primary recommendation:** Drop all six candidate modules (Quasar, content-island, Studio, Resend, vue-sonner, better-sqlite3 direct dep), replace `toast` with `useToast()`, remove the contact form's Resend dependency, swap `fr`→`de` everywhere (config, collections, `messages.ts`, locale JSON, `content/fr`→`content/de`), and fix the root `/` prerender so `nuxt generate` yields a deployable static tree.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Locale routing (`/en`, `/de`) | Frontend Server (build-time prerender) | Browser (switcher) | `strategy: 'prefix'`; static generate prerenders each locale |
| Content querying | Database/Storage (Nuxt Content SQLite dump served statically) | Browser (WASM sql.js reads `sql_dump.txt`) | Generate emits `/__nuxt_content/*/sql_dump.txt` |
| Toast/notifications | Browser | — | Client-only UI |
| Contact form submit | API/Backend (Resend, now removed) | — | Removed; no server on static hosting |
| Identity/metadata | Build-time config (`app.config.ts`, `nuxt.config.ts`) | SEO module | Single source |

## Standard Stack

### Keep
| Library | Version (package.json) | Purpose |
|---------|---------|---------|
| nuxt | 4.7.0 | framework |
| @nuxt/ui | ^4.13.1 | UI + `useToast`, ships `de` locale (`node_modules/@nuxt/ui/dist/runtime/locale/de.js` exists) |
| @nuxt/content | ^3.17.0 | content |
| @nuxtjs/i18n | ^10.6.0 | locales |
| @nuxtjs/seo, @nuxt/image, @nuxt/scripts, @vueuse/nuxt, zod, ufo | as in package.json | kept |

### Remove from package.json [VERIFIED: nuxt.config.ts / package.json read]
`@content-island/nuxt`, `nuxt-quasar-ui`, `quasar`, `@quasar/extras`, `nuxt-studio`, `resend`, `vue-sonner`, `better-sqlite3`. Also consider `sitemap` (only used in a fully commented-out `server/routes/sitemap.xml.ts`; delete the file and the dep) and `automd` (+ `.config/automd.ts`, `automd` script; template README tooling).

Caveat on `better-sqlite3`: `@nuxt/content` v3 uses SQLite at build time. It is a direct dependency here, and `pnpm-workspace.yaml` has `allowBuilds: better-sqlite3: true`. Node 26.14.0 is installed locally. [ASSUMED] Content 3.17 may resolve its own SQLite connector (`node:sqlite` on Node >=22.5, else better-sqlite3), so removal is likely safe, but verify by running `pnpm generate` after removal; if it fails with a sqlite error, restore the dep. Keep `sharp: true` in allowBuilds (needed by @nuxt/image). Remove the `better-sqlite3` line only if generate passes.

**Version verification:** no new packages are added in this phase, so no Package Legitimacy Audit is needed. Nothing installed. **Packages removed:** the eight above. **SLOP/SUS:** none (no new installs).

## Per-module removal safety (kept shell: D-01)

| Module | Where used | Safe to drop? | Required edits |
|--------|-----------|---------------|----------------|
| **nuxt-quasar-ui / quasar / @quasar/extras** | `nuxt.config.ts:13`, `package.json` only. No `q-`/Quasar usage in `app/`, `server/` | YES | delete 3 deps + module entry. Check `app/assets/style/main.css` for `quasar` imports (grep over app found none) |
| **@content-island/nuxt** | `nuxt.config.ts:12`, `package.json` only | YES | delete dep + module entry |
| **nuxt-studio** | `nuxt.config.ts:8`, `studio:` block (l.~131-139, owner `HugoRCD`, repo `canvas`), `content.preview` block, `routeRules['/']` comment "Needed to activate preview on Nuxt Studio", `.env.example` (`STUDIO_GITHUB_*`), `home/CTA.vue:28` deploy URL, build output `_studio-app`, `__preview.json` | YES (recommended) | remove module, `studio`, `content.preview`, the `'/'` prerender:false rule; `nuxt.schema.ts` imports `@nuxt/content/preview` and exists only for Studio's config editor, and holds Hugo defaults (name, `contact@hrcd.fr`, `schedule.rdv.fr`, `required: ['en','fr']`) -> delete the file (or rewrite with MW defaults and `de`; delete recommended). Phase 2 rewires collections, not the schema file |
| **resend** | `server/emails/send.ts`, `nuxt.config.ts` (`runtimeConfig.public.resend`, `nitro:config` hook adding the handler), `content/Contact.vue` (`isResendEnabled`, form `$fetch('/api/emails/send')`), `.env.example`, both docker-compose files, README | YES, but UI edit needed | Static hosting has no server route, and PROJECT/FEATURES list the contact form as deferred (v2). Delete `server/emails/`, hook, `runtimeConfig`. In `Contact.vue` remove the form (script lines 1-47 and the form markup) and keep mailto/socials section; the file already has an `isResendEnabled` branch (l.139-144) showing a disabled alternative. Planner must read the template section (l.60-end) before editing, since this research only read lines 1-60 |
| **vue-sonner** | `nuxt.config.ts` module + `imports.presets` (`toast`), `app/app.vue` (`Toaster`), `toast.success/error` in `content/Contact.vue:42,45`, `pages/articles/[...slug].vue:23,31`, `pages/[...slug].vue:28` | YES, with replacement | Replace with Nuxt UI: `const toast = useToast(); toast.add({ title: t('...') })` in the 3 files; remove `<Toaster>` (Nuxt UI's `UApp` renders `UToaster`; app.vue already wraps in `<UApp>`); remove module + preset. `app.config.ts` `ui.notifications`/`ui.notification` blocks already style Nuxt UI toasts. Note: in Nuxt UI 4 the config key may be `ui.toaster`; [ASSUMED] harmless leftovers, verify visually |
| **better-sqlite3** | `package.json`, `pnpm-workspace.yaml allowBuilds` | Probable (see caveat) | Remove after a passing generate |

Other leftovers to remove: `docker-compose.*.yml`, `Dockerfile`, `.github/workflows/build-image.yml` (`ghcr.io/hugorcd/canvas`), `server/api/hello.ts` (demo), `server/routes/sitemap.xml.ts` (all commented, `canvas.hrcd.fr`), `nitro.experimental.websocket: true` (Studio/preview, not needed), `devtools`. The `Dockerfile` runs `pnpm install --prod` + `pnpm run build` (node server), which is not the Vercel static path; deferred item says planner decides. Recommendation: delete Dockerfile, docker-compose.*, `.dockerignore`, `build-image.yml`; keep `build.yml` but switch `pnpm run build` to `pnpm run generate` and add `typecheck`/`lint` steps. Keep `semantic-pull-request.yml`, `label-pr.yml` only if wanted (low value); `funding.yml` (HugoRCD) and `renovate.json` (`local>HugoRCD/renovate-config`) must go or be rewritten, since they reference HugoRCD.

## Hugo Richard / HugoRCD / hrcd inventory [VERIFIED: grep -rniE over markuswagner.cloud, excluding node_modules/.nuxt/.data/.output/lockfile]

Files with hits (D-04 says replace identity; sample projects/articles exempt per D-03/D-04, but see conflict note):

- Config/identity (MUST change): `app/app.config.ts` (l.3 `cal.com/hugorcd/15min`, 7 `name: 'Hugo Richard'`, 9 `contact@hrcd.fr`, 10 `phone: '(+33) 6 21 56 22 18'`, 11 picture avatar URL, 14-18 socials incl. HugoRCD github/twitter/instagram/spotify, 22 seo description, 23 `canvas.hrcd.fr`, seo.title "Canvas a Nuxt portfolio template"), `nuxt.config.ts` l.32 site.url and l.136 studio owner, `nuxt.schema.ts` (delete), `package.json` (`name: my-canvas`, `author: HugoRCD`), `app/components/FolioMeta.vue` (l.5 `domain: 'canvas.hrcd.fr'`, l.7 **analytics script `analytics.hrcd.fr`** (tracking beacon to Hugo's server; remove, also conflicts with the no-tracking anti-feature), l.56 og URL), `i18n/locales/{en,fr}/global.json` (`app_description` is Canvas copy; en `switch_french` key), `app/components/layout/Footer.vue:7` (HugoRCD link), `app/components/home/ProfilePicture.vue`, `app/components/about/ProfilePicture.vue` (alt/aria "Hugo Richard Profile Picture"), `app/components/home/CTA.vue:28` (deploy-your-own-Canvas URL), `public/assets/hr-sign-{dark,light}.svg` (Hugo signature; used by `about/Signature.vue`), `public/og.png`, `public/site.webmanifest` / favicons / android-chrome icons (verify content visually; [ASSUMED] still Canvas branding), `LICENSE` (Apache-2.0, "Copyright 2024-present Hugo Richard"; legally keep the license text/attribution since the code is derivative: do not delete without owner decision, flag as open question), `README.md` (rewrite), `renovate.json`, `.github/funding.yml`, `.github/ISSUE_TEMPLATE/*.yml` (link to HugoRCD/canvas issues; delete), `docker-compose.community.yml`, `server/emails/send.ts`, `server/routes/sitemap.xml.ts`.
- Sample content (exempt by D-03/D-04): `content/{en,fr}/articles/{5-amazing-raycast-nuxt-snippets,launch-your-portfolio,not-an-impostor}.md`, `content/{en,fr}/projects/{canvas,helpr,hr-folio,maison-hochard,nuxtlog}.json`, plus `public/projects/*`, `public/articles/*`. 

**Conflict to surface:** ROADMAP success criterion 1 says "No Hugo Richard content ... remain in the source", while D-03/D-04 exempt sample projects/articles. CONTEXT (locked) wins: the exemption stands, so grep checks must exclude `content/*/projects`, `content/*/articles`, `public/projects`, `public/articles` until Phase 4. Also `home/Projects.vue`/`Works.vue` render `projects_*` and project JSON `link` values may point at hrcd.fr/HugoRCD; they are visible on the site, so Phase 1 verification "site shows Markus Wagner naming" should be limited to chrome/metadata/hero/about/contact. Recommend the planner also rewrite the page content in `content/en/{1.index,2.works,3.writing,4.about,5.contact}.md` and `faq.json` where they name Hugo/Canvas (not yet grepped inside those files: the `hugo|canvas` grep covered `content/` and listed only articles and projects, so the page markdown contains no hits, but `faq.json` and page copy still contain Canvas-template prose; planner should read them).

## fr → de swap touch list [VERIFIED: grep this session]

1. `nuxt.config.ts`: `nitro.prerender.routes: ['/en', '/fr']` -> `['/en', '/de']`; `i18n.locales` `{ code: 'fr', name: 'French', language: 'fr-FR' }` -> `{ code: 'de', name: 'Deutsch', language: 'de-DE' }`. Keep `strategy: 'prefix'`, `defaultLocale: 'en'`, the `detectBrowserLanguage` block. Note `site.defaultLocale: 'en'`.
2. `content.config.ts`: 4 `*_fr` collections (`content_fr`, `articles_fr`, `projects_fr`, `faq_fr`) with sources `fr/**`, prefix `/fr`... -> `_de`, `de/...`, `/de`. Phase 2 rewrites this file entirely, so do the minimal rename now. The strict schemas (`.nonempty()`, `url()`) stay until Phase 2.
3. `content/fr/**` -> `git mv content/fr content/de` (D-05 allows rename). Content stays French text unless translated; since the success criterion says "the `fr` content is gone", translate or replace the body text with the EN copy (copy of EN is the simplest acceptable fallback, matching I18N-01). Plan task: copy `content/en/*` to `content/de/*` (identical placeholders), delete French text. Otherwise French prose would remain under a `de` label.
4. `i18n/locales/fr/*` (navigation, contact, global, writing JSON) -> `i18n/locales/de/*` with German strings (Nav labels: planner's discretion per D-discretion; produce them by hand in German, which is small: 4 short files). `i18n/locales/messages.ts` imports `./fr/*` and has an `fr:` key -> rename to `de`. Note: `i18n.config.ts` uses inline `messages` via `defineI18nConfig` (no `langDir`/lazy `file:` entries), so only these files matter.
5. `app/app.vue`: `locales[locale]` from `@nuxt/ui/locale`. `locales.de` exists (`de.js` in `node_modules/@nuxt/ui/dist/runtime/locale`), so `locales['de']` resolves. Typecheck risk: `locales[locale]` indexing with a string; currently compiles with `en`/`fr`, will with `de`.
6. Type unions in `home/Projects.vue:9`, `home/Faq.vue:11`, `content/Works.vue:8`, `content/Writing.vue:12`, `pages/articles/[...slug].vue:13`, `pages/[...slug].vue:13`: `Collections['..._fr']` -> `_de`. Collections names are generated from `content.config.ts`, so typecheck fails until both are renamed together (good detector).
7. `i18n/locales/{en,fr}/global.json` key `switch_french` ("Translate to french"/"Passer en français") -> rename `switch_german` in both; grep for usages of `switch_french` (not yet grepped in app/; planner must check).
8. `LanguageToggle.vue` renders `locale.code` from `locales`; no hardcoded fr.
9. `nuxt.schema.ts` `required: ['en','fr']` -> deleted with the file.
10. `public/site.webmanifest` / README mention not verified for lang.

## Architecture / Recommended order (discretion: order of removal)

1. Baseline commit state; fix pre-existing lint eol-last (app.config.ts:89 will be rewritten anyway).
2. Identity rewrite (`app.config.ts`, `nuxt.config.ts` site, `FolioMeta.vue`, `package.json`, components alt text, footer, `global.json` description). Use placeholder `https://markuswagner.cloud` for `site.url`; set name "Markus Wagner", job per Notion export (planner: read the Notion root page for the job title; do NOT paste phone number; leave `phone` out; PROJECT/FEATURES forbid public phone).
3. Remove no-usage modules (Quasar, content-island) -> generate.
4. Replace vue-sonner with `useToast`; remove Resend + contact form; remove Studio + schema -> generate.
5. fr→de swap (config, collections, content, i18n, types) -> typecheck + generate.
6. Root `/` prerender and Vercel config.
7. Repo hygiene: Dockerfile/CI/GitHub templates/README/renovate; update `.github/copilot-instructions.md`.
8. Visual: colour/logo/font swap (D-06): `ui.colors.primary: 'emerald'` in app.config; `Logo.vue`; font classes `font-geist`/`font-newsreader` in CSS. Needs UI-SPEC (roadmap says UI hint: yes).

## `nuxt generate` / Vercel requirements

- Baseline: `pnpm generate` completes; output `.output/public` (message "deploy .output/public to any static hosting"). Contains `en.html`, `en/...`, `200.html`, `404.html`, `__nuxt_content/*/sql_dump.txt` per collection, `_ipx` pre-optimised images, `_i18n/<hash>/<locale>/messages.json`. [VERIFIED: ran this session]
- **Gap:** no `.output/public/index.html` (only `en.html`) because of `routeRules '/' : { prerender: false }`. On Vercel the site root would fall to `200.html` SPA fallback or 404, and with `strategy: 'prefix'` + `redirectOn: 'root'` the redirect needs client JS. Fix: delete that rule so `/` is prerendered (i18n then renders the default-locale redirect), or add a Vercel redirect `/` -> `/en`. Verify `index.html` exists after generate (add to validation).
- Vercel: Nuxt is auto-detected; for `nuxt generate` set Build Command `pnpm generate` (or `nuxt generate`) and Output Directory `.output/public`; Vercel's Nuxt preset auto-selects static output when generate is used [ASSUMED: from training knowledge, not verified against live docs this session]. A `vercel.json` does not exist in the repo. Root Directory must be set to `markuswagner.cloud` in the Vercel project because the repo root has no `package.json` (repo contains `my-canvas/`, `notion-export/`, etc.). [VERIFIED: ls root; `.github/copilot-instructions.md` says no root package.json]
- pnpm: `packageManager: pnpm@11.29.0` (Corepack). `pnpm-workspace.yaml` has `minimumReleaseAge: 2880` (pnpm setting, install-time only); `allowBuilds` needs `sharp: true` kept.
- Node: local 26.14.0; Dockerfile uses node 24.22.3. Set Vercel Node to a version Nuxt 4.7 supports; add `engines` to package.json is optional [ASSUMED].
- Generate needs network? Baseline ran in this sandbox with network; `icon.provider: 'iconify'` with `clientBundle.scan: true` bundles used icons, and `@nuxt/scripts` + `FolioMeta.vue` analytics script are runtime only. `nuxt generate` offline is not verified.
- `ogImage.zeroRuntime: true` and `@nuxtjs/seo` need `site.url`; with `site.url` still canvas.hrcd.fr, sitemap/OG would emit wrong host, hence fix first.
- `.nuxt/` and `.data/` are gitignored (`.gitignore:3`, `:23`) and untracked [VERIFIED: git check-ignore; `git ls-files` returned no tracked `.nuxt/.data/node_modules` paths]. The summary's "untrack .nuxt/.data" item is already satisfied.
- `.output` was created by my baseline generate (gitignored build artifact). No source files modified.

## Don't Hand-Roll

| Problem | Use Instead |
|---------|-------------|
| Toasts | Nuxt UI `useToast()` (already installed) |
| Locale switching / paths | `useSwitchLocalePath`, `useLocalePath` (already used) |
| Contact delivery | `mailto:` / obfuscated email link; form deferred to v2 |
| Sitemap | `@nuxtjs/seo` (already in modules) |

## Common Pitfalls

1. **Auto-import breakage:** `toast` is injected globally by `imports.presets`; removing the preset leaves 3 unresolved `toast` references that only surface at typecheck/runtime. Detect with `pnpm typecheck` and `grep -rn "toast\." app`.
2. **Collection rename drift:** renaming `_fr`→`_de` in `content.config.ts` without the 6 type-union sites (and vice versa) fails typecheck. Rename atomically.
3. **French text under `de` label:** `git mv` alone leaves French prose; replace with EN copy/German.
4. **Root route not generated:** see Gap above.
5. **Content collection cache:** stale `.nuxt`/`.data` after renaming collections can mask errors; run `rm -rf .nuxt .output .data` (build artifacts only) before the final generate.
6. **Lockfile:** removing deps requires `pnpm install` to update `pnpm-lock.yaml`; CI uses `--frozen-lockfile` and fails if stale. `minimumReleaseAge` can block fresh installs; none new are added.
7. **Phone number and analytics:** `app.config.ts` phone and `FolioMeta.vue` Plausible-style script point at Hugo; both must go, not just be renamed.
8. **LICENSE:** Apache-2.0 requires keeping copyright/notice for derived work; do not blank it without deciding.
9. **Stale instructions file:** `.github/copilot-instructions.md` mislabels the two apps; update so later phases do not edit `my-canvas/`.

## Code Examples

Toast replacement (Nuxt UI `useToast`) [CITED: ui.nuxt.com/docs/components/toast, from training knowledge; confirm]:
```ts
const toast = useToast()
toast.add({ title: t('global.email_copied'), color: 'success' })
```

i18n block after swap:
```ts
i18n: {
  locales: [
    { code: 'en', name: 'English', language: 'en-US' },
    { code: 'de', name: 'Deutsch', language: 'de-DE' },
  ],
  strategy: 'prefix',
  defaultLocale: 'en',
}
```
(`strategy`, `defaultLocale` and the locale shape are quoted from the existing `nuxt.config.ts` lines 100-111 read this session; `de`/`Deutsch`/`de-DE` are new values chosen here.)

## Runtime State Inventory (rename/migration phase)

| Category | Items Found | Action |
|----------|-------------|--------|
| Stored data | None: no database; Nuxt Content SQLite is rebuilt from files each build (`.data` gitignored) | none |
| Live service config | Possible Vercel project/domain, Nuxt Studio GitHub OAuth app and `STUDIO_GITHUB_*` secrets if the owner ever configured them; unknown | owner to confirm none exist; no code action |
| OS-registered state | None found (no launchd/pm2 files in repo) | none |
| Secrets/env vars | `NUXT_PRIVATE_RESEND_API_KEY`, `STUDIO_GITHUB_CLIENT_ID/SECRET` referenced in `.env.example`, docker-compose files, README, CTA URL; `.env` gitignored | remove references; delete any Vercel env vars |
| Build artifacts | `.nuxt/`, `.output/`, `.data/`, `node_modules/` present locally and ignored; `pnpm-lock.yaml` tracked and carries removed packages | `pnpm install` after edits; clean build dirs before final generate |

## Environment Availability

| Dependency | Required By | Available | Version |
|------------|-------------|-----------|---------|
| node | build | yes | v26.14.0 |
| pnpm | install/build | yes | 11.29.0 (matches `packageManager`) |
| node_modules | build | yes | installed |
| network | generate (icons, install) | yes in sandbox | — |
| Vercel CLI | local Vercel check | not probed | — |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | none (no runner; vitest arrives in Phase 2) |
| Config | none |
| Quick run | `cd markuswagner.cloud && pnpm typecheck && pnpm lint` |
| Full suite | `pnpm typecheck && pnpm lint && rm -rf .nuxt .output && pnpm generate` plus the grep checks below |

### Phase Requirements → Check Map
| Req | Behavior | Type | Command |
|-----|----------|------|---------|
| BASE-01 | no removed modules in deps/config/source | grep | `! grep -rniE "quasar\|content-island\|nuxt-studio\|nuxt\.studio\|resend\|vue-sonner\|better-sqlite3" --exclude-dir=node_modules --exclude-dir=.nuxt --exclude-dir=.output --exclude-dir=.data --exclude=pnpm-lock.yaml .` (also run against `pnpm-lock.yaml`; expect no `quasar`/`content-island`/`resend`/`studio`/`sonner` entries; better-sqlite3 may legitimately remain transitively via @nuxt/content, so exclude it from the lockfile check) |
| BASE-01 | no Hugo identity outside exempt sample content | grep | `! grep -rniE "hugo ?richard\|hugorcd\|hrcd\|canvas\.hrcd" --exclude-dir=node_modules --exclude-dir=.nuxt --exclude-dir=.output --exclude-dir=.data --exclude=pnpm-lock.yaml --exclude-dir=projects --exclude-dir=articles .` (`LICENSE` will match "Hugo Richard" by design: add `--exclude=LICENSE` or accept a documented allowlist) |
| BASE-01 | no phone/analytics leftovers | grep | `! grep -rnE "\+33\|analytics\.hrcd\|cal\.com/hugorcd" ... app nuxt.config.ts` |
| BASE-02 | no `fr` locale | grep | `! grep -rnE "'fr'\|\"fr\"\|_fr\b\|fr-FR\|/fr\b" app content.config.ts nuxt.config.ts i18n` and `test ! -d content/fr -a ! -d i18n/locales/fr` |
| BASE-02 | `de` present | file/grep | `test -d content/de && test -d i18n/locales/de && grep -q "'de'" nuxt.config.ts` |
| BASE-02/03 | type-safe collections | typecheck | `pnpm typecheck` |
| lint | style | lint | `pnpm lint` (baseline had 1 eol-last error to fix) |
| BASE-03 | generate works | build | `pnpm generate` exits 0 |
| BASE-03 | outputs exist | file | `test -f .output/public/index.html -a -f .output/public/en.html -a -f .output/public/de.html -a -f .output/public/404.html`; `! test -d .output/public/fr`; `! test -d .output/public/_studio-app`; `! test -f .output/public/__preview.json` |
| identity | metadata | grep on build | `grep -q "Markus Wagner" .output/public/en.html`; `! grep -rl "Hugo\|Canvas is a simple" .output/public/en.html .output/public/de.html` (sample project cards may include "canvas"/Hugo names; use the app-chrome pages, not the Works page) |

### Sampling
- Per task: `pnpm typecheck && pnpm lint`
- Per wave: full `pnpm generate` + grep checks
- Gate: all checks green before `/gsd-verify-work`; a manual visual check of `/en` and `/de` with `pnpm preview` (static `npx serve .output/public`) covering nav, language toggle, toasts (copy email, copy article link), and contact page.

### Wave 0 Gaps
None blocking: no test framework needed. Optionally add a `scripts/check-leftovers.sh` (or `pnpm check:leftovers`) bundling the grep checks so they are repeatable; vitest is out of scope until Phase 2.

## Security Domain (ASVS L1, enforcement enabled)

| ASVS Category | Applies | Control |
|---------------|---------|---------|
| V2/V3 Auth/Session | no (static, Studio `/admin` OAuth removed) | removing Studio eliminates the only auth surface |
| V4 Access control | no | — |
| V5 Input validation | no after Resend/form removal (form was zod-validated) | — |
| V6 Crypto | no | — |
| V14 Config / privacy | yes | remove third-party beacon `analytics.hrcd.fr`; remove committed phone `(+33) 6 21 56 22 18` (Hugo's, but replace with nothing, never with Markus's mobile: P2 PII pitfall); no secrets in `.env.example` after cleanup |

Threats: leaking owner PII via template config (Information Disclosure: allowlist emails only, mailto obfuscation arrives Phase 3); supply chain (fewer deps, lockfile frozen); third-party tracker (Tampering/Privacy: remove).

## State of the Art

`nuxt generate` + Nuxt Content v3 per-collection SQL dump served statically replaces server SQLite on Vercel (observed in generate output). `nuxt-studio` is an editing overlay and conflicts with Notion-as-source (SUMMARY).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@nuxt/content` 3.17 works at generate without a direct `better-sqlite3` dep | Stack | generate fails; restore dep and allowBuilds (cheap, caught by validation) |
| A2 | Vercel auto-detects Nuxt and needs Output Dir `.output/public`, Build `pnpm generate`, Root Dir `markuswagner.cloud` | Vercel | deploy misconfig; owner confirms in Vercel UI |
| A3 | Nuxt UI 4 `useToast().add({ title, color })` API and that `ui.notifications` config keys are inert leftovers | Per-module | toast styling differs; visual check |
| A4 | Favicons/og.png/webmanifest are Canvas-branded | Identity | missed branding; owner to supply assets |
| A5 | Node engine for Vercel | Vercel | build version mismatch |
| A6 | `switch_french` key usage location (not grepped in app/) | fr→de | untranslated/undefined key |

## Open Questions

1. **LICENSE / attribution:** keep Apache-2.0 attribution for Canvas-derived code, or replace? Recommend keep LICENSE and add a NOTICE; ask owner.
2. **Real `site.url`:** assume `https://markuswagner.cloud` (project name); confirm.
3. **Logo, font, colour palette (D-06) and job title/bio:** need owner input or UI-SPEC; `public/assets/hr-sign-*.svg` signature must be replaced or the `Signature` component removed.
4. **Contact page without form:** confirm removal of the form is acceptable (features list says form is v2). Planner must read `Contact.vue` lines 60+ and `content/en/5.contact.md`.
5. **Root `/`:** prerender `/` vs Vercel redirect to `/en`.
6. **`.github/copilot-instructions.md`** describes the app roles inversely; update it in this phase.

## Sources

### Primary (HIGH)
- Repo files read/grepped this session: `.planning/phases/01-de-template/01-CONTEXT.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `research/SUMMARY.md`, `config.json`, `markuswagner.cloud/{nuxt.config.ts,package.json,content.config.ts,nuxt.schema.ts,pnpm-workspace.yaml,.env.example,Dockerfile,.gitignore,i18n/**,app/app.vue,app/app.config.ts,server/**,.github/workflows/*}`, `.github/copilot-instructions.md`
- Executed this session: `pnpm generate` (success), `pnpm typecheck` (clean), `pnpm lint` (1 error)
- `.planning/research/STACK.md` was not read separately (SUMMARY covers it and was read); recommendations here derive from the live repo.

### Secondary/Tertiary (LOW)
- Vercel and Nuxt UI API notes: training knowledge, not verified (A2, A3).

## Metadata

**Confidence:** repo facts HIGH; module removal safety HIGH (grep + baseline build); Vercel settings MEDIUM-LOW
**Research date:** 2026-12-06 · **Valid until:** ~30 days
