# Feature Landscape

**Domain:** Bilingual (EN/DE) developer / cloud-engineer portfolio + CV site (Nuxt 4, Nuxt UI, Nuxt Content, static/SSR, content imported from a Notion export)
**Researched:** 2026-12-06
**Confidence:** MEDIUM. Based on well-established portfolio/CV conventions and on the project's own content (PROJECT.md and the Notion export). No external sources were fetched. Re-verify the SEO/legal items (Impressum, GDPR) before launch.

## Content Reality Check (from notion-export)

This shapes feature priorities:

- **Owner is job-seeking.** The index page says "actively seeking", open to freelance or permanent roles, and open to relocation. The primary conversion is therefore *recruiter/hiring-manager contact*, not blog readership.
- **Contact block** has email (`jobsearch@markuswagner.cloud`), a mobile/WhatsApp `tel:` link, and LinkedIn. LinkedIn is duplicated in the export. The phone number appears twice and is a spam and privacy risk.
- **Resume** is currently a Google Docs link, which is an external dependency and not a real PDF.
- **Skills** are 8+ groups with "(8y+)"-style experience tags, ordered most to least used. Source includes typos ("Nuxtt", "Cocumber") and a duplicated Python entry.
- **Work experience:** about 9 entries, 2015 to 2026, each with a date range, a logo image, a role, a company link, "Core Business" and "My Tasks".
- **Company projects:** CSV-backed, with sparse and inconsistent fields (Date, Images, Milestone, Technologies, URL are mostly empty). Contains placeholder pages ("Untitled", "Project Title").
- **Personal projects/articles:** Riddle Rush (live at riddlerush.de), TutorialTranslator.NET, and a Medium article.
- **Certifications:** three images (AWS Solutions Architect, AWS Business Accredited, and a duplicate) with no text metadata.
- **Language:** the source content is English only. German is a translation gap (see Anti-Features and Dependencies).

## Table Stakes

Missing any of these makes the site feel incomplete or untrustworthy to a recruiter.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Hero / intro with name, role ("Cloud Engineer / Full-Stack Developer"), a one-line value proposition, and a photo | Recruiters decide in about 10 seconds | Low | Replace starter-template identity (title, logo, menu). Source: "Short Introduction" |
| Visible "open to work" status with the engagement types wanted (permanent, freelance, relocation) | The main goal is being found for jobs | Low | The export has this text; tighten it into a short status banner and a longer paragraph |
| Contact section: email (obfuscated or form-backed), LinkedIn, GitHub | Core conversion | Low | Obfuscate the email (see Anti-Features). Dedupe the LinkedIn entry on import |
| Skills section, grouped (Cloud, Backend, Frontend, DevOps, Testing, Tooling) | Table stakes for a dev CV | Med | Preserve "years" metadata and the most-to-least ordering as structured data, not prose. Normalize typos on import |
| Work experience timeline (reverse chronological) with company, role, dates, logo, responsibilities | The central CV element | Med | Structured fields: start, end (or "present"), role, company, url, summary, tasks[]. Dates must parse. Open-ended "2025-07— 2026-06" needs normalizing |
| Company projects list and detail pages | Evidence of real work | Med | Unified schema. Handle missing fields gracefully. Filter out `Untitled`/`Project Title` placeholders |
| Personal projects and articles list, with external links (riddlerush.de, Medium) | Shows initiative beyond jobs | Low-Med | Link-out cards for articles |
| Certifications section with image, title, issuer, and verification link | Cloud roles are gated by certs | Low | Images exist. Needs text metadata (name, issuer, year, credential URL) added by hand. Dedupe the duplicate image |
| Language switcher EN/DE with localized routes (`/en`, `/de`), `hreflang`, and persisted preference | Explicit requirement. The German market (Stuttgart region) expects German | Med-High | Content translation is the real cost, not the code. Fallback to EN for untranslated pages |
| Responsive, mobile-first layout | Recruiters often open links on phones | Low | Nuxt UI gives this by default |
| Dark/light mode | Expected of developer sites | Low | Built into Nuxt UI (`@nuxt/ui` color mode) |
| Basic SEO: per-page title and description, Open Graph/Twitter cards, canonical URLs, sitemap, robots.txt, `lang` attribute | Findability by name. Link previews on LinkedIn and Slack | Low-Med | Use `@nuxtjs/seo` or `nuxt-og-image`. Replace the starter's SEO placeholders |
| Structured data (JSON-LD `Person`) | Improves the name search snippet | Low | Cheap and high value for a personal-brand site |
| Downloadable CV (PDF), per language | Recruiters want a file for their ATS | Med | Replaces the Google Docs link. See the Print-friendly CV row below |
| Print-friendly CV / print stylesheet | Many users hit "Print to PDF" | Low-Med | `@media print` styles. Hide nav, expand timeline, show URLs. Cheaper than server-side PDF generation |
| Impressum + privacy notice (legal pages) | **Legally required in Germany (DDG §5) for a site by a German resident, including personal sites with job-seeking or freelance intent.** A missing Impressum is an actual compliance risk | Low | Needs a postal address. Provide it via a legal page, not scattered. Verify the requirements for the owner's situation |
| Fast load, accessibility basics (semantic headings, alt text, contrast, keyboard nav) | Quality signal. Also helps SEO | Low-Med | Image optimization through `@nuxt/image` is important. The export has large jpg/webp/gif assets |
| Custom 404 page | Polish | Low | |
| Import-script health: broken links, URL-decoded asset paths, placeholder pages removed | Core project value | Med | Already in the Active requirements. Treated as a feature because a broken page is user-visible |

## Differentiators

Not expected, but valued. Pick a few. Don't build all of them.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Skills filter by tag, with project ↔ skill cross-linking (click "AWS" to see the projects and jobs that used it) | Turns static lists into evidence. Strong for "cloud engineer" proof | Med | Needs unified tags across skills, projects, and jobs. The CSV `Tags` and `Technologies` columns are the seed |
| Project filters/search by tag (AWS, Vue, B2B/B2C) | Fast navigation for the 10+ projects | Low-Med | Uses `queryCollection`. Depends on tag normalization ("Node.JS" vs "Node.js") |
| Visual skill-years display (bars/chips with "8y+") | Scannable. The data already exists | Low | Do not use percentage bars (see Anti-Features) |
| Case-study depth for 2–3 flagship projects (ScaleNC/AWS success story, DTAD "Curator", Riddle Rush): problem, role, architecture, outcome | Shows senior-level impact beyond a task list | Med | Content-heavy. Architecture diagrams (Mermaid or SVG) are a strong cloud-engineer signal |
| Per-language PDF CV generated at build time from the same content | One source of truth. Always in sync with the site | High | Playwright/Puppeteer render of a `/cv/print` route. Worth it only if the print stylesheet isn't enough |
| Dedicated `/cv` page (one-page ATS-friendly view) | Recruiter-optimized view alongside the visual portfolio | Med | Same content, different layout. Also serves as the print target |
| Dynamic OG images per page | Better link previews | Low | `nuxt-og-image` |
| "Currently working on" / now section (smart-home, Riddle Rush) | Personality, and shows the owner is active | Low | Already in the intro text |
| Personality block: hobbies, languages (EN/DE/Thai), the "character sheet" image | Memorable. Matches the owner's voice | Low | `character-sheet-markus.png` exists in the export |
| Key Strengths section | Soft skills in a scannable form | Low | Source content exists |
| Live project links/badges (riddlerush.de, GitHub) | Proof of working software | Low | |
| Privacy-friendly analytics (Plausible/Umami) | Shows what recruiters read, with no cookie banner | Low-Med | Optional. Self-host or skip. Cookie consent is avoided entirely if there is no analytics |
| Contact form (serverless, spam-protected) | Avoids exposing the email address | Med | Needs a backend (Lambda/Nitro route plus Turnstile). Also a good showcase. Defer if `mailto:` obfuscation is enough |
| Scroll-spy / sticky section navigation | Single-page orientation | Low | Nuxt UI components |
| RSS feed for articles | Developer-audience convention | Low | Only worthwhile if more than one article exists |
| Subtle motion / page transitions | Polish | Low-Med | Respect `prefers-reduced-motion` |

## Anti-Features

Explicitly do NOT build, or actively remove at import.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Public mobile/WhatsApp number in plain HTML** (currently in the export as `tel:004915257665249`) | Scraped by bots, leading to spam, scam calls, and social-engineering risk. Permanent once indexed. Flagged in PROJECT.md ("review before publishing") | Strip the phone number in the import script (denylist). Offer the number on request, via the email reply or a CV PDF sent directly. If it must show, make it click-to-reveal client-side and keep it out of the static HTML and JSON-LD |
| Plain `mailto:` with the raw address in the HTML | Harvested by scrapers | Obfuscate (client-side assembly or the Nuxt Content/`nuxt-security` approach), or use the contact form. Use a dedicated alias (the existing `jobsearch@` alias is good, because it can be rotated) |
| Full postal address in the public CV | Privacy risk | The Impressum needs an address only. Keep it on that page. Do not repeat it in the CV or JSON-LD |
| Date of birth, exact age, marital status, or a photo-for-ATS in the CV PDF | Not expected outside German "Lebenslauf" tradition, which is now discouraged (AGG/discrimination risk). The intro says "33-year-old", which also goes stale | Remove the hardcoded age from the intro, or compute it. Prefer dropping it |
| Resume link to a Google Docs document | External dependency. Can break, require sign-in, show the wrong language, and look unprofessional | Host a PDF per language on the site |
| Skill percentage bars ("Vue 85%") | Meaningless and widely mocked | Years-of-experience chips (already in the source data) |
| Listing every technology ever touched (Atom, Selenium, Windows Forms, JSP...) at equal weight | Dilutes the signal for the roles being targeted (cloud, full-stack, AI) | Keep the source order (most-used first). Consider collapsing legacy or minor items behind "show more" |
| Cookie banner and heavy tracking (GA, pixels) | Triggers GDPR consent obligations. Hurts performance. Gains nothing for a portfolio | No analytics, or cookieless analytics |
| Live Notion API sync | Already out of scope. Adds runtime dependency and secrets | Manual re-import of the export |
| CMS/admin UI, comments, login, or a blog engine beyond one-off articles | Overkill for one author with a handful of articles | Markdown in the repo via Nuxt Content |
| Auto-machine-translating German at runtime | Poor quality, hurts credibility with German recruiters | Translate once at authoring time and review. Fall back to EN with a visible notice for untranslated pages |
| Autoplaying music or video, a heavy 3D hero, or a custom cursor | Slows the page. Annoys recruiters | A static or lightly animated hero |
| Publishing client-confidential details (Daimler, Mediverbund) beyond what is public | Contractual and NDA risk. The export says Mediverbund had a very high confidentiality grade | Describe the work at a generic level. Keep only the public-reference projects (e.g. the ScaleNC AWS success story). Review each page before publishing |
| Rendering placeholder pages (`Untitled`, `Project Title`) | Looks broken | Filter at import (already planned) |
| Duplicate certification and contact entries | Looks sloppy | Dedupe at import (by hash or title) |
| Hardcoded "last updated" or years that go stale | Quickly wrong | Derive dates from the data. Use "present" for open-ended roles |

## Feature Dependencies

```
Notion import script ──► unified Zod content model ──► ALL section rendering
   (clean links/assets, drop placeholders, dedupe, strip phone)
        │
        ├─► tag normalization ──► tag filters / skill↔project cross-links (differentiator)
        ├─► date parsing ("2025-07—2026-06") ──► experience timeline ordering
        └─► asset path decoding ──► images/logos/certs ──► @nuxt/image optimization

i18n routing (EN/DE) ──► localized content collections ──► hreflang, sitemap, localized OG/SEO
        └─► German translation source (manual, content work) ──► DE routes complete
              └─► per-language CV PDF / print CV

Experience + skills + certs content ──► /cv print-friendly page ──► print stylesheet ──► (optional) build-time PDF

Contact info decision (obfuscated email, phone removed) ──► contact section + JSON-LD Person + Impressum
Impressum/privacy pages ──► required before public launch (legal), independent of other features
SEO baseline (title, OG, sitemap, JSON-LD) ──► requires i18n + final site identity (replace starter placeholders)
Contact form (optional) ──► serverless endpoint + spam protection (new infra)
```

## MVP Recommendation

Prioritize, in order:

1. **Import pipeline + unified content model**, including the cleanup rules (strip phone, drop placeholders, dedupe, normalize tags and dates). Everything else depends on it, and it is the stated core value.
2. **Core sections in EN:** intro, contact (obfuscated email, LinkedIn), skills with years, experience timeline, company projects, personal projects and articles, certifications.
3. **Site identity and baseline SEO:** replace starter placeholders, titles, OG, sitemap, robots, JSON-LD Person, dark/light mode.
4. **i18n scaffold (EN/DE routes, switcher, hreflang)**, with German content filled in as translations become available and EN fallback until then.
5. **Impressum and privacy pages** (a launch blocker in Germany).
6. **Print stylesheet plus a `/cv` page**, then link a hosted PDF per language (replacing the Google Docs link).
7. **One differentiator:** tag filtering with skill↔project cross-links, because the data already exists.

Defer:

- **Build-time PDF generation:** the print stylesheet covers about 80% of the value. Add only if the print output is unsatisfactory.
- **Contact form:** needs new infrastructure. `mailto:` plus obfuscation is enough at first.
- **Case-study deep dives and architecture diagrams:** high value but content-heavy. Do them as a content pass after the structure is live.
- **Analytics, RSS, motion polish:** low priority.
- **Machine-assisted German translation workflow:** decide the translation source first (a roadmap question), because it gates DE completeness.

## Complexity Summary

| Area | Complexity | Main driver |
|------|-----------|-------------|
| Import + unified model | Med-High | Messy Notion data (placeholders, sparse CSV fields, encoded paths) |
| i18n (EN/DE) | Med-High | Content translation, not code |
| Timeline, skills, projects, certs rendering | Low-Med | Straightforward once the model exists |
| SEO baseline | Low-Med | Modules cover most of it |
| Print CV / PDF | Low (print CSS) to High (generated PDF) | Choose print CSS first |
| Legal pages | Low | Needs owner input (address) |
| Privacy handling (phone/email) | Low | A decision plus import rules, not engineering |

## Open Questions for Requirements

- Will the phone number be removed entirely? (Recommended: yes.)
- Who supplies the German translations, and are they authored manually or draft-translated and reviewed?
- Is a photo wanted on the site? If so, is one needed in the CV PDF?
- Which client projects are safe to name publicly (NDA review)?
- Is an Impressum address acceptable to publish, or should a c/o or business address be used?

## Sources

- Project context: `.planning/PROJECT.md`, `notion-export/Markus Wagner's Portfolio/` (index page and the Company/Personal project CSVs). Confidence HIGH for content-specific findings.
- Portfolio/CV conventions (table stakes, anti-features such as skill bars): established community practice. No sources fetched. Confidence MEDIUM.
- German Impressum obligation (DDG §5, formerly TMG §5) and GDPR cookie-consent implications: general knowledge, not re-verified in this session. Confidence MEDIUM. Verify before launch.
