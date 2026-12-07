# Phase 4 — UI Review

**Audited:** 2026-12-07
**Baseline:** No UI-SPEC.md. Audited against the abstract 6-pillar standards plus the locked decisions in `04-CONTEXT.md` (D-01…D-08) and the generated HTML in `markuswagner.cloud/.output/public/`.
**Screenshots:** not captured (no dev server on 3000/5173/8080; code-only audit as directed)
**Interaction captures:** off (`workflow.ui_interaction_capture` is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 2/4 | Raw URLs used as link text, a leftover Canvas checklist on a live page, duplicate "See more Works", inconsistent `<title>` branding |
| 2. Visuals | 1/4 | Broken empty `<img>` in the home hero; detail body renders raw prose defaults; 404 buttons are invisible |
| 3. Color | 2/4 | Coherent monochrome palette, but prose-default emerald links leak into detail bodies and the 404 uses non-existent accent classes |
| 4. Typography | 2/4 | 9 Tailwind sizes + 3 arbitrary sizes and 5 weights; three different H1 treatments; heading levels skip and invert |
| 5. Spacing | 1/4 | `/works`, `/writing` and both detail templates have **no page container** — content is flush to the viewport edge |
| 6. Experience Design | 2/4 | No empty states, no loading state on client navigation, DE toggle serves English; good contact-form and 404-throw behaviour |

**Overall: 10/24**

---

## Top 3 Priority Fixes

1. **Primary pages have no page container** — `/works`, `/writing`, `/works/<slug>` and `/writing/<slug>` render inside a bare `<div class="flex flex-col gap-6">` / `<article class="flex flex-col gap-6">` with no max-width, no horizontal padding and no vertical rhythm (`app/pages/works/index.vue:6`, `app/pages/writing/index.vue:6`, `app/components/project/Detail.vue:17`, `:85`). On desktop, text lines run ~1400px wide and detail images are ~700px each; on mobile the first character touches the screen edge. This affects every project/writing page in the phase. — **BLOCKER.** Fix: add the same shell used by `/experience` and `/about` (`mx-auto max-w-4xl flex flex-col gap-6 p-7 sm:mt-20`) to both list pages and `ProjectDetail`, and wrap the detail `ContentRenderer` in the typography class set already used in `TimelineItem.vue:70`.

2. **The home hero renders a broken image** — `app/components/home/ProfilePicture.vue:11-17` always renders `<ProseImg :src="profile.picture!">`, but `app/app.config.ts:9` sets `picture: ''`. The generated `en.html` contains `<img width="96" … alt="Markus Wagner Profile Picture" … src>` (empty `src`) inside a spotlight button on the landing page, above the fold. — **BLOCKER.** Fix: `v-if="profile.picture"` on the wrapper (or a neutral initials avatar fallback), and give `ProseImg` a real source for production.

3. **Raw URLs are the visible link copy, and a Canvas template block is still published** — external URLs render as their own anchor text: 4 in `en/about.html` (from `content/en/education/education.md:14,18,23,29`), 1 in the home skills body (Google Docs), and every project link in `app/components/project/Detail.vue:65` (`{{ link }}`). The longest is a 170-character Unsplash URL. `content/en/project/riddle-rush.md:20-24` still ships the Canvas article template ("Project Checklist: I've described the project's challenge & my approach…") with three unchecked task boxes on the live `/writing/riddle-rush` page. — **BLOCKER** for copy/layout: these strings cannot wrap (no `break-words`/`break-all` anywhere) and overflow the viewport on mobile. Fix: label links by destination ("Open the Medium article", "View on Google Maps"), remove the external image URLs from the education body, delete the checklist block, and add `[&_a]:break-words` to the content wrappers.

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)

**BLOCKER — raw URLs as link text.** `grep '>https\?://'` on the generated output returns 1 URL on the home page, 4 on `/about`, 1 on each project detail. Longest is 170 chars (`images.unsplash.com/...`). Users see the URL, not a description, and it is the only affordance on those lines.

**BLOCKER — leftover Canvas sample copy published.** `content/en/project/riddle-rush.md:20-24` contains `### Project Checklist:` with "I've described the project's challenge & my approach", "My writing speaks directly to the role that I'm applying for", "I've clearly demonstrated the value I could bring to the company". Rendered in `en/writing/riddle-rush.html` as a task list with disabled checkboxes. This is the Hugo/Canvas article template surviving the import and contradicts the phase goal of removing sample content.

**WARNING — `<title>` branding is inconsistent and the home title is duplicated.**
- `en.html`: `<title>Markus Wagner | Portfolio | Markus Wagner | Portfolio</title>`
- `en/experience.html`, `en/works.html`, `en/writing.html`: `… | markuswagner-cloud` (the npm package name, `package.json:2`)
- `en/about.html`, `en/contact.html`: `… | Markus Wagner | Portfolio`
- Detail pages: slug-derived casing, e.g. `Medium Article About Microservices with Aws Lambda | markuswagner-cloud`, `Aws Success Story Scalenc`.
`site.name` is never set in `nuxt.config.ts:18-22`, so the suffix falls back to the package name. Fix: set `site.name`/title template once, drop the duplicate app-config title, and add `useSeoMeta({ title })` to the works/writing list and detail pages (currently absent from `app/pages/works/index.vue`, `app/pages/writing/index.vue`, both `[slug].vue` files).

**WARNING — duplicate and mislabelled links on home.** `app/components/home/Projects.vue:51-62` renders "See more Works" and "See more Writing"; the preceding list already ends with "See more Works" (`:55`). The section heading is `navigation.works` ("Works") although the list mixes 3 company projects with 2 personal/writing items (`:25`).

**WARNING — generic/incorrect form copy.** `app/components/content/Contact.vue:75` "Fullname" (should be "Full name"), `:135` "Lets work together!" (missing apostrophe), validation messages "Invalid email", "Message is too short", "Name is too short" (`:20-23`). Submit/success/error strings are i18n; the labels and validation messages are hardcoded English.

**WARNING — DE locale shows English chrome.** `i18n/locales/de/navigation.json` has German values ("Start", "Erfahrung", "Projekte"…), but `app/utils/useNavigation.ts:13-41` hardcodes `'Home' | 'Experience' | 'Works' …`; `de.html` renders `aria-label="Experience navigation link"` etc. Phase 5 owns DE content, but the English-only toggle is already visible on every page.

### Pillar 2: Visuals (1/4)

**BLOCKER — broken hero image.** Detailed above (`ProfilePicture.vue:11-17`, `app.config.ts:9`, rendered `src` empty). A dashed/broken-image glyph sits inside the spotlight circle directly above the H1.

**BLOCKER — detail bodies bypass the visual system.** `app/components/project/Detail.vue:85` renders `<ContentRenderer :value="page" />` with no wrapper. The generated HTML shows raw Nuxt UI prose classes: `<h3 class="relative text-xl text-highlighted font-bold mt-8 mb-3 …">`, `list-disc ps-6 my-5`, `marker:text-(--ui-border-accented)`, checkbox task lists. Every other content surface (`Skills.vue:18`, `TimelineItem.vue:70`, `Certifications.vue:12`, `About.vue:28`) hand-tunes `text-sm … text-neutral-300 [&_h2]:text-lg …`. Detail pages therefore look like a different site and show raw markdown checklist artefacts.

**BLOCKER — 404 actions are invisible.** `app/error.vue:22,33,39` uses `text-accent`, `bg-accent`, `bg-accent-hover`. Those utilities are not generated (the built CSS contains only `bg-accented`), so both buttons have no background, no border and no padding; they render as white text on black. `:28` also uses `text-neutral-600` on black (~2.6:1 contrast).

**WARNING — home visual hierarchy collapses below the fold.** `app/components/content/Home.vue:19-32` places the full 600-word skills body (`Skills.vue:18`) immediately after the hero, then an "experience teaser" that renders three complete role articles including Core Business and My Tasks (`ExperienceTeaser.vue:10` → `Timeline.vue` with no body truncation). The generated home page is 727 visible words and duplicates `/experience` verbatim. A teaser that is a full copy of the destination page is not a teaser.

**WARNING — icon-only nav has no visible labels or tooltips.** `app/components/layout/Navbar.vue:25-42` renders six icon links with `aria-label` only. Screen-reader handling is correct; sighted discoverability depends entirely on icon recognition.

**Positive:** clear focal point on home (name + radial spotlight + gradient H1), consistent Canvas card treatment in `TimelineItem.vue` and `ImportedList.vue`, logos and screenshots all served from `/notion/`.

### Pillar 3: Color (2/4)

**Palette:** monochrome Canvas theme (`main.css:24-38`), emerald `primary` in `app.config.ts:21`. Accent is used on exactly one persistent element (`Logo.vue:16` `text-primary`) plus link hover — good restraint, no 60/30/10 violation to report in the usual sense.

**Hardcoded colors:** none in `.vue` files (`grep '#[0-9a-f]\{3,8\}'` over `app/**/*.vue` returns 0). Token hex lives in `main.css`, which is the correct place.

**WARNING — two conflicting link color systems.** Imported markdown links carry Nuxt UI prose defaults: `text-primary border-b border-transparent hover:border-primary … font-medium` (seen in `en/about.html` and `en.html`). Site-authored links use `text-white/80 underline` (`Detail.vue:63`). Wrappers patch this with `[&_a]:text-white/80`, but `Detail.vue` has no wrapper at all, so detail bodies show emerald links and emerald hover borders while the rest of the site is white/underline.

**WARNING — non-existent accent utilities.** `error.vue:22,33,39` (`text-accent`, `bg-accent`, `bg-accent-hover`) resolve to nothing; the error page has no accent color and no button fill. `text-neutral-600` (`error.vue:28`) on black is below 3:1.

**WARNING — `text-neutral-500` for metadata.** Tag pills and meta text (`ImportedList.vue:52`, `Detail.vue:30`) use `text-neutral-500` (~#737373) at `text-xs` on `#0a0a0a`; ~4.7:1 is borderline for small text. `text-muted` (#808080) is safe.

**Positive:** `Availability.vue` green/red status colors are semantic and the only other accent, correctly scoped.

### Pillar 4: Typography (2/4)

**Size inventory** (app-wide): `text-sm` ×14, `text-lg` ×10, `text-3xl` ×7, `text-xs` ×5, `text-4xl` ×4, `text-xl` ×3, `text-base` ×2, `text-2xl` ×2, `text-5xl` ×1, plus arbitrary `text-[0.65rem]`, `text-[var(--ui-text)]`, `text-[var(--ui-text-toned)]`. **9 Tailwind steps + 3 arbitrary** far exceeds the 4-step guidance; `text-sm`/`text-lg`/`text-3xl`/`text-4xl` are all used for body or section copy without a documented scale.

**Weight inventory:** `font-semibold` ×18, `font-medium` ×5, `font-extralight` ×2, `font-bold` ×1, `font-light` ×1, plus `font-mono` ×1 and two display faces (`font-newsreader`, `font-geist`). **5 weights** against a 2-weight guidance.

**WARNING — three different H1 treatments.**
- `app/pages/works/index.vue:7`, `app/pages/writing/index.vue:7`, `Detail.vue:19`: `text-3xl font-semibold text-white/90`
- `app/pages/experience.vue:12`, `app/components/content/About.vue:12`, `Contact.vue:54`: `font-newsreader italic text-white-shadow text-4xl`
- `app/components/home/Intro.vue:40`: gradient-clipped `text-3xl lg:text-4xl`

**WARNING — heading levels skip and invert.** Home: `H1` → `H3` (no H2), and role body `H3`s sit at the same level as the section `H3` and the role title `H3` (`en.html` headings list). About: `H1` → `H2 subtitle` → `H3 Education` → **`H2`** (from education content) → `H3 Certifications` (`TimelineItem.vue:59,70`, `Certifications.vue:21,39`). Both are WCAG heading-order failures.

**WARNING — detail body typography is prose-default** (`text-xl text-highlighted font-bold`), see Pillar 2.

### Pillar 5: Spacing (1/4)

**BLOCKER — no page container on the phase's primary routes.** Rendered structure is `<div class="sm:mt-[50px]">` → page content with nothing in between:

| Route | Root element | Container |
|-------|--------------|-----------|
| `/en/experience` | `div.mx-auto.max-w-4xl.p-7` (`experience.vue:11`) | ✅ |
| `/en/about` | `section.mx-auto.max-w-4xl.p-7.sm:mt-20` (`About.vue:11`) | ✅ |
| `/en/works`, `/en/writing` | `div.flex.flex-col.gap-6` (`works/index.vue:6`, `writing/index.vue:6`) | ❌ |
| `/en/works/<slug>`, `/en/writing/<slug>` | `article.flex.flex-col.gap-6` (`Detail.vue:17`) | ❌ |

Consequence: list headings sit at x=0 with no horizontal padding; the two-column card grid spans the full viewport (`ImportedList.vue:23`); detail prose runs the full viewport width (no `max-w-prose`, no `mx-auto`); detail images are `w-full` in a two-column grid (`Detail.vue:71-83`) so each is ~700px on a 1440px screen with `object-cover` and no aspect ratio, producing uneven card heights.

**WARNING — arbitrary spacing values scattered through the shell.**
`layout/default.vue:5` `sm:mt-[50px]`; `Navbar.vue:24` `h-[50px] … sm:h-[45px]`; `Home.vue:9` `size-[32rem] blur-[200px]`; `Timeline.vue:29` `-left-[1.875rem]`; `TimelineItem.vue:54` `text-[0.65rem]`; `Projects.vue:41` `h-[0.1px]`; plus `[40rem]`, `[200px]`, `[120px]`, `[-6rem]`.

**WARNING — vertical rhythm is per-page rather than shared:** home `pt-12` + `py-8 lg:py-16` (`Home.vue:2,6`), about `mt-4 sm:mt-20` (`About.vue:11`), experience `p-7`, lists `gap-6` only. The gap between the fixed nav and the H1 varies from 0px (works/writing) to 80px (about).

**Positive:** within components the scale is disciplined — `gap-4` ×14, `gap-2` ×12, `gap-3` ×11, `gap-6` ×10, and the `mt-1/2/3/4` ladder is consistent.

### Pillar 6: Experience Design (2/4)

**WARNING — no empty states.** `ImportedList.vue:23` renders `<ul>` unconditionally; `Timeline.vue:20`, `Certifications.vue:18,36` use `v-if="…length"` with no `v-else`, so a missing/failed collection produces a bare heading and nothing else. `ExperienceTeaser.vue` would show "Experience" + "See more" over whitespace. There is no "No projects yet" copy anywhere in `app/`.

**WARNING — no loading state on client-side navigation.** All data is fetched via `useAsyncData` (`useImported.ts`), so navigating to `/works` renders the H1 immediately and the list pops in. No skeleton, no `<NuxtLoadingIndicator>`, no `pending` handling. On a pre-rendered site this is short-lived, but it is unhandled.

**WARNING — the language toggle degrades the experience today.** `layouts/default.vue:3` renders `SettingsLanguageToggle` on every page; switching to `de` serves English content (by design, D-08) with English nav labels, no notice, and `hreflang`/`noindex` deferred to Phase 5. Users can reach a non-functional locale from the most prominent control after the nav.

**WARNING — error state has no usable actions** (see Pillar 2) and `handleError` redirects to `/` rather than the current locale root (`error.vue:9-11`), so a DE user is sent to `/` (browser-detected) instead of `/de`.

**Positive:**
- `Contact.vue` has the strongest state coverage: `loading` bound to the submit button (`:144`), a disabled state with a tooltip explaining why when Resend is unconfigured (`:139-151`), success/error toasts (`:43,46`), and Zod validation with messages.
- Unknown/mismatched project slugs throw a real 404 (`works/[slug].vue:10`, `writing/[slug].vue:10`) instead of rendering an empty shell.
- External links consistently carry `target="_blank" rel="noopener noreferrer"` (`Detail.vue:58-66`, `Social.vue:44-45`).
- Contact hrefs are scheme-guarded per type (`Social.vue:17-25`), and images are restricted to `/notion/` (`TimelineItem.vue:7-10`, `Detail.vue:7-9`, `ImportedList.vue:17-19`).
- No destructive actions exist, so confirmation flows are not required.

---

## Additional Issues (beyond top 3)

4. `/about` Education renders two external image URLs as anchors, and two Google Maps URLs as anchors — D-07 says all images come from `/notion/`; the phase gate only greps `src="http` and `![…](http`, so this slipped through (`content/en/education/education.md:14,18,23,29`).
5. Home "Skills" heading is an `H3` that immediately contains another `H3` ("Summary of my skills") from the content body — same-level nesting.
6. `app/pages/[...slug].vue:39` still passes `:is-writing="route.path.includes('/articles/')"`, a stale route that no longer exists.
7. Experience page `useSeoMeta` sets `description` to the same string as `title` (`experience.vue:4-7`), and works/writing/detail pages set neither.
8. Tag pills expose internal taxonomy tokens verbatim — `b2b`, `b2c`, `B2B` with inconsistent casing across projects (`en/works.html`).

---

## Files Audited

- `markuswagner.cloud/app/components/content/Home.vue`, `About.vue`, `Contact.vue`
- `markuswagner.cloud/app/components/home/Intro.vue`, `Skills.vue`, `ExperienceTeaser.vue`, `Projects.vue`, `Social.vue`, `CTA.vue`, `ProfilePicture.vue`
- `markuswagner.cloud/app/components/experience/Timeline.vue`, `TimelineItem.vue`
- `markuswagner.cloud/app/components/about/Certifications.vue`
- `markuswagner.cloud/app/components/project/Detail.vue`, `ImportedList.vue`
- `markuswagner.cloud/app/components/layout/Navbar.vue`, `Footer.vue`, `Divider.vue`, `Logo.vue`, `settings/Availability.vue`, `settings/LanguageToggle.vue`
- `markuswagner.cloud/app/pages/experience.vue`, `works/index.vue`, `works/[slug].vue`, `writing/index.vue`, `writing/[slug].vue`, `[...slug].vue`, `error.vue`
- `markuswagner.cloud/app/composables/useImported.ts`, `app/utils/useNavigation.ts`
- `markuswagner.cloud/app/layouts/default.vue`, `app/app.vue`, `app/app.config.ts`, `app/assets/style/main.css`
- `markuswagner.cloud/nuxt.config.ts`, `i18n/locales/en/navigation.json`, `i18n/locales/de/navigation.json`, `i18n/locales/en/global.json`, `content/en/1.index.md`, `content/en/4.about.md`, `content/en/education/education.md`, `content/en/certifications/certifications.md`, `content/en/project/riddle-rush.md`
- Generated output: `.output/public/en.html`, `en/experience.html`, `en/about.html`, `en/works.html`, `en/writing.html`, `en/works/apollo-kpi-dashboard.html`, `en/writing/riddle-rush.html`, `en/writing/medium-article-about-microservices-with-aws-lambda.html`, `404.html`

Registry audit: no `components.json` (shadcn not installed), no third-party registries in scope — skipped.
