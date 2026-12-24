# Known Issues & Deferred Tech Debt

This document tracks non-critical issues, owner-action legal/content items, and architectural follow-ups identified during the codebase audit that were intentionally deferred outside the critical/important bugfix pass.

---

## 1. Legal & Privacy Compliance (Owner Action Required)

| Severity | Location | Issue & Impact | Recommended Follow-Up |
|---|---|---|---|
| High (Legal) | `app/pages/impressum.vue:10`, `app/pages/datenschutz.vue:20` | Both legal pages set `robots: 'index, follow'` while still rendering the draft warning banner and 11 `[OWNER TODO: ...]` placeholders (street, city, second contact channel, VAT ID, editorial address, hosting DPA, Resend info, supervisory authority). | Fill in real legal details in `i18n/locales/{en,de}/legal.json` and remove the draft banner, or temporarily set `robots: 'noindex, follow'` until finalized. |
| High (DSGVO) | `i18n/locales/en/legal.json`, `i18n/locales/de/legal.json` (`datenschutz.cookies.no_tracking`) | Privacy notice claims zero tracking/third-party tools, omitting `@vercel/analytics` & `@vercel/speed-insights` (`nuxt.config.ts:17`), `nuxt-calendly`, Google Fonts (`nuxt.config.ts:242-252`), and the AI Assistant (Google Gemini API). | Update EN/DE privacy notices to accurately document Vercel Analytics/Speed Insights, Calendly, Google Fonts, Resend, and Google Gemini processing. |

---

## 2. Content & Notion Importer Quality

| Severity | Location | Issue & Impact | Recommended Follow-Up |
|---|---|---|---|
| High (Content) | `content/en/project/tutorialtranslator-net.md:16-52` | Contains uncleaned **Silver Oak Cellars** Notion portfolio template boilerplate (`300% Increase in online revenue`, `45% Increased customer retention`, `silveroak.com`), rendered live on `/en/writing/tutorialtranslator-net` and ingested into `PORTFOLIO_CORPUS_MD` and `public/llms-full.txt`. | Replace the template copy in Notion (or add a clean source/override) and re-run `pnpm import:notion`. |
| High (Content) | `content/en/project/wissintra-skill-database.md:21-49` | Contains uncleaned **Google Hardware / `store.google.com` & 10 Webby/Awwwards/Red Dot Awards** Notion template copy. `screenForPublic` strips only `"Google Hardware team"` and `"store.google.com"`, leaving mangled prose (`"worked closely with the  to launch"`) and fake awards in the published page and AI corpus. | Replace the template copy in Notion (or strip the template block in `importer/clean.ts`) and re-run `pnpm import:notion`. |
| Medium | `importer/corpus.ts`, `importer/llms.ts` | Project frontmatter (`description`, `tags`, `technologies`, `milestone`, `participation`, `url`) is not emitted into `PORTFOLIO_CORPUS_MD` or `public/llms-full.txt`, leaving 6 of 11 projects (`apollo-kpi-dashboard`, `cleaning-roboter-frontend`, `nxp-ces-expo-las-vegas-2015`, `vogele-shoes-kpi-dashboard`, `easyjet-raffle`, `riddle-rush`) as near-empty stubs for the AI assistant. | Include concise frontmatter metadata bullets in `renderCorpusSection` and `renderLlmsFull` while staying under the 40 KB green corpus budget. |
| Medium | `importer/merge.ts:53-84`, `content/en/project/brother-truck-showcase.md:29-31` | `parseHeaderLines` stops at the first blank line inside `My Participation:`, leaving raw Notion metadata (`Tags: ...`, `Images: Brother%20Truck%20Showcase/...`, `November 30, 2022 Add Picture`) rendered inside the markdown body. | Handle multi-line / blank-line-separated Notion header properties in `importer/merge.ts` or clean the source export. |
| Low | `content/en/experience/dtad-gmbh-2023-11.md:23` | Broken Notion link formatting `[S](http://ASP.net)upport/Replacing`. | Fix the source Markdown link in Notion and re-import. |
| Low | `content/en/skills/skills.md:8-10` | Raw Google Drive resume links (`docs.google.com/document/d/...`) are stripped in `app/pages/cv.vue:114-141`, but still appear in `HomeSkills.vue`, `corpus.generated.ts`, and `public/llms-full.txt`. | Strip the redundant Google Drive links during import in `importer/clean.ts` or `importer/public-text.ts`. |
| Low | `importer/llms.ts:69-103` | `typeLabels` omits `certifications` (renders lowercase `## certifications`), empty descriptions emit trailing colons (`- [Profile](...): `), and line 99 hardcodes `(~25.4 KB)` instead of computed corpus size. | Add `certifications: 'Certifications'`, omit `: ` when description is empty, and compute the displayed size dynamically. |

---

## 3. Infrastructure, Dependencies & CI

| Severity | Location | Issue & Impact | Recommended Follow-Up |
|---|---|---|---|
| Medium | `server/utils/rateLimit.ts` | Rate-limit state is stored in a process-local `Map` (`per-isolate`). On Vercel serverless deployments with multiple concurrent/cold-start isolates, per-IP limits are enforced per isolate rather than globally. | Back the limiter with a distributed store (e.g., Upstash Redis / Vercel KV / Nitro `useStorage('cache')`) if abuse becomes observable in production. |
| Medium | `package.json:44`, `.nuxt/tsconfig.server.json:125-127` | Dual `h3` versions: `package.json` installs `h3@^2.1.1` (used by Vitest) while Nuxt 4.7 / Nitro 2.14 resolves `h3@1.15.11` for server builds. Current code uses dual-compatible APIs (`setResponseHeader`, `createError`), but future server changes can easily drift between v1 and v2 APIs. | Align the direct `h3` dependency with Nitro's version (or remove the direct dependency once Nitro upgrades to h3 v2). |
| Medium | `.github/workflows/deploy.yml:125-129`, `.githooks/pre-push:12`, `tests/e2e/` | Playwright E2E tests are commented out in CI and pre-push hooks. Several E2E specs still contain pre-existing selector drift (`tests/e2e/portfolio.spec.ts:40-41` expects `img[alt="Markus Wagner Profile Picture"]` and raw `/assets/profile_picture_mw.png$`; several specs target removed `nav a#works` / `nav a#writing` links while `Navbar.vue` uses a 5-item nav). | Reconcile the E2E nav/avatar selectors with the current 5-item navbar and `<NuxtImg>` output, then re-enable `pnpm test:e2e` in CI. |
| Low | `server/api/flags.get.ts:17`, `app/composables/useFeatureFlags.ts` | The `'banner-copy'` flag is evaluated on every request but never read in `app/` or `server/`. On static GitHub Pages builds (`nuxt generate`), client navigations without a prerendered payload can trigger a 404 fetch to `/api/flags`. | Remove `'banner-copy'` if unused, and consider skipping `/api/flags` fetches on static builds (e.g., via a `public.staticBuild` runtime flag). |

---

## 4. i18n, Accessibility & UX Polish

| Severity | Location | Issue & Impact | Recommended Follow-Up |
|---|---|---|---|
| Low | `app/components/layout/Navbar.vue:76`, `app/components/AssistantDrawer.vue:22,24,32`, `app/components/AssistantFallbackSlideover.vue:50,58` | Hardcoded English labels/aria-labels (`"View profile"`, `"AI assistant"`, `"Open AI assistant"`, `"CV"`, `"Contact"`) render in English on `/de/*` routes. | Migrate labels to `i18n/locales/{en,de}/*.json` (updating `tests/e2e/phase7.spec.ts:53` if changing `"CV"` on `/de`). |
| Low | `app/components/AssistantChatSlideover.vue:15-29`, `app/app.vue:7-12` | Inline local `t()` dictionaries bypass `@nuxtjs/i18n` locale files; `AssistantChatSlideover.vue` also contains minor German typos (`"keine live-Nachrichten"`, `"Stop"`). | Move strings into `i18n/locales/{en,de}/global.json` (remembering to update `tests/unit/errorHandling.test.ts` if touching `global.errors`) and fix German casing/spelling. |
| Low | `i18n/locales/{en,de}/contact.json:25-33,36-41`, `navigation.json:4`, `global.json:28-35` | Unused i18n keys left over from earlier contact layout and unfinished `/experience#example-projects` consolidation. | Prune unused keys once the navigation/experience architecture is finalized. |
| Low | `app/components/content/Contact.vue:77,161,218`, `app/components/layout/CalendlyButton.vue:11` | Subject input placeholder repeats its label (`$t('contact.subject')`); Calendly URL `'https://calendly.com/mwa93'` is hardcoded in two components; tooltip advertises `⌘O` shortcut which is only registered in `app/pages/[...slug].vue:23-36` (inactive on `/experience`, `/cv`, `/works/*`, `/writing/*`, legal pages). | Add `contact.placeholders.subject`, move Calendly URL to `app.config.ts`, and hoist `defineShortcuts({ meta_o })` to `app/layouts/default.vue`. |
| Low | `app/components/layout/Footer.vue:33` | `new Date().getFullYear()` evaluated directly in template can theoretically cause an SSR/client hydration mismatch across the UTC/local New Year midnight boundary. | Pin the copyright year in `useState` initialized on the server or derive from a build-time constant. |

---

## 5. Code Hygiene & Repository Cleanup

| Severity | Location | Issue & Impact | Recommended Follow-Up |
|---|---|---|---|
| Low | `app/pages/experience.vue:3` + `ExperienceTimeline.vue:16`, `app/pages/works/index.vue:3` / `writing/index.vue:3` + `ProjectImportedList.vue:12` | Parent pages and their child list components run duplicate `useAsyncData` queries against the same collections under different cache keys. | Pass loaded rows via props or share a single `useAsyncData` key. |
| Low | `app/components/home/Social.vue:17-25`, `app/pages/cv.vue:63-71` | Identical `safeHref(contact)` helper is duplicated in two files and does not call `stripControlAndSpace()` before scheme checks (unlike `ProseA.vue` and `imageOptimization.ts`). | Extract a shared `sanitizeContactHref()` helper in `app/utils/`. |
| Low | `app/components/content/Experiences.vue`, `app/composables/useClipboard.ts`, `schemas/content-frontmatter.ts:18` | Unused legacy Canvas component (`Experiences.vue`) and unused legacy `document.execCommand('copy')` composable (`useClipboard.ts` — shadowed by `@vueuse/nuxt`); `participation` project frontmatter field is extracted by the importer but never rendered. | Delete dead files and either render `participation` in `ProjectDetail.vue` or document it as metadata-only. |
| Low | Root workspace (`03-02-PLAN.md`, `03-03-PLAN.md`, `my-canvas/.nuxt`, `src/my_new_homepage/__init__.py`, `pyproject.toml`, `uv.lock`) | Leftover planning documents, sub-directory `.nuxt` cache, and an unused Python package scaffold sit at the repository root. | Remove or archive unneeded root artifacts once confirmed unused. |
