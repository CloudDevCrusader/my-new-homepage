# Phase 08 — UI Review

**Audited:** 2026-12-22
**Baseline:** Abstract 6-pillar standards (no `UI-SPEC.md` exists for Phase 08), cross-checked against Phase 08 PLAN/SUMMARY contracts and the current working-tree frontend state (including the newly wired profile picture on Home and About)
**Screenshots:** not captured (`http://localhost:3000` answered with a sandbox HTTP block and all 3 Playwright captures — `desktop`, `mobile`, `tablet` — failed; code-only audit)
**Interaction captures:** off (workflow.ui_interaction_capture is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 2/4 | Bilingual parity broken across Contact form, About headings, Error page, and new ProfilePicture `alt` attributes; misleading `"Copy email ⌘ O"` tooltip on the `/contact` CTA; developer-facing `"You must set your resend API key"` exposed to users. |
| 2. Visuals | 2/4 | Code-only audit: raw 741 KB (1728×2304) JPEG served directly to a 96×96 avatar and duplicated on About with unguarded `transition-all`; fixed `ThemePicker`/`LanguageToggle` collide with the 7-item centered `Navbar` on 768–960px viewports; misaligned floating action stack (`right-3` vs `right-6`); dead `bg-grid-*` utility classes and 8 orphaned components. |
| 3. Color | 3/4 | Solid 5-theme semantic token architecture and restrained `primary` accent usage (11 occurrences), but `--ui-text-dimmed` fails WCAG AA 4.5:1 on Dracula (3.74:1) and Daylight (4.34:1), hardcoded white `rgba()` spotlights disappear on the Daylight theme, and legacy `--bg-card`/`--font-muted`/`--font-placeholder` tokens are dead outside e2e tests. |
| 4. Typography | 2/4 | 10 distinct font-size classes (8 Tailwind steps + 2 arbitrary sizes) and 4 font weights exceed the 4-size / 2-weight ceiling; low-legibility `font-extralight` on dark subtitles; hero `h1` breaks the `Newsreader italic` display convention used on every other page. |
| 5. Spacing | 2/4 | 15 arbitrary bracket values (including off-grid `sm:mt-[50px]` and `h-[48px]`/`sm:h-[44px]`), double desktop top-offset stacking (`50px + 80px = 130px`), duplicated `.portfolio-shell` markup with non-standard `p-7`, and inconsistent half-step card gaps. |
| 6. Experience Design | 2/4 | Strong keyboard/focus-ring/live-region foundation, but `[data-route-mask]` sits outside `<NuxtLayout>` again (regressing the `4ef96a5` 404 error-boundary fix), Phase 08's no-dependency SSR-safe `v-reveal` was replaced with `nuxt-aos` + unused `auto-skeleton-vue`, `ProfilePicture` uses unguarded `transition-all`, and Contact leaves inputs editable while submit is disabled. |

**Overall: 13/24**

---

## Top 3 Priority Fixes

1. **Restore route-mask layout nesting, reduced-motion guards on ProfilePicture, and module hygiene** — `[data-route-mask]` and its `role="status"` sibling sit outside `<NuxtLayout>` in `app/app.vue:30-49`, risking the 404 uncaught-error leak previously fixed in `4ef96a5`; `app/components/about/ProfilePicture.vue:28,37` and `app/components/home/ProfilePicture.vue:27` animate via unguarded `transition-all`; and `auto-skeleton-vue/nuxt` in `nuxt.config.ts:23` is loaded with zero usages. — **Fix:** Move `[data-route-mask]` and its `role="status"` live region inside `<NuxtLayout>` after `<NuxtPage />`; replace `transition-all` in `about/ProfilePicture.vue` with `transition-[filter] duration-300 motion-reduce:transition-none` (and remove `transition-all` in `home/ProfilePicture.vue:27`); remove `'auto-skeleton-vue/nuxt'` from `nuxt.config.ts` and `package.json`.
2. **Optimize the 741 KB profile portrait and fix bilingual/misleading copy** — `public/assets/profile_picture_mw.jpeg` (741 KB, 1728×2304) is fetched raw with `fetchpriority="high"` for a 96×96 hero avatar and rendered twice on About, degrading LCP and mobile bandwidth; meanwhile German visitors encounter an English Contact form, English `Education`/`Certifications` headings, an English 404 page, and English `"Profile Picture"` `alt` text, while Home visitors hovering `"Let's work together"` see a misleading `"Copy email ⌘ O"` tooltip. — **Fix:** Generate sized WebP/AVIF portrait variants (e.g., 192×192 for Home, 512×512 for About, or route through `@nuxt/image` static prerendering); wire existing `contact.*` keys and localized Zod messages into `app/components/content/Contact.vue`; localize `Certifications.vue`, `error.vue`, `ProfilePicture` `alt` attributes, and empty states; remove the `"Copy email ⌘ O"` tooltip from `app/components/home/CTA.vue:12-25` and replace `contact.disabled`'s `"You must set your resend API key"` with a user-facing notice + disabled fieldset when Resend is off.
3. **Fix tablet fixed-header overlap, `--ui-text-dimmed` contrast failures, and Daylight spotlight visibility** — At 768–960px (`md`), `SettingsThemePicker` (`fixed left-2 top-2 z-[60]`) and `SettingsLanguageToggle` (`fixed right-1 top-1 z-[60]`) collide with the centered 7-item `LayoutNavbar` (`z-50`, text labels enabled at `md:inline`, especially in German); `--ui-text-dimmed` fails WCAG AA 4.5:1 on Dracula (`3.74:1`) and Daylight (`4.34:1`); and hardcoded white spotlight gradients vanish on the Daylight theme. — **Fix:** Delay navbar text labels to `lg:inline` (or compose ThemePicker, Navbar, and LanguageToggle in a single responsive flex header bar), align `ScrollToTop` (`right-6`) with `AssistantDrawer`, raise `--ui-text-dimmed` to `#8fa0b8` (dark) / `#475569` (light) in `app/assets/style/main.css`, and drive `SpotlightButton`/`SpotlightCard` highlight stops from a theme token (e.g., `--theme-spotlight-highlight`) instead of hardcoded `rgba(255,255,255,...)`.

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)

- **WARNING — Contact form is entirely unlocalized on `/de/contact`:** `app/components/content/Contact.vue:75-135` hardcodes English labels (`"Full name"`, `"Email"`, `"Phone"`, `"Subject"`, `"Message"`), US-centric placeholders (`"John Doe"`, `"john.doe@gmail.com"`, `"123-456-7890"`, `"Let's work together!"`), and Zod validation messages (`'Invalid email'`, `'Message is too short'`, `'Subject is too short'`, `'Name is too short'` at lines `20-24`), even though `i18n/locales/de/contact.json` already defines `contact.fullname`, `contact.email`, `contact.phone`, `contact.subject`, and `contact.message`.
- **WARNING — Hardcoded English headings, empty states, `alt` attributes, and error page across bilingual routes:**
  - `app/components/about/Certifications.vue:24,42` — hardcoded `Education` and `Certifications` `<h2>` headings on `/de/about`.
  - `app/error.vue:29,44,52` — entire error/404 page is hardcoded English (`"Sorry, we couldn’t find the page you’re looking for."`, `"Go back home"`, `"Go back"`).
  - `app/components/home/ProfilePicture.vue:37` & `app/components/about/ProfilePicture.vue:38` — working-tree portrait `alt` text is hardcoded English `` `${profile.name} Profile Picture` `` on both `/en` and `/de`.
  - `app/components/experience/Timeline.vue:51` & `app/components/project/ImportedList.vue:88` — generic, unlocalized empty states (`"No experience entries available yet."`, `"No entries available yet."`) with no recovery link or German copy.
  - `app/components/project/Detail.vue:26,29` (`Open on ${host}` / `'Open external link'`), `app/components/experience/TimelineItem.vue:28` & `app/pages/cv.vue:157` (`'Part-time'` / raw capitalized kind), `app/components/AssistantDrawer.vue:66,77,223,230` (`aria-label="AI assistant"`, `aria-label="Open AI assistant"`, fallback `"CV"` / `"Contact"`), `app/components/Logo.vue:14` (`aria-label="Go back to home page"`), `app/components/layout/Navbar.vue:34` (`aria-label="Primary"`), and `app/components/mdc/ProsePre.vue:36,50` (`'Code copied' : 'Copy code'`).
- **WARNING — Misleading CTA tooltip copy:** `app/components/home/CTA.vue:12-25` wraps the primary `"Let's work together"` button (`:to="localePath('/contact')"`) in `<UTooltip :text="$t('global.email')" :kbds="['⌘', 'O']">`, claiming the button copies an email address when clicking navigates to `/contact`. The same mismatch occurs on `app/components/content/Contact.vue:165-174`, where a `mailto:` link is labeled `"Copy email ⌘ O"`.
- **WARNING — Developer-facing copy and typos exposed to end users:**
  - `i18n/locales/en/contact.json:11` (`"You must set your resend API key"`) and `i18n/locales/de/contact.json:11` (`"Der Resend-API-Schlüssel muss gesetzt sein"`) expose internal deployment config instructions in a user-facing tooltip.
  - Typos/grammar issues: `i18n/locales/en/contact.json:13` (`"Oups, an error occurred..."`), `i18n/locales/en/global.json:8-9` (`"Switch to english"`, `"Search for an command"`), `app/components/AssistantDrawer.vue:18` (`"keine live-Nachrichten"` — lowercase German noun).

### Pillar 2: Visuals (2/4)

*Note: Scored via code and asset inspection because screenshots could not be captured.*

- **WARNING — Unoptimized 741 KB portrait asset in working-tree changes:** `public/assets/profile_picture_mw.jpeg` is **741 KB** at **1728×2304px** (3:4 portrait) and is wired directly via raw `<img>` tags in `app/components/home/ProfilePicture.vue:29-38` (`width="96" height="96"`, `fetchpriority="high"`) and twice in `app/components/about/ProfilePicture.vue:23-39` (`width="256" height="256"`, once as a blurred glow backdrop and once as the foreground portrait). Shipping an 18× oversized raw JPEG for a 96px circular avatar hurts LCP and mobile transfer size.
- **WARNING — Fixed top-chrome collision on tablet viewports (768–960px):** `app/layouts/default.vue:13-15` mounts `SettingsThemePicker` (`fixed left-2 top-2 z-[60]`, text label shown at `sm:inline`), `SettingsLanguageToggle` (`fixed right-1 top-1 z-[60]`), and `LayoutNavbar` (`fixed sm:top-0 left-1/2 -translate-x-1/2 z-50`). `app/utils/useNavigation.ts:10-54` defines **7 nav items** whose text labels activate at `md:inline` (`768px`, `app/components/layout/Navbar.vue:56`). On 768–960px viewports—especially `/de` (`Startseite`, `Erfahrung`, `Projekte`, `Artikel`, `Über mich`, `Lebenslauf`, `Kontakt` + `Sonnenuntergang`)—the `z-[60]` left/right pills overlap the `z-50` centered navbar.
- **WARNING — Misaligned floating controls and duplicate fixed positioning:** `app/components/layout/ScrollToTop.vue:31` is anchored at `right-3` (`12px`), while `app/components/AssistantDrawer.vue:60` is anchored at `right-6` (`24px`), misaligning the right-edge floating column. In addition, `AssistantDrawer.vue:279-284` sets `.assistant-drawer { position: fixed; bottom: 6rem; right: 1.5rem; z-index: 70; }` while its immediate child div (`line 60`) sets `fixed bottom-20 right-6 z-[70] sm:bottom-6` (redundant fixed container). `app/layouts/default.vue:14` and `app/components/settings/LanguageToggle.vue:101` similarly duplicate `fixed right-1 z-[60] top-1`.
- **WARNING — Dead visual classes and orphaned components:**
  - `app/components/content/Home.vue:4` applies `bg-grid-white/10 bg-grid-16`, which have no CSS definition in Tailwind v4 or `main.css` (dead background layer).
  - Eight components in `app/components/` have zero references across `app/` and `content/`: `about/Intro.vue`, `content/Experiences.vue`, `GridBlock.vue`, `GridPattern.vue`, `NavGroup.vue`, `NavItem.vue`, `NavList.vue`, and `settings/Tools.vue`.
- **Strength:** Clear focal hierarchy on Home (portrait → display name → intro → availability status → social icons → dual CTAs → divider-separated sections); icon-only interactive controls all carry `aria-label`s and decorative icons set `aria-hidden="true"`.

### Pillar 3: Color (3/4)

**Accent & palette usage counts (`app/**/*.vue`):**
- `text-primary` (7), `text-primary/80` (1), `bg-primary` (1), `bg-primary/30` (1), `border-primary/60` (1), `border-primary/50` (1), `decoration-primary` (1), `decoration-primary/40` (1) — **11 total lines** across all components (restrained neutral-dominant distribution).
- Hardcoded `rgba`/`rgb` in `.vue` files: 15 aurora variables in `app/components/layout/AnimatedBackground.vue:31-62`, plus 5 hardcoded white `rgba(255,255,255,...)` spotlight stops across `SpotlightButton.vue:36`, `SpotlightCard.vue:11,69`, `BaseSpotlightCard.vue:11`, and `about/ProfilePicture.vue:18`.

**Findings:**
- **WARNING — `--ui-text-dimmed` fails WCAG AA 4.5:1 on both dark and light themes:** In `app/assets/style/main.css:77,162`, `--ui-text-dimmed` resolves to `slate-500` (`#64748b`), measuring **3.74:1** against Dracula `--ui-bg-elevated` (`#141726`) and **4.34:1** against Daylight `--ui-bg-muted` (`#f1f5f9`). Any Nuxt UI placeholder or `text-dimmed` label rendered on those surfaces fails WCAG AA normal-text contrast. (By contrast, `--ui-text-muted` clears 4.5:1 across themes: 6.94:1 on Dracula `#141726`, 5.54:1 on Nord `#242b38`, 7.58:1 on Daylight `#ffffff`.)
- **WARNING — Hardcoded white spotlight highlights vanish in Daylight theme:** Phase 08 originally assumed dark-only, but the added `daylight` light theme exposes hardcoded white highlights in `app/components/about/ProfilePicture.vue:18` (`from="rgba(255,255,255,0.1)"`), `app/components/SpotlightButton.vue:36,46` (`rgba(255,255,255,0.5)` and `bg-white/10`), and `app/components/SpotlightCard.vue:11,69` (`rgba(255,255,255,0.8)` / `0.2`), which become invisible against `#ffffff` / `#f8fafc` light surfaces.
- **WARNING — Dead legacy color tokens & duplicated theme source of truth:** `--bg-card`, `--font-muted`, and `--font-placeholder` (`app/assets/style/main.css:84-86` et al.) have zero component consumers and exist only for `tests/e2e/motion.spec.ts:346-358`, diverging from actual rendered tokens on Nord (`--font-muted: #a5b4c8` = 6.74:1 vs actual `--ui-text-muted` `slate-400` `#94a3b8` = 5.54:1). Meanwhile `app/components/layout/AnimatedBackground.vue:28-64` duplicates theme selectors in an unscoped `<style>` block instead of co-locating aurora tokens in `main.css`, and `.linebreak` (`main.css:198`) retains unused hardcoded `rgba(215, 196, 255, 0)` / `rgba(200, 200, 200, 0.24)` values.

### Pillar 4: Typography (2/4)

**Font distribution (`app/**/*.vue`):**
- **Distinct font sizes (10 — exceeds 4-size ceiling):** `text-sm` (40), `text-lg` (20), `text-xs` (15), `text-2xl` (11), `text-4xl` (10), `text-3xl` (5), `text-base` (4), `text-xl` (1), plus 2 arbitrary sizes: `text-[0.7rem]` (`app/pages/cv.vue:355`) and `text-[0.85em]` (`app/components/mdc/ProseCode.vue:2`).
- **Distinct font weights (4 — exceeds 2-weight ceiling):** `font-semibold` (19), `font-medium` (8), `font-extralight` (2), `font-normal` (1).
- **Font families (3):** `font-newsreader` (31), `font-mono` (10), `font-geist` (1 on `<Html>`). Zero remaining `font-mona` occurrences.

**Findings:**
- **WARNING — Fragmented size scale with arbitrary overrides:** Ten distinct sizes appear across views, including single-use `text-xl` (`app/components/project/ImportedList.vue:55`) and arbitrary `text-[0.7rem]` (`app/pages/cv.vue:355`) where `text-xs` is standard. Consolidate card headings (`text-xl` / `text-2xl` / `text-lg` across `ImportedList.vue:55`, `TimelineItem.vue:65`, `cv.vue:291`) and remove arbitrary font sizes.
- **WARNING — Ultra-thin subtitle weight on dark surfaces:** `app/components/content/About.vue:18` and `app/components/content/Contact.vue:61` apply `font-extralight` (`200`) to `text-lg italic text-muted` subtitles, reducing legibility against dark/aurora backgrounds compared to `font-normal` or `font-medium`.
- **WARNING — Inconsistent `h1` and `h2` visual hierarchy across routes:** `app/components/home/Intro.vue:41` renders the Home `<h1>` in non-italic `font-geist font-medium` with a gradient clip, whereas every other route (`About.vue:12`, `Contact.vue:55`, `experience.vue:16`, `works/index.vue:16`, `writing/index.vue:16`, `project/Detail.vue:50`, `cv.vue:225`, `impressum.vue:20`, `datenschutz.vue:27`) uses `font-newsreader italic text-white-shadow text-4xl`. Similarly, `app/components/about/Certifications.vue:23,41` uses `text-3xl` for `<h2>` while `home/Skills.vue:17`, `home/ExperienceTeaser.vue:12`, `home/Projects.vue:29`, and `cv.vue:263` use `text-2xl`.
- **WARNING — Arbitrary color utility on About section:** `app/components/content/About.vue:11` writes `text-[var(--ui-text-toned)]` instead of the semantic `text-toned` token used everywhere else.

### Pillar 5: Spacing (2/4)

**Spacing analysis (`app/**/*.vue`):**
- Most frequent classes: `gap-2` (35), `gap-3` (19), `gap-4` (15), `gap-1` (10), `gap-6` (8), `px-4` (5), `gap-8` (5), `gap-1.5` (5), `py-2` (4), `py-1` (4), `mt-4` (4), `p-7` (3), `p-5` (3), `p-2` (3).
- **15 arbitrary bracket values** for spacing/sizing/blur across `app/`:
  - `app/layouts/default.vue:19` — `sm:mt-[50px]` (off the 4px / `0.25rem` scale)
  - `app/components/layout/Navbar.vue:24,35` — `max-w-[100vw]`, `h-[48px]`, `sm:h-[44px]` (standard equivalents: `max-w-full`, `h-12`, `sm:h-11`)
  - `app/components/content/Contact.vue:72` — `max-w-[40rem]` (standard: `max-w-2xl`)
  - `app/components/experience/Timeline.vue:38` — `-left-[1.875rem]`
  - `app/components/about/ProfilePicture.vue:28` — `group-hover:blur-[32px]` (standard: `blur-2xl`)
  - `app/components/about/Intro.vue:23` — `bottom-[-6rem]` (dead component)
  - `app/components/AssistantDrawer.vue:112,120,126,140` — `max-h-[55vh]`, `max-w-[90%]`, `backdrop-blur-[2px]`
  - `app/components/content/Home.vue:9` — `lg:size-[32rem]`, `blur-[120px]`, `lg:blur-[200px]`
  - `app/app.vue:33` — `backdrop-blur-[1px]`, `z-[65]`

**Findings:**
- **WARNING — Double desktop top-margin stacking (`130px`):** `app/layouts/default.vue:19` applies `sm:mt-[50px]` to `<main>`, AND `.portfolio-shell` (`app/assets/style/main.css:219`) plus `About.vue:11`, `Contact.vue:54`, and `cv.vue:182` apply `sm:mt-20` (`80px`), stacking `50px + 80px = 130px` of top offset below a 44px navbar.
- **WARNING — Duplicated shell geometry & non-standard `p-7` padding:** `About.vue:11`, `Contact.vue:54`, and `cv.vue:182` copy-paste `mx-auto mt-4 flex max-w-4xl flex-col p-7 sm:mt-20` instead of reusing `.portfolio-shell` (which itself uses non-standard 7-step `1.75rem` padding instead of `p-6` or `p-8`), while `Home.vue:19` constrains content to `max-w-3xl` (`48rem`), narrower than the `56rem` width of every secondary page.
- **WARNING — Uneven half-step spacing scale:** Components mix integer steps (`gap-1`, `gap-2`, `gap-3`, `gap-4`, `gap-6`, `gap-8`, `p-4`, `p-5`, `p-7`) with ad-hoc half-steps (`gap-0.5`, `gap-1.5`, `gap-2.5`, `gap-3.5`, `p-3.5` in `cv.vue:287,334` and `Navbar.vue:35`), drifting from the 0.25rem scale comment in `app/assets/style/main.css:571-574`.

### Pillar 6: Experience Design (2/4)

**State coverage & interaction analysis (code-derived; interaction capture off):**
- **Implemented well:** Global `:where(...):focus-visible` 2px ring + `forced-colors: active` 3px `Highlight` + `scroll-padding-block: 6rem` + `.focus-inset-ring` (`main.css:529-567`); `ScrollToTop` removes itself from tab order (`tabindex="-1"`, `aria-hidden="true"`) when hidden and respects `usePreferredReducedMotion() === 'reduce'` at click time; `LanguageToggle` pauses its 3s auto-hide timer on `focusin`/`mouseenter`, closes on `Escape` with focus return and outside click, and exposes `aria-controls`; `AssistantDrawer` separates waiting overlay (`status === 'submitted'`), inline streaming indicator (`status === 'streaming'`), polite `sr-only` `role="status"` live region, Stop/Retry controls, and an unconfigured fallback view; `Navbar` sets `aria-current="page"`.
- **BLOCKER — `[data-route-mask]` & live region moved back outside `<NuxtLayout>`:** `08-03-SUMMARY.md` documented that placing `[data-route-mask]` and its `role="status"` sibling outside `<NuxtLayout>` allowed 404 pages to escape Nuxt's error boundary and emit uncaught `pageerror`s (fixed in `4ef96a5`). In the current tree (`app/app.vue:27-49`), both elements have been moved back outside `<NuxtLayout>`, re-exposing the regression risk.
- **BLOCKER — Phase 08 motion contract drift (`nuxt-aos` + unused `auto-skeleton-vue`):** Phase 08 prohibited new animation dependencies and specified an SSR-safe `v-reveal` directive applied strictly on section roots (300–400ms, never per timeline item). The current tree deleted `app/directives/reveal.ts`, `app/plugins/reveal.ts`, and `app/assets/style/motion.css`, installed `nuxt-aos` (`duration: 600` in `nuxt.config.ts:136`) with per-`<li>` `data-aos="fade-up"` on `app/components/experience/Timeline.vue:33`, and registered `'auto-skeleton-vue/nuxt'` (`nuxt.config.ts:23`) with zero usages anywhere in `app/`.
- **WARNING — Unguarded `transition-all` reintroduced on ProfilePicture:** `app/components/about/ProfilePicture.vue:28,37` (`transition-all duration-300` animating `blur-[32px]` and `grayscale`) and `app/components/home/ProfilePicture.vue:27` (`transition-all duration-200`) lack `motion-reduce:transition-none` and violate Phase 08's targeted-transition rule.
- **WARNING — Poor disabled-form UX and invalid HTML semantics on Contact page:** In `app/components/content/Contact.vue:75-155`, when `!isResendEnabled`, all five inputs remain fully editable while only the submit button is disabled—with a tooltip reading `"You must set your resend API key"`. Users can draft a full message before learning submission is unavailable. Line `160` also renders a standalone `<dd>` without a parent `<dl>`.
- **WARNING — Shortcut hijacking inside inputs:** `app/pages/[...slug].vue:24-31` registers `defineShortcuts({ meta_o: { usingInput: true, ... } })`, intercepting `⌘O` even while a user is typing in a form field, with no visible copy-email button on the page.
- **WARNING — No client-side error/loading states on `useAsyncData` views:** `works/index.vue`, `writing/index.vue`, `experience.vue`, `cv.vue`, `about/Certifications.vue`, and `home/Projects.vue` do not destructure `pending` or `error` from `useAsyncData`, leaving users with silent empty fallbacks if a client navigation payload fetch fails. Also `app/layouts/default.vue:16-18` wraps `<AssistantDrawer />` in `<ClientOnly>` with no fallback.

---

## Files Audited

- `nuxt.config.ts`
- `package.json`
- `app/app.config.ts`
- `app/app.vue`
- `app/error.vue`
- `app/layouts/default.vue`
- `app/assets/style/main.css`
- `app/utils/themes.ts`
- `app/utils/useNavigation.ts`
- `app/composables/usePortfolioAssistant.ts`
- `app/plugins/route-loading.client.ts`
- `app/plugins/aos-refresh.client.ts`
- `app/components/AssistantDrawer.vue`
- `app/components/Divider.vue`
- `app/components/LoadingSpinner.vue`
- `app/components/Logo.vue`
- `app/components/SpotlightButton.vue`
- `app/components/SpotlightCard.vue`
- `app/components/about/Certifications.vue`
- `app/components/about/Intro.vue`
- `app/components/about/ProfilePicture.vue`
- `app/components/about/Signature.vue`
- `app/components/content/About.vue`
- `app/components/content/Contact.vue`
- `app/components/content/Experiences.vue`
- `app/components/content/Home.vue`
- `app/components/experience/Timeline.vue`
- `app/components/experience/TimelineItem.vue`
- `app/components/home/CTA.vue`
- `app/components/home/ExperienceTeaser.vue`
- `app/components/home/Intro.vue`
- `app/components/home/ProfilePicture.vue`
- `app/components/home/Projects.vue`
- `app/components/home/Skills.vue`
- `app/components/home/Social.vue`
- `app/components/layout/AnimatedBackground.vue`
- `app/components/layout/Footer.vue`
- `app/components/layout/Navbar.vue`
- `app/components/layout/ScrollToTop.vue`
- `app/components/mdc/ProsePre.vue`
- `app/components/project/Detail.vue`
- `app/components/project/ImportedList.vue`
- `app/components/settings/Availability.vue`
- `app/components/settings/LanguageToggle.vue`
- `app/components/settings/ThemePicker.vue`
- `app/pages/[...slug].vue`
- `app/pages/cv.vue`
- `app/pages/datenschutz.vue`
- `app/pages/experience.vue`
- `app/pages/impressum.vue`
- `app/pages/works/index.vue`
- `app/pages/writing/index.vue`
- `i18n/locales/en/global.json`
- `i18n/locales/de/global.json`
- `i18n/locales/en/contact.json`
- `i18n/locales/de/contact.json`
- `public/assets/profile_picture_mw.jpeg`
- `tests/e2e/motion.spec.ts`
