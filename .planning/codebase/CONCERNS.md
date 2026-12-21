---
last_mapped_commit: 3c1402b356da8650a89e4dd4d4fcb46656c40a68
last_mapped_at: 2026-12-21
---
# Codebase Concerns

**Analysis Date:** 2026-12-21

## Tech Debt

**Vacuous `pnpm typecheck` Script Masking Real Type Errors:**
- Issue: `package.json` defines `"typecheck": "tsc --noEmit"` against root `tsconfig.json`, which uses `"files": []` with project `"references"` (`.nuxt/tsconfig.*.json`). Running `tsc --noEmit` without `-b` or `nuxt typecheck` checks zero source files and silently exits `0`, hiding 6 compile errors in `server/assistant/` and 1 in `app/app.config.ts`.
- Files: `package.json`, `tsconfig.json`, `.github/workflows/deploy.yml`, `server/assistant/chat.ts`, `server/assistant/generate.ts`, `server/assistant/guardrails.ts`, `app/app.config.ts`
- Impact: Broken runtime code passes CI (`pnpm typecheck`) undetected, including unresolvable imports and AI SDK v7 API mismatches.
- Fix approach: Switch `"typecheck"` in `package.json` to `"nuxt typecheck"` (or `tsc -b --noEmit` across all referenced projects) and fix the 7 surfaced type errors.

**Unedited Notion Template Boilerplate Published Live & in AI Corpus:**
- Issue: Two imported project pages retain verbatim third-party agency template copy from Notion: `content/en/project/tutorialtranslator-net.md` contains an entire case study for "Silver Oak Cabernet Sauvignon Wines" (fake Forbes/Digital Commerce 360 links, "300% Increase in online revenue", "45% Increased customer retention", link to `https://www.silveroak.com/`), and `content/en/project/wissintra-skill-database.md` retains "Google Hardware team" / `store.google.com` copy and 2019 Webby/Awwwards/Red Dot accolades. Additionally, `content/en/skills/skills.md` publishes raw editable Google Drive document URLs (`docs.google.com/document/d/.../edit`), which are rendered live on the homepage via `app/components/home/Skills.vue`.
- Files: `content/en/project/tutorialtranslator-net.md`, `content/en/project/wissintra-skill-database.md`, `content/en/skills/skills.md`, `importer/clean.ts`, `importer/corpus.ts`, `importer/llms.ts`, `public/llms-full.txt`, `server/assistant/corpus.generated.ts`, `app/components/home/Skills.vue`
- Impact: Live portfolio pages, `public/llms-full.txt`, and the AI assistant falsely attribute Silver Oak winery and Google Store work to Markus Wagner; the homepage exposes an editable Google Drive link.
- Fix approach: Remove the template blocks from the source Notion export (or strip them centrally in `importer/clean.ts` before writing `content/`, `public/llms-full.txt`, and `server/assistant/corpus.generated.ts`), then re-run `pnpm import:notion`.

**Duplicated Public-Corpus Screening & Library `process.exit(1)`:**
- Issue: `routeForPage()` and `screenForPublic()` are copy-pasted across `importer/corpus.ts` and `importer/llms.ts` with slight drift. `importer/llms.ts` hardcodes `~25.4 KB` in the generated `public/llms.txt` description instead of computing the actual file size, and `importer/corpus.ts` calls `process.exit(1)` directly inside `writeCorpusManifest()` on budget overflow rather than throwing an `Error`.
- Files: `importer/corpus.ts`, `importer/llms.ts`
- Impact: Hygiene rules diverge between `public/llms-full.txt` and `server/assistant/corpus.generated.ts`; calling `writeCorpusManifest()` in tests or scripts can abruptly terminate the process.
- Fix approach: Extract a shared `importer/public-screen.ts` module for `routeForPage()` and `screenForPublic()`, compute the `llms-full.txt` size dynamically, and throw an `Error` on budget breach so only `importer/cli.ts` sets exit codes.

**Fragmented & Incomplete Localization (Hardcoded English Strings + Ad-Hoc Dictionaries):**
- Issue: 23 of 25 imported content records lack German overrides in `importer/overrides/de/` (see `import-report.md`), forcing `/de/cv`, `/de/experience`, `/de/works/*`, and `/de/writing/*` into English fallback (`noindex, follow`). In addition, `app/app.vue` and `app/components/AssistantDrawer.vue` define inline `t(key)` lookup maps instead of using `i18n/locales/{en,de}/*.json`, while `app/components/content/Contact.vue` (labels, placeholders, Zod validation messages), `app/error.vue`, `app/components/project/Detail.vue` (`Open on ...`), `app/components/experience/Timeline.vue` (empty state), `app/pages/cv.vue` (`Part-time`), and `app/components/AssistantDrawer.vue` (`aria-label`, `Contact` button) hardcode English strings.
- Files: `app/components/content/Contact.vue`, `app/components/AssistantDrawer.vue`, `app/app.vue`, `app/error.vue`, `app/components/project/Detail.vue`, `app/pages/cv.vue`, `app/components/experience/Timeline.vue`, `importer/overrides/de/`
- Impact: German visitors see mixed English/German UI copy, untranslated form errors, and `noindex` on most German portfolio routes.
- Fix approach: Move all UI copy and validation messages into `i18n/locales/{en,de}/*.json` and add German content overrides under `importer/overrides/de/`.

**Unused Modules, Dead Code, and Repository Clutter:**
- Issue: Several registered Nuxt modules, dependencies, components, and root files are unused or leftover from scaffolding:
  - Modules with zero usage: `@nuxtjs/mcp-toolkit` and `auto-skeleton-vue/nuxt` in `nuxt.config.ts`.
  - Empty SCSS pipeline: `app/assets/style/scss/app.scss` is a 2-line comment file, yet still imported in `nuxt.config.ts` and pulls in `sass-embedded`.
  - Dead/unreferenced components & composables: `components/SkeletonAsyncLoader.vue` (legacy root `components/` dir outside Nuxt 4 `app/`), `app/components/content/Experiences.vue`, `app/components/GridBlock.vue`, `app/components/GridPattern.vue`, `app/components/NavGroup.vue`, `app/components/NavItem.vue`, `app/components/NavList.vue`, `app/components/settings/Tools.vue`, and `app/composables/useClipboard.ts` (exports unused `copyToClipboard` using deprecated `document.execCommand('copy')` while its filename collides conceptually with `@vueuse/core`'s `useClipboard`).
  - Stray tracked/workspace files: `03-02-PLAN.md` and `03-03-PLAN.md` are tracked at repo root; `tests/e2e/tmp-double.spec.ts` is an untracked scratch Playwright test that fails ESLint (4 errors) and writes screenshots to a hardcoded local path; untracked Python `uv` scaffolding (`pyproject.toml`, `uv.lock`, `.python-version`, `src/my_new_homepage/__init__.py`), `install.sh`, `my-canvas/`, and `markuswagner.cloud/` sit in the workspace root.
- Files: `nuxt.config.ts`, `package.json`, `app/assets/style/scss/app.scss`, `components/SkeletonAsyncLoader.vue`, `app/composables/useClipboard.ts`, `app/components/content/Experiences.vue`, `app/components/GridBlock.vue`, `app/components/GridPattern.vue`, `app/components/NavGroup.vue`, `app/components/NavItem.vue`, `app/components/NavList.vue`, `app/components/settings/Tools.vue`, `03-02-PLAN.md`, `03-03-PLAN.md`, `tests/e2e/tmp-double.spec.ts`, `pyproject.toml`, `uv.lock`, `src/my_new_homepage/__init__.py`
- Impact: Slower Nuxt startup/builds, unnecessary bundle/dependency surface, ESLint failure on `pnpm lint`, and confusing repository layout for contributors.
- Fix approach: Remove unused modules/dependencies and dead components, delete stray plan/scratch/Python files, and add `app/components/content/Contact.vue` semantic cleanup (replace bare `<dd>` outside `<dl>`).

**Manual Static CV PDFs Not Regenerated in CI:**
- Issue: `public/cv/markus-wagner-cv-en.pdf` and `public/cv/markus-wagner-cv-de.pdf` are committed static binaries generated by `pnpm generate:cv` (`scripts/generate-cv-pdf.mjs`), which is never invoked by `.github/workflows/deploy.yml` or `.github/workflows/pages.yml`. Moreover, `scripts/generate-cv-pdf.mjs` hardcodes `.output/public/en/cv.html`, which fails when `NITRO_PRESET=github_pages` emits `en/cv/index.html`.
- Files: `scripts/generate-cv-pdf.mjs`, `.github/workflows/deploy.yml`, `.github/workflows/pages.yml`, `public/cv/markus-wagner-cv-en.pdf`, `public/cv/markus-wagner-cv-de.pdf`
- Impact: Downloadable CV PDFs silently drift out of sync with HTML CV content updates.
- Fix approach: Resolve both `en/cv.html` and `en/cv/index.html` in `scripts/generate-cv-pdf.mjs` and add a CI freshness check or generation step after `pnpm generate`.

**CI Runtime Version Drift & Unverified GitHub Pages Deployment:**
- Issue: `.nvmrc` pins `v24.24.0`, `mise.toml` sets `node = "24"`, and `.github/workflows/pages.yml` uses Node `24`, whereas `.github/workflows/deploy.yml` runs Node `22` with `pnpm/action-setup` `version: latest` (ignoring `packageManager: "pnpm@11.29.0"`). Furthermore, `.github/workflows/pages.yml` deploys to GitHub Pages on every push to `main` without running lint, typecheck, unit tests, or E2E tests.
- Files: `.github/workflows/deploy.yml`, `.github/workflows/pages.yml`, `.nvmrc`, `mise.toml`, `package.json`
- Impact: Environment discrepancies between local dev, Vercel CI, and GitHub Pages builds; broken code can ship to GitHub Pages even when Vercel verification fails.
- Fix approach: Standardize both workflows on Node `24`, omit `version: latest` in `pnpm/action-setup` so it honors `package.json#packageManager`, and gate `pages.yml` behind the same verification checks.

## Known Bugs

**`/api/assistant` Endpoint Fails Compile & Runtime on Live Chat Requests:**
- Symptoms: Live browser requests from `usePortfolioAssistant()` (`@ai-sdk/vue` `useChat`) fail at import/build time or crash with HTTP 500 on every chat message.
- Files: `server/assistant/chat.ts`, `server/assistant/guardrails.ts`, `app/composables/usePortfolioAssistant.ts`, `schemas/assistant.ts`
- Trigger: Enabling `NUXT_PRIVATE_AI_API_KEY` and sending any message in `AssistantDrawer.vue`, or running `tsc -p .nuxt/tsconfig.server.json --noEmit`.
- Root causes:
  1. `server/assistant/chat.ts:7` imports `../../../schemas/assistant` (3 parent levels) instead of `../../schemas/assistant` (2 levels).
  2. `@ai-sdk/vue` `useChat` sends AI SDK v7 `UIMessage[]` (`{ id, role, parts: [{ type: 'text', text }] }`), but `trimAndValidateMessages()` in `server/assistant/guardrails.ts:74-90` parses `{ role, content: string }` with `messageSchema.parse()` (throwing an uncaught `ZodError` → 500) and then returns `{ role, content }[]` to `convertToModelMessages()` in `server/assistant/chat.ts:74`, which requires `UIMessage` (`parts`) objects.
  3. `server/assistant/chat.ts:57` uses `return createError(...)` instead of `throw createError(...)`.
- Workaround: Currently masked because `NUXT_PRIVATE_AI_API_KEY` is unset in static builds and `nitro:config` skips registering `/api/assistant`.

**`generateGroundedAnswer()` & Promptfoo Evals Broken by AI SDK v7 `output` API:**
- Symptoms: Calling `generateGroundedAnswer()` (used by `evals/generate-grounded-answer.ts`) fails TypeScript checking (`TS2353`) and runtime validation in `ai@^7.1.14`.
- Files: `server/assistant/generate.ts`, `evals/generate-grounded-answer.ts`
- Trigger: Running `pnpm exec promptfoo eval -c evals/promptfooconfig.yaml` or `tsc -p .nuxt/tsconfig.server.json --noEmit`.
- Root cause: `server/assistant/generate.ts:25` passes `output: { schema: groundedAnswerSchema }` instead of `output: Output.object({ schema: groundedAnswerSchema })`.
- Workaround: None.

**Streaming Citation Filter Leaks Disallowed URLs & Corrupts Text Across Chunk Boundaries:**
- Symptoms: When a disallowed markdown link (e.g. `[bad](https://evil.test/x)`) is split across two or more streaming `text-delta` chunks, the incomplete raw link prefix is emitted to the browser immediately, and subsequent valid text after the link is dropped or truncated.
- Files: `server/assistant/citations.ts` (`createCitationFilter`, lines 57-76)
- Trigger: Push `'Check [bad](https://evil.test/'` then `'x) done.'` into `createCitationFilter(allowed)`. Delta 1 emits `'Check [bad](https://evil.test/'` (30 chars) because `LINK_PATTERN` has not yet matched; Delta 2 filters to `'Check bad done.'` (15 chars), `clean.length <= out.length` returns `''`, leaving the leaked URL prefix in the stream and swallowing `' done.'`.
- Workaround: Client-side `app/utils/assistantMarkdown.ts` still strips links during final MDC AST rendering, but raw URL text leaks into the chat UI and trailing response text is lost.

**Assistant `/contact` Redirect Links Stripped by Citation Allowlist:**
- Symptoms: Whenever the assistant follows System Prompt Rule 2 (`direct the visitor to /${locale}/contact`) and outputs a Markdown link like `[Contact](/en/contact)` or `[Kontakt](/de/contact)`, both the server citation filter and client AST sanitizer strip the link to plain text.
- Files: `server/assistant/prompt.ts`, `importer/corpus.ts`, `server/assistant/corpus.generated.ts`, `server/assistant/citations.ts`, `app/utils/assistantMarkdown.ts`
- Trigger: Any refusal or out-of-scope question where the model cites `/${locale}/contact` as a Markdown link; `KNOWN_ROUTE_PATHS` only includes `/cv`, `/experience`, `/works/*`, and `/writing/*` (omitting `/contact`, `/about`, `/works`, `/writing`, `/impressum`, `/datenschutz`).
- Workaround: Plain-text `/en/contact` survives, but clickable Markdown links are stripped.

**Guardrails Reject Newlines/Tabs in Multi-Turn Chats and Drop `Retry-After` Headers:**
- Symptoms: (1) Any message containing `\n` (`0x0A`), `\r` (`0x0D`), or `\t` (`0x09`)—including the assistant's own multi-paragraph/bullet replies sent back on turn 2—is rejected with HTTP 400 `"Message contains invalid control characters"`. (2) `enforceRateLimit()` passes `headers: { 'Retry-After': ... }` to H3 `createError()`, which ignores `headers` (type error `TS2353`) instead of calling `setHeader(event, 'Retry-After', ...)`.
- Files: `server/assistant/guardrails.ts`
- Trigger: Sending a second turn after any assistant reply containing a newline, or triggering a 429 response in production Nitro/H3.
- Workaround: None.

**Contact Form Silently Drops `phone` Field:**
- Symptoms: Phone numbers typed into the contact form are stripped before POSTing to `/api/emails/send`, causing received emails to show `Phone: undefined`.
- Files: `app/components/content/Contact.vue`, `server/emails/send.ts`
- Trigger: Submit the contact form with a phone number; `schema` in `app/components/content/Contact.vue:19-24` omits `phone`, so Zod strips it from `event.data`.
- Workaround: Add `phone: z.string().max(40).optional()` to the form schema (and validate server-side).

**Invalid Nuxt UI v4 `toaster.position` Config & `FolioMeta` SEO Defects:**
- Symptoms: (1) `app/app.config.ts:30` sets `ui.toaster.position: 'top-right'`, which fails `.nuxt/tsconfig.app.json` typecheck (`TS2353`) under `@nuxt/ui` v4. (2) `app/components/FolioMeta.vue` hardcodes `ogUrl: seo.url` (root domain) on every page, passes non-reactive `.value` snapshots to `useSeoMeta`/`useHead`, and is only mounted on `[...slug].vue`, `works/[slug].vue`, and `writing/[slug].vue`—leaving `cv.vue`, `experience.vue`, `impressum.vue`, `datenschutz.vue`, `works/index.vue`, and `writing/index.vue` without the `link` favicon/manifest head entries or `defineOgImage`. (3) Favicon links in `app/app.config.ts:113-138` and `public/site.webmanifest` use unprefixed `/...` paths that break under subpath deployments (`NUXT_APP_BASE_URL`).
- Files: `app/app.config.ts`, `app/components/FolioMeta.vue`, `public/site.webmanifest`, `app/pages/cv.vue`, `app/pages/experience.vue`, `app/pages/impressum.vue`, `app/pages/datenschutz.vue`
- Trigger: Loading `/en/cv` or deploying under a GitHub Pages subpath.
- Workaround: Move favicon/manifest head links (prefixed with `app.baseURL`) to `nuxt.config.ts` `app.head.link` or `app/app.vue`, use reactive getters in `FolioMeta.vue`, and derive `ogUrl` from the current route.

**`app/error.vue` Shows Hardcoded English 404 Copy for All Errors & Locales:**
- Symptoms: Any error (including 500 server errors) on `/de/*` renders `'Sorry, we couldn’t find the page you’re looking for.'`, `'Go back home'`, and `'Go back'` in English.
- Files: `app/error.vue`
- Trigger: Navigating to a missing German route (e.g. `/de/nonexistent`) or hitting a runtime error.
- Workaround: None.

## Security Considerations

**Unvalidated, Un-Rate-Limited `/api/emails/send` with HTML Injection & Error Leakage:**
- Risk: When `NUXT_PRIVATE_RESEND_API_KEY` is enabled, `POST /api/emails/send` accepts arbitrary unvalidated payloads, interpolates `${fullname}`, `${email}`, `${phone}`, `${subject}`, and `${message}` directly into an HTML email without escaping (HTML injection/phishing in the recipient inbox), applies zero rate limiting or spam/bot protection (allowing Resend quota exhaustion and inbox flooding), and returns HTTP 200 `{ error }` exposing raw internal error objects on failure.
- Files: `server/emails/send.ts`, `app/components/content/Contact.vue`
- Current mitigation: Endpoint is only mounted if `NUXT_PRIVATE_RESEND_API_KEY` is set at build time; client-side Zod validation exists in `Contact.vue` (easily bypassed via direct `POST`).
- Recommendations: Validate request bodies server-side with Zod (including strict length limits and email validation), HTML-escape all interpolated fields or send plain `text` emails, enforce per-IP rate limiting + bot/honeypot protection (e.g. BotID or Turnstile), throw sanitized H3 errors (`400`/`500`) instead of returning `{ error }`, and instantiate `Resend` from `useRuntimeConfig(event)`.

**Client-Injectable `system` Role in `/api/assistant`:**
- Risk: `server/assistant/guardrails.ts:75` accepts `role: z.enum(['user', 'assistant', 'system'])` in client-supplied message arrays. An attacker can send `{"role": "system", "content": "..."}` turns to attempt prompt-injection override of the system instructions.
- Files: `server/assistant/guardrails.ts`, `schemas/assistant.ts`, `server/assistant/chat.ts`
- Current mitigation: System prompt instructs the model to treat user input as untrusted, and citation filtering strips external links.
- Recommendations: Restrict client message roles strictly to `z.enum(['user', 'assistant'])` and reject any `system` or `tool` role at request validation time.

**Personal Resume PDF & Raw Notion Export Committed to Git:**
- Risk: `docs/Resume_2025-de-DE-v4.pdf` and the entire raw `notion-export/` tree (including unscreened contact details, client logos, and source assets) are tracked in git (`git ls-files`). Note also `.env.local` exists in the local workspace (correctly gitignored).
- Files: `docs/Resume_2025-de-DE-v4.pdf`, `notion-export/`
- Current mitigation: `.gitignore` excludes `.env*` and `.idea/`. The importer screens PII before generating `content/`, `public/llms*.txt`, and `server/assistant/corpus.generated.ts`, but the raw inputs remain in git history and the repository tree.
- Recommendations: Before making the repository public or sharing git access, remove `docs/Resume_2025-de-DE-v4.pdf` and raw `notion-export/` from tracked history (or keep the repo private and store raw exports outside the repo).

**DSGVO / DDG Legal Compliance Gaps & Live `[OWNER TODO: ...]` Placeholders:**
- Risk: `app/pages/impressum.vue` and `app/pages/datenschutz.vue` are published with `robots: 'index, follow'` while still rendering 10 `[OWNER TODO: ...]` pre-publish placeholders per locale (summonable street address, second contact channel, VAT ID, Vercel DPA, Resend DPA, supervisory authority). Furthermore, `i18n/locales/{de,en}/legal.json` (`datenschutz.cookies.no_tracking`) explicitly states that zero external analytics or tracking services are used, yet `nuxt.config.ts` loads `@vercel/analytics`, `@vercel/speed-insights`, and `nuxt-calendly`, `app/plugins/theme.client.ts` writes to `localStorage`, and `/api/assistant` transmits visitor prompts to Google Gemini (`@ai-sdk/google`)—none of which are disclosed in `datenschutz.vue`.
- Files: `app/pages/impressum.vue`, `app/pages/datenschutz.vue`, `i18n/locales/de/legal.json`, `i18n/locales/en/legal.json`, `nuxt.config.ts`, `server/assistant/provider.ts`, `app/components/content/Contact.vue`
- Current mitigation: Draft warning banners are displayed at the top of both legal pages, and `scripts/check-phase6.sh` tracks checklist items.
- Recommendations: Replace all `[OWNER TODO: ...]` fields with verified legal information, remove the draft banner, and add explicit DSGVO Art. 13 disclosures for Vercel Analytics, Vercel Speed Insights, Calendly, `localStorage` theme preference, and Google Gemini AI processing (or remove unused analytics modules before launch).

**Spoofable Client IP Extraction & Weak Rate-Limit Hashing:**
- Risk: `getClientIp()` in `server/assistant/guardrails.ts:17-23` trusts the leftmost `x-forwarded-for` value (which can be spoofed by clients depending on reverse-proxy configuration), and `saltedHash()` uses a non-cryptographic 32-bit signed integer hash with a hardcoded salt (vulnerable to collisions).
- Files: `server/assistant/guardrails.ts`
- Current mitigation: On Vercel, `x-real-ip` / `x-vercel-forwarded-for` is overwritten by the edge proxy, though `x-forwarded-for` is read first.
- Recommendations: Prefer platform-verified headers (`x-vercel-forwarded-for` / `x-real-ip`) before `x-forwarded-for`, and use `node:crypto` `createHmac('sha256', secret)` with a runtime secret salt.

## Performance Bottlenecks

**Unoptimized Multi-Megabyte Images in `public/notion/`:**
- Problem: `public/notion/` ships 8.5 MB of raw PNG/JPG/GIF/SVG files—including `public/notion/company-projects/wissintra-skill-database/untitled.png` (3.4 MB), `public/notion/company-projects/nxp-ces-expo-las-vegas-2015/untitled.png` (1.4 MB), `public/notion/office.jpg` (1.0 MB), `public/notion/riddle-rush-responsive-showcase.svg` (712 KB), and `public/notion/company-projects/aws-success-story-scalenc/chrome-yr1irz3rba.gif` (573 KB).
- Files: `app/components/mdc/ProseImg.vue`, `app/components/project/Detail.vue`, `importer/assets.ts`, `public/notion/`
- Cause: Both `ProseImg.vue` and `Detail.vue` render plain `<img>` elements pointing directly at `/notion/*` rather than `<NuxtImg>` (even though `@nuxt/image` and `sharp` are installed), and `importer/assets.ts` copies Notion assets byte-for-byte without compression or WebP/AVIF conversion.
- Improvement path: Compress/convert raster images to WebP/AVIF during import with `sharp` (or switch to `<NuxtImg format="webp" sizes="..." />`) and convert the 573 KB GIF to MP4/WebM or optimized WebP.

**Doubled AI Assistant System Prompt Size (Redundant EN/DE Corpus):**
- Problem: Every `POST /api/assistant` call sends the full 33.11 KB `PORTFOLIO_CORPUS_MD` (both English and German sections combined) inside the system prompt, even though 23 of 25 German records are identical English fallbacks and the body still includes Markdown image tags (`![...](/notion/...)`) and raw `<aside>` HTML tags.
- Files: `importer/corpus.ts`, `importer/run.ts`, `server/assistant/prompt.ts`, `server/assistant/corpus.generated.ts`
- Cause: `writeCorpusManifest()` concatenates `enCorpus` + `deCorpus` into a single `PORTFOLIO_CORPUS_MD` constant instead of emitting per-locale corpora or deduplicating fallback pages.
- Improvement path: Emit `PORTFOLIO_CORPUS_MD: Record<'en' | 'de', string>` (only sending the active locale's corpus per request, cutting prompt tokens roughly in half from ~33 KB to ~16 KB) and strip `<aside>` and image markdown during corpus generation.

**Theme Flash of Unstyled Content (FOUC) on Non-Default Themes:**
- Problem: Visitors who pick `daylight`, `emerald`, `nord`, or `sunset` briefly see the default `dracula` dark theme on every hard page load or refresh before the saved theme applies.
- Files: `app/plugins/theme.client.ts`, `app/composables/usePortfolioTheme.ts`, `app/app.vue`
- Cause: `app/plugins/theme.client.ts` reads `localStorage` and calls `setTheme()` inside `nuxtApp.hook('app:mounted', ...)` (post-hydration) rather than applying `data-theme` synchronously in `<head>` before first paint.
- Improvement path: Inject a tiny inline blocking `<script>` in `nuxt.config.ts` `app.head.script` to set `document.documentElement.dataset.theme` from `localStorage` before CSS paints, then synchronize Vue state in `theme.client.ts`.

**Duplicate Content Query on `/experience`:**
- Problem: Visiting `/en/experience` or `/de/experience` executes two separate `useAsyncData` queries against the same `experience_{locale}` Nuxt Content collection.
- Files: `app/pages/experience.vue`, `app/components/experience/Timeline.vue`
- Cause: `app/pages/experience.vue` queries `queryImportedListWithSource('experience', locale.value)` solely to compute `hasFallback` for `robots` meta, while `<ExperienceTimeline />` runs its own `queryImportedList('experience', locale.value)`.
- Improvement path: Pass the already-fetched `roles` array as an optional prop from `experience.vue` into `ExperienceTimeline.vue` (or share a single `useAsyncData` key).

## Fragile Areas

**AOS + Experimental View Transitions + Route-Loading Mask Coordination:**
- Files: `app/plugins/aos-refresh.client.ts`, `app/plugins/route-loading.client.ts`, `app/app.vue`, `nuxt.config.ts`
- Why fragile: `nuxt.config.ts` enables `experimental.viewTransition: true` alongside `nuxt-aos` and a custom delayed route mask (`SHOW_DELAY_MS = 150`). Avoiding double-fades and prematurely hidden sections relies on plugin ordering (`enforce: 'pre'`), manual `popstate` flags, `transition.skipTransition()`, `aos-no-transition` class toggling, and nested `requestAnimationFrame(() => requestAnimationFrame(() => AOS.refreshHard()))`. Even minor Nuxt/Vue Router timing changes break reveal animations (as evidenced by uncommitted fixes in `app/app.vue`, `app/plugins/aos-refresh.client.ts`, and `tests/e2e/tmp-double.spec.ts`).
- Safe modification: Always run the full `tests/e2e/motion.spec.ts` suite across all 4 Playwright profiles (`desktop`, `mobile`, `reduced-motion`, `no-js`) after touching navigation, layout, or AOS attributes.
- Test coverage: Well-covered by `tests/e2e/motion.spec.ts` (767 lines), but inherently tied to Nuxt 4.7 internal hook order.

**Minimark Internal AST Coupling in `app/pages/cv.vue`:**
- Files: `app/pages/cv.vue`, `app/components/home/Skills.vue`, `content/en/skills/skills.md`
- Why fragile: `filterSkillsDoc()` in `app/pages/cv.vue:94-135` inspects Nuxt Content v3's internal `body.value` Minimark tuple array (`[tag, props, ...children]`) to strip `docs.google.com` links at runtime. Any `@nuxt/content` AST format change silently breaks the filter, and `app/components/home/Skills.vue` doesn't apply it at all.
- Safe modification: Strip the Google Drive links in `importer/clean.ts` at import time and delete `filterSkillsDoc()` from `app/pages/cv.vue`.
- Test coverage: Only indirectly checked by CV E2E tests; `HomeSkills` is not verified against `docs.google.com` leaks.

**Build-Time-Only Server Route Mounting in `nuxt.config.ts`:**
- Files: `nuxt.config.ts` (lines 106-119)
- Why fragile: `/api/emails/send` and `/api/assistant` are conditionally pushed into `config.handlers` inside the `nitro:config` build hook based on `process.env.NUXT_PRIVATE_RESEND_API_KEY` and `process.env.NUXT_PRIVATE_AI_API_KEY`, and `runtimeConfig.public.resend` / `runtimeConfig.public.assistantEnabled` are baked as build-time booleans. Adding runtime secrets after build (e.g. via Vercel env changes without rebuild) leaves the endpoints completely unmounted.
- Safe modification: Register both handlers unconditionally (or under `server/api/`) and rely on runtime `useRuntimeConfig(event)` checks returning `503` when unconfigured (while keeping static `github_pages` builds cleanly excluding server routes via preset).
- Test coverage: Untested under build-without-key + runtime-with-key scenarios.

**Overly Broad Phone-Number Regex in Corpus Screening:**
- Files: `importer/corpus.ts` (line 26), `importer/llms.ts` (line 36)
- Why fragile: `result.replace(/\b\+?[\d\s\-().]{10,}\b/g, '')` matches any 10+ character sequence of digits, spaces, dots, hyphens, or parentheses—which already corrupted dates/numbers in `server/assistant/corpus.generated.ts` (e.g. stripping `360 07.01.20` from `DIGITAL COMMERCE 360 07.01.20`).
- Safe modification: Tighten the regex to require phone-like structure (e.g. leading `+` / `00` / German prefix or minimum digit count excluding ISO/dotted dates) and add regression unit tests in `tests/assistant/pii.spec.ts`.
- Test coverage: `tests/assistant/pii.spec.ts` checks that phone numbers are removed, but does not test that legitimate dates/metrics/versions survive intact.

**Hardcoded Route Allowlist in Promptfoo Config:**
- Files: `evals/promptfooconfig.yaml` (line 29)
- Why fragile: Duplicates `KNOWN_ROUTE_PATHS` as an inline JSON literal inside YAML instead of importing `server/assistant/corpus.generated.ts`, so adding or renaming any project causes eval assertions to drift out of sync.
- Safe modification: Update `evals/promptfooconfig.yaml` whenever `pnpm import:notion` changes routes, or load `KNOWN_ROUTE_PATHS` from a shared JS assertion file.
- Test coverage: Not verified by `vitest`.

## Scaling Limits

**Serverless In-Memory Rate Limiter:**
- Current capacity: Single-process `memoryStore = new Map()` in `server/assistant/guardrails.ts:15` (15 req / 10 min, 5 req / 1 min burst).
- Limit: On Vercel Serverless Functions, memory is not shared across concurrent instances or preserved across cold starts, allowing attackers to multiply effective throughput across instances; meanwhile, under sustained traffic from distinct IPs on a warm instance, expired entries are never deleted from `memoryStore` (unbounded memory growth).
- Scaling path: Migrate rate-limit state to shared storage via Nitro `useStorage('cache')` backed by Upstash Redis / Vercel KV (or enforce limits at the edge with Vercel Firewall WAF rate limiting) and prune expired keys.

**Single-Prompt Full-Corpus Context Budget:**
- Current capacity: 33.11 KB (`CORPUS_SIZE_KB` in `server/assistant/corpus.generated.ts`), with a 40 KB green budget warning and 100 KB hard failure in `importer/corpus.ts:127-136`.
- Limit: Because EN and DE corpora are concatenated into one prompt, adding just ~3-4 medium-length project writeups (or translating more German overrides) will cross the 40 KB green budget threshold, increasing per-request latency and LLM token costs.
- Scaling path: Split `PORTFOLIO_CORPUS_MD` by locale immediately (~50% reduction); beyond ~60 KB per locale, introduce lightweight keyword/BM25 or vector retrieval over chunked records instead of full-corpus prompt stuffing.

## Dependencies at Risk

**Rapidly Moving AI SDK & Nuxt 4 Major Versions Excluded from Release-Age Protection:**
- Risk: `package.json` depends on `ai@^7.1.14`, `@ai-sdk/google@^4.0.145`, `@ai-sdk/vue@^4.0.204`, `nuxt@4.7.0`, `zod@^4.6.7`, and `h3@^2.1.1`, and `pnpm-workspace.yaml` explicitly exempts `@nuxt/*`, `@nuxtjs/*`, `nuxt`, `nuxt-*`, `@vercel/*`, `@ai-sdk/*`, and `ai` from `minimumReleaseAge: 2880`. Breaking changes across `ai` v7 and `h3` v2 have already broken `server/assistant/chat.ts`, `server/assistant/generate.ts`, and `server/assistant/guardrails.ts`.
- Impact: Minor/patch updates via caret ranges (`^`) can break server handlers or streaming protocols, especially while `pnpm typecheck` does not catch errors.
- Migration plan: Pin exact versions for `ai`, `@ai-sdk/*`, and `h3`, restore real `nuxt typecheck` in CI, and add integration tests covering `/api/assistant`.

**Native `better-sqlite3` Dependency via `@nuxt/content` v3:**
- Risk: `@nuxt/content` v3 relies on native `better-sqlite3` bindings (explicitly allowlisted in `pnpm-workspace.yaml` and rebuilt in both CI workflows via `pnpm rebuild better-sqlite3`).
- Impact: Node major version mismatches (Node 22 in `deploy.yml` vs Node 24 in `.nvmrc`/`pages.yml`) can trigger native ABI rebuild failures or prebuild downloads failing in CI.
- Migration plan: Keep Node version pinned identically across `.nvmrc`, `mise.toml`, `deploy.yml`, and `pages.yml`.

**Low-Activity / Unneeded Third-Party Nuxt Modules:**
- Risk: `nuxt-aos@1.2.6`, `nuxt-calendly@0.1.21`, `auto-skeleton-vue@^1.0.1`, and `@nuxtjs/mcp-toolkit@0.24.6` add Nuxt 4 compatibility overhead (`nuxt-aos` already requires custom `app/aos.d.ts` and fragile `aos-refresh.client.ts` workarounds; `auto-skeleton-vue` and `@nuxtjs/mcp-toolkit` are unused).
- Impact: Upgrade friction on future Nuxt 4.x/5.x releases and unnecessary client/server module bootstrap cost.
- Migration plan: Remove `auto-skeleton-vue`, `@nuxtjs/mcp-toolkit`, and `sass-embedded` immediately; consider replacing `nuxt-aos` with a lightweight `IntersectionObserver` + CSS transition composable to eliminate View Transition conflicts.

## Missing Critical Features

**Production `Content-Type: text/markdown` Configuration for `/llms.txt` & `/llms-full.txt`:**
- Problem: `tests/e2e/phase7.spec.ts:8` asserts that `/llms.txt` and `/llms-full.txt` return `Content-Type: text/markdown`, which only passes locally because `scripts/serve-static.mjs:67-69` manually overrides `.txt` MIME types. There is no `vercel.json` header rule or Nitro `routeRules` in `nuxt.config.ts` to emit `text/markdown; charset=utf-8` in production.
- Blocks: Spec-compliant `llmstxt.org` Content-Type delivery on Vercel production deployments.

**Server-Side Contact Form Security & Abuse Protection:**
- Problem: `server/emails/send.ts` lacks server-side schema validation, HTML escaping, rate limiting, and bot protection.
- Blocks: Safely enabling `NUXT_PRIVATE_RESEND_API_KEY` in production without exposing the inbox and Resend quota to spam or HTML injection.

**Completed Legal Disclosures for Public Launch:**
- Problem: Both `/impressum` and `/datenschutz` (EN and DE) contain 10 `[OWNER TODO: ...]` placeholders and omit third-party processors actually active in code (Vercel Analytics, Speed Insights, Calendly, Google Gemini).
- Blocks: Legally compliant public launch under German DDG (§ 5), MStV (§ 18), TDDDG (§ 25), and EU DSGVO (Art. 13).

## Test Coverage Gaps

**Zero Tests for Live `/api/assistant`, `generateGroundedAnswer()`, and `/api/emails/send`:**
- What's not tested: End-to-end or handler-level execution of `server/assistant/chat.ts`, `server/assistant/generate.ts`, `server/assistant/provider.ts`, and `server/emails/send.ts`. `tests/e2e/phase7.spec.ts` only tests the unconfigured fallback drawer against static `.output/public`.
- Files: `server/assistant/chat.ts`, `server/assistant/generate.ts`, `server/assistant/provider.ts`, `server/emails/send.ts`, `tests/e2e/phase7.spec.ts`
- Risk: All four live bugs in `/api/assistant` and `/api/emails/send` went completely undetected despite 150 passing Vitest tests and full Playwright E2E runs.
- Priority: High

**Vacuous Assertion & Missing Chunk-Split Case in Assistant Unit Tests:**
- What's not tested:
  1. `tests/assistant/guardrails.spec.ts:111-114` nests `.toThrow()` inside the `expect(() => ...)` callback (`expect(() => trimAndValidateMessages(...).toThrow())`), so it asserts nothing and always passes.
  2. `tests/assistant/guardrails.spec.ts` does not test valid multi-line messages (`\n`) or rejection of client-supplied `system` roles.
  3. `tests/assistant/citations.test.ts:29-35` only splits an *allowed* link across deltas, never a *disallowed* link—missing the streaming leak/corruption bug in `createCitationFilter()`.
- Files: `tests/assistant/guardrails.spec.ts`, `tests/assistant/citations.test.ts`
- Risk: Security guardrails and citation stream filtering appear tested while failing on real inputs.
- Priority: High

**No Unit Tests for Vue Composables or Components:**
- What's not tested: `app/composables/usePortfolioAssistant.ts`, `app/composables/usePortfolioTheme.ts`, `app/composables/useAssetPath.ts`, `app/components/AssistantDrawer.vue`, `app/components/AssistantMessage.vue`, `app/components/content/Contact.vue`, and `app/components/FolioMeta.vue` have zero Vitest unit tests (`vitest.config.ts` runs in `environment: 'node'` only, targeting `tests/importer/` and `tests/assistant/`).
- Files: `vitest.config.ts`, `app/composables/`, `app/components/`
- Risk: Client logic regressions (like `Contact.vue` dropping `phone`, or `usePortfolioAssistant` payload shape mismatches) are only caught if explicitly covered by Playwright E2E against a live server.
- Priority: Medium

**Uncommitted Scratch Test Polluting Playwright Suite & Failing ESLint:**
- What's not tested / broken: `tests/e2e/tmp-double.spec.ts` is an ad-hoc debugging script with `expect(true).toBe(true)`, 4-second `waitForTimeout` loops, hardcoded `/Users/cloudcrusader/.hermes/...` screenshot paths, and 4 ESLint stylistic errors.
- Files: `tests/e2e/tmp-double.spec.ts`
- Risk: Breaks `pnpm lint` and slows/fails `pnpm test:e2e` on any other machine.
- Priority: High

**Promptfoo Eval Suite Excluded from CI & Currently Broken:**
- What's not tested: `evals/promptfooconfig.yaml` and `evals/reference-dataset.yaml` are never executed in CI and cannot currently run due to the `server/assistant/generate.ts` `Output.object` bug.
- Files: `evals/promptfooconfig.yaml`, `evals/generate-grounded-answer.ts`, `evals/reference-dataset.yaml`
- Risk: Grounding regressions, prompt-injection failures, or corpus drift go unmeasured when prompt or corpus changes land.
- Priority: Medium

---

*Concerns audit: 2026-12-21*
