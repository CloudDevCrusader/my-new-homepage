# Pre-Publish Gate Checklist — `markuswagner.cloud`

> **Requirement:** `LEGAL-02` (Phase 6 — Printable CV, Legal Pages & Publish Gate)
> **Purpose:** Concrete owner sign-off gate covering PII review, per-employer/client/logo NDA & trademark clearance, German legal `[OWNER TODO: ...]` placeholder resolution, the `notion-export/` git-tracking decision (`T-06-10`), and technical verification before public launch.
>
> **Rule:** Do **not** check off any `[ ]` owner sign-off item until the site owner has personally reviewed and verified the item.

---

## 1. PII & Contact Allowlist Review

### Current Allowlist (`markuswagner.cloud/importer/contact-allowlist.json`)

| Type | Label | Public Value | Public `href` | Status |
|------|-------|--------------|---------------|--------|
| `email` | Email | `jobsearch@markuswagner.cloud` | `mailto:jobsearch@markuswagner.cloud` | Allowlisted |
| `linkedin` | LinkedIn | `https://www.linkedin.com/in/markus-wagner-ab1348160/?locale=en_US` | `https://www.linkedin.com/in/markus-wagner-ab1348160/?locale=en_US` | Allowlisted |
| `phone` | *(disabled)* | *(absent by default)* | *(absent by default)* | Disabled (`pii.test.ts` enforces absence) |

### Automated PII Guardrails

- `markuswagner.cloud/tests/importer/pii.test.ts` runs `runImport()` against `notion-export/` and asserts zero non-allowlisted emails, `mailto:`, `tel:`, `+49`, `0049`, or phone-number digit patterns across all generated markdown files, and verifies no `phone` entry exists in `contact-allowlist.json`.
- `markuswagner.cloud/scripts/check-phase6.sh` asserts zero phone-number patterns (`tel:`, `+49`, `0049`) in generated legal HTML (`.output/public/{en,de}/{impressum,datenschutz}.html`).
- `markuswagner.cloud/app/pages/cv.vue` enforces a per-type `safeHref()` allowlist (`mailto:`, `tel:`, `https?://`) and renders `item.label` for URL contacts so raw `https://` URLs never appear in visible text or print output.

### Profile Bio Personal Information Review

Review `markuswagner.cloud/content/en/profile/profile.md` (and `content/de/profile/profile.md` / `importer/overrides/de/profile/profile.md`):
- Currently mentions age (`33-year-old`), travel preference (`Southeast Asia`), spoken languages (`English, German & Thai`), and hobbies (`reading books, making music, riding bike, connecting smart home devices`).

### Owner Sign-Off — PII Review

- [ ] Confirmed `jobsearch@markuswagner.cloud` and LinkedIn URL are the only intended public contact entries in `markuswagner.cloud/importer/contact-allowlist.json`.
- [ ] Confirmed phone number remains omitted from public portfolio/CV pages (or, if intentionally enabling a business phone, updated `contact-allowlist.json`, `tests/importer/pii.test.ts`, and legal pages accordingly).
- [ ] Reviewed `profile.md` bio (EN and DE) and confirmed all personal details (age, hobbies, languages, travel) are approved for public publication.
- [ ] Verified automated PII tests pass: `pnpm --dir markuswagner.cloud test` (`tests/importer/pii.test.ts` green).

---

## 2. Client, Employer & Logo NDA / Trademark Clearance

Review every employer role (`markuswagner.cloud/content/en/experience/*.md`), project (`markuswagner.cloud/content/en/project/*.md`), and visual asset under `markuswagner.cloud/public/notion/` for confidentiality (NDA), trademark/logo permission, and stock-image licensing.

> **Remediation if an item must be removed or anonymized:** Update the source entry in `notion-export/` (or add a curated override / remove the image reference), then re-run `pnpm --dir markuswagner.cloud import:notion && pnpm --dir markuswagner.cloud generate && pnpm --dir markuswagner.cloud generate:cv && pnpm --dir markuswagner.cloud generate`.

### 2.0 Key Client Logo Public-Display Clearance (Phase 11)

Tracking inventory only. Tracking is not permission. Each row remains unchecked until the site owner and legal owner explicitly record an approve-public-advertising decision with evidence, decision date, and owner/legal initials in `importer/client-clearance.json`. A Remove or Anonymize response stops execution and returns to requirements planning; it is not an implementation branch.

| ID | Display name | Generated logo | EN profile entry | DE profile entry | Owner Decision |
|----|--------------|----------------|------------------|------------------|----------------|
| ritter-sport | Ritter Sport | /notion/ritter-sport.webp | content/en/profile/profile.md (clients: ritter-sport) | content/de/profile/profile.md (clients: ritter-sport) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| zermatt | Zermatt | /notion/zermatt.jpeg | content/en/profile/profile.md (clients: zermatt) | content/de/profile/profile.md (clients: zermatt) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| daimler | Daimler | /notion/daimler.jpeg | content/en/profile/profile.md (clients: daimler) | content/de/profile/profile.md (clients: daimler) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| porsche | Porsche | /notion/porsche.webp | content/en/profile/profile.md (clients: porsche) | content/de/profile/profile.md (clients: porsche) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| landeshauptstadt-stuttgart-logo | Landeshauptstadt Stuttgart | /notion/landeshauptstadt-stuttgart-logo.jpeg | content/en/profile/profile.md (clients: landeshauptstadt-stuttgart-logo) | content/de/profile/profile.md (clients: landeshauptstadt-stuttgart-logo) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| kornwestheim | Stadt Kornwestheim | /notion/kornwestheim.jpg | content/en/profile/profile.md (clients: kornwestheim) | content/de/profile/profile.md (clients: kornwestheim) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| kaercher | Kärcher | /notion/kaercher.webp | content/en/profile/profile.md (clients: kaercher) | content/de/profile/profile.md (clients: kaercher) | [ ] Approve  [ ] Remove  [ ] Anonymize |
| dnb | Deutsche Nationalbibliothek | /notion/dnb.webp | content/en/profile/profile.md (clients: dnb) | content/de/profile/profile.md (clients: dnb) | [ ] Approve  [ ] Remove  [ ] Anonymize |

### 2.1 Employers & Experience Roles (`content/en/experience/*.md`)

| Order | File | Employer & Period | Notable Clients / Products Mentioned | Logo & Body Media under `public/notion/` | Owner Decision |
|-------|------|-------------------|--------------------------------------|------------------------------------------|----------------|
| 0 | `wirl-ingenieure-co-kg-2025-07.md` | Wirl Ingenieure & Co. KG (`2025-07`–`2026-06`, freelance) | Engineering client engagement | Logo: `/notion/logo.png`; Body: `/notion/riddle-rush-responsive-showcase.svg`, `/notion/office.jpg` | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 1 | `compoundio-technology-holding-gmbh-2025-07.md` | Compoundio Technology Holding GmbH (`2025-07`–`2025-08`, part-time) | Platform "Matchpreneurs" | Logo: `/notion/white-1024x258.png`; Body: `/notion/oip.jpg` | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 2 | `dtad-gmbh-2023-11.md` | DTAD GmbH (`2023-11`–`2025-06`) | `dtad.com`, internal app "Curator" | Logo: `/notion/r.png`; Body: `/notion/de-sps-2024-grafik-website-neu-1200x720.png` | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 3 | `alarm-it-factory-2023-05.md` | Alarm IT Factory (`2023-05`–`2023-11`) | "Alarm Control Center", Siemens, Daimler | Logo: `/notion/aif-positiv-schmal-e1681483430698.png`; Body: `/notion/inside-zoi.jpg` *(verify image-to-role match)* | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 4 | `zoi-techcon-gmbh-2018-07.md` | zoi TechCon GmbH (`2018-07`–`2023-03`) | Cloud consulting projects | Logo: `/notion/zoi-blue.png`; Body: `/notion/netvico-referenz-stuttgarter-kickers-4.jpg` *(verify image-to-role match)* | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 5 | `netvico-gmbh-2016-05.md` | netvico GmbH (`2016-05`–`2018-07`) | Digital signage / retail clients | Logo: `/notion/logo-netvico-schwarz.png`; Body: `/notion/fridie-programmierer-quc7uuli2ybyidvxnkljr2tbbthwz05fugjagqa6q0.jpg` *(verify image-to-role match)* | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 6 | `friedie-gmbh-2015-11.md` | Friedie GmbH (`2015-11`–`2016-05`) | Brother, NXP Semiconductors (CES Las Vegas) | Logo: `/notion/fridie-interactive-1024-1024x497.jpg`; Body: `/notion/mediverbun-health-auf-hand-shutterstock-marketing-scaled.jpg` *(Shutterstock filename — verify license & role match!)* | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 7 | `mediverbund-ag-2015-07.md` | Mediverbund AG (`2015-07`–`2015-11`) | Healthcare / internal systems | Logo: `/notion/mediverbund-logo2x.png`; Body: `/notion/k-k-information-services-gmbh-wissintra-ng-image.png` *(verify image-to-role match)* | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 8 | `k-k-information-services-2012-07.md` | k+k information services (`2012-07`–`2015-07`) | Quality Management / WissIntra | Logo: `/notion/kuk-is.gif` | [ ] Approve  [ ] Remove  [ ] Anonymize |

### 2.2 Company & Client Projects (`content/en/project/*.md`, `kind: company`)

| Order | File | Project Title | Media under `public/notion/` | Review Notes | Owner Decision |
|-------|------|---------------|------------------------------|--------------|----------------|
| 0 | `aws-success-story-scalenc.md` | AWS Success Story: ScaleNC | `/notion/company-projects/aws-success-story-scalenc/chrome-yr1irz3rba.gif` | Confirm public AWS case-study clearance & GIF ownership | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 1 | `apollo-kpi-dashboard.md` | Apollo KPI Dashboard | *(none)* | Confirm client name & KPI dashboard description clearance | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 2 | `brother-truck-showcase.md` | Brother Truck Showcase | `/notion/company-projects/brother-truck-showcase/img-0830.jpg`, `img-0831.jpg` | Confirm Brother brand mention & event photos | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 3 | `cleaning-roboter-frontend.md` | Cleaning Roboter Frontend | *(none)* | Confirm client / product details clearance | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 4 | `nxp-ces-expo-las-vegas-2015.md` | NXP @ CES Expo Las Vegas 2015 | `/notion/company-projects/nxp-ces-expo-las-vegas-2015/untitled.png` | Confirm NXP trademark & CES exhibit screenshot | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 5 | `vogele-shoes-kpi-dashboard.md` | Vögele Shoes KPI Dashboard | *(none)* | Confirm client name & URL clearance | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 6 | `wissintra-skill-database.md` | WissIntra Skill Database | `/notion/company-projects/wissintra-skill-database/untitled.png` | **Check body text:** contains leftover Notion template paragraph referencing "Google Hardware team / store.google.com" — edit/clean before launch! | [ ] Approve  [ ] Remove  [ ] Anonymize |
| 7 | `easyjet-raffle.md` | easyJet Raffle | *(none)* | Confirm easyJet client name & project description | [ ] Approve  [ ] Remove  [ ] Anonymize |

### 2.3 Personal Projects & Certification Badges (`public/notion/`)

| Type | File | Title | Media under `public/notion/` | Owner Decision |
|------|------|-------|------------------------------|----------------|
| Personal | `medium-article-about-microservices-with-aws-lambda.md` | Medium Article about Microservices with AWS Lambda | *(none)* | [ ] Approve  [ ] Remove |
| Personal | `riddle-rush.md` | Riddle Rush | `/notion/riddle-rush-responsive-showcase.svg` | [ ] Approve  [ ] Remove |
| Personal | `tutorialtranslator-net.md` | TutorialTranslator.NET | `/notion/personal-projects-and-articles/tutorialtranslator-net/untitled.png`, `untitled-1.png` | [ ] Approve  [ ] Remove |
| Certifications | `certifications.md` | AWS Certifications | `/notion/aws-solution-architect.png`, `/notion/aws-business-accredited.png`, `/notion/aws-business-accredited-1.png` | [ ] Approve  [ ] Remove |

### Owner Sign-Off — NDA & Media Clearance

- [ ] Verified every employer name, client name (Siemens, Daimler, Brother, NXP, Apollo, Vögele Shoes, easyJet, ScaleNC, DTAD, Matchpreneurs), and description complies with all signed NDAs and employment contracts.
- [ ] Verified image-to-role pairings and confirmed trademark/stock licensing (specifically `mediverbun-health-auf-hand-shutterstock-marketing-scaled.jpg` and third-party company logos).
- [ ] Reviewed `wissintra-skill-database.md` body text and removed/replaced the Notion template "Google Hardware team" text if unintended.

---

## 3. Legal `[OWNER TODO: ...]` Placeholder Sign-Off

Both `markuswagner.cloud/i18n/locales/en/legal.json` and `markuswagner.cloud/i18n/locales/de/legal.json` contain **11 symmetric `[OWNER TODO: ...]` placeholders** (the top pre-publish reminder banner plus 10 legal fields) so no personal or legal details are fabricated prior to launch.

Every placeholder below MUST be replaced with verified owner information (or the optional section removed in both EN and DE) before going live:

| # | i18n Key (`en/legal.json` & `de/legal.json`) | Statutory Basis / Purpose | Owner Sign-Off |
|---|----------------------------------------------|---------------------------|----------------|
| 1 | `legal.draft_notice` | Pre-publish draft warning banner (remove banner UI in `impressum.vue` & `datenschutz.vue` once all placeholders below are resolved) | [ ] Resolved & removed |
| 2 | `legal.impressum.provider.street_todo` | Summonable street address (`ladungsfähige Anschrift`, § 5 Abs. 1 Nr. 1 DDG — no P.O. box) | [ ] Replaced in EN & DE |
| 3 | `legal.impressum.provider.city_todo` | Postal code and city | [ ] Replaced in EN & DE |
| 4 | `legal.impressum.contact.second_channel_todo` | Second rapid electronic contact channel (§ 5 Abs. 1 Nr. 2 DDG, e.g. active contact form or business phone) | [ ] Replaced in EN & DE |
| 5 | `legal.impressum.vat.body_todo` | VAT ID (`USt-IdNr.`, § 27a UStG) — insert or remove section if strictly non-commercial / no VAT ID | [ ] Replaced or removed |
| 6 | `legal.impressum.editorial.address_todo` | Responsible address for journalistic-editorial content (§ 18 Abs. 2 MStV) — confirm or remove if not applicable | [ ] Replaced or removed |
| 7 | `legal.datenschutz.controller.street_todo` | Data controller summonable street address (Art. 4(7) DSGVO / GDPR) | [ ] Replaced in EN & DE |
| 8 | `legal.datenschutz.controller.city_todo` | Data controller postal code and city | [ ] Replaced in EN & DE |
| 9 | `legal.datenschutz.hosting.dpa_todo` | Production Vercel hosting region, signed AVV / DPA, and EU-US transfer safeguards (DPF / SCCs) | [ ] Verified & replaced |
| 10 | `legal.datenschutz.contact_processing.resend_todo` | Production status of optional Resend contact form, signed AVV / DPA, transfer safeguards, and inquiry retention period | [ ] Verified & replaced |
| 11 | `legal.datenschutz.rights.authority_todo` | Optional competent German state supervisory authority (`Landesdatenschutzbeauftragte/r`) matching confirmed address | [ ] Replaced or removed |

### Pre-Launch Zero-Placeholder Verification Command

Run this command after replacing all placeholders and rebuilding (`pnpm --dir markuswagner.cloud generate`) — it must exit `0` with zero matches:

```bash
! grep -rn "OWNER TODO" \
  markuswagner.cloud/i18n/locales/en/legal.json \
  markuswagner.cloud/i18n/locales/de/legal.json \
  markuswagner.cloud/.output/public/en/impressum.html \
  markuswagner.cloud/.output/public/de/impressum.html \
  markuswagner.cloud/.output/public/en/datenschutz.html \
  markuswagner.cloud/.output/public/de/datenschutz.html
```

*(Note: Once the pre-publish `[OWNER TODO:` markers are replaced for live production launch, update the `OWNER TODO` check in `markuswagner.cloud/scripts/check-phase6.sh` from required-present to required-absent.)*

### Owner Sign-Off — Legal Pages

- [ ] All 11 `[OWNER TODO: ...]` entries resolved symmetrically in both `en/legal.json` and `de/legal.json` and draft warning banners removed.
- [ ] Zero-placeholder verification command above exited `0`.
- [ ] Reviewed final rendered `/en/impressum`, `/de/impressum`, `/en/datenschutz`, and `/de/datenschutz` pages (and consulted legal counsel if desired).

---

## 4. `notion-export/` Git-Tracking Decision (`T-06-10`)

### Current Repository State

Verified via `git ls-files notion-export | wc -l`:

- **Tracked files under `notion-export/`:** **57 files**
  - Breakdown by extension: `17 png`, `15 md`, `10 jpg`, `5 csv`, `4 webp`, `3 jpeg`, `2 gif`, `1 svg`.
- **Security risk (`T-06-10` — Information Disclosure):** The raw Notion export contains **unredacted source PII** (including raw phone numbers and contact details that `pnpm import:notion` intentionally strips before writing `markuswagner.cloud/content/`). If this repository is made **public** while `notion-export/` remains tracked in HEAD or in git history, that unredacted PII will be publicly disclosed.

### Binary Owner Decision (Choose Exactly One Before Publication)

- [ ] **Option A — Untrack, `.gitignore`, and purge `notion-export/` from git history (REQUIRED if repo will ever be public)**
  - **Pros:** Safe to publish the repository publicly; eliminates unredacted raw PII from HEAD, clones, and git history; generated redacted `markuswagner.cloud/content/` and `markuswagner.cloud/public/notion/` remain tracked and deployable.
  - **Cons:** Requires storing `notion-export/` in a separate private backup/vault and rewriting git history before pushing to a public remote.
  - **Execution commands:**
    ```bash
    # 1. Back up notion-export/ to a private encrypted location first!
    # 2. Untrack from HEAD and ignore future copies:
    git rm -r --cached notion-export
    printf '\nnotion-export/\n' >> .gitignore
    git commit -m "chore: untrack and gitignore raw notion-export/"

    # 3. Purge notion-export/ from git history BEFORE making remote public:
    git filter-repo --path notion-export --invert-paths
    # 4. Verify 0 tracked files and 0 history commits touching notion-export/:
    git ls-files notion-export | wc -l          # must output 0
    git log --all -- notion-export | wc -l      # must output 0
    ```

- [ ] **Option B — Keep repository strictly private and retain tracked `notion-export/`**
  - **Pros:** Zero history rewrite; single-repository reproducibility for `pnpm import:notion` and `pnpm check:idempotent` in private CI/local workflows.
  - **Cons:** Repository **must remain private permanently** (never flip remote visibility to public while `notion-export/` exists in HEAD or history); collaborator access must remain restricted to the owner.
  - **Verification:** Confirm repository visibility is set to **Private** in hosting provider settings (GitHub / GitLab) and disable public forks.

### Owner Decision Sign-Off — `notion-export/`

- **Selected Option:** `[ ] Option A (Untrack + Purge History)` / `[ ] Option B (Keep Repo Strictly Private)`
- **Decision Date:** `YYYY-MM-DD`
- **Owner Initials / Signature:** `____________________`

---

## 5. Pre-Publish Technical Verification & Final Go-Live Sign-Off

### Automated Cross-Phase Verification Stack

| Check | Command | Status |
|-------|---------|--------|
| Notion import | `pnpm --dir markuswagner.cloud import:notion` | [ ] Passed |
| Unit & PII tests | `pnpm --dir markuswagner.cloud test` | [ ] Passed |
| TypeScript check | `pnpm --dir markuswagner.cloud typecheck` | [ ] Passed |
| ESLint check | `pnpm --dir markuswagner.cloud lint` | [ ] Passed |
| Static build + PDF generation | `pnpm --dir markuswagner.cloud generate && pnpm --dir markuswagner.cloud generate:cv && pnpm --dir markuswagner.cloud generate` | [ ] Passed |
| Phase 4 gate | `bash markuswagner.cloud/scripts/check-phase4.sh` | [ ] Passed |
| Phase 5 gate | `bash markuswagner.cloud/scripts/check-phase5.sh` | [ ] Passed |
| Phase 6 gate | `bash markuswagner.cloud/scripts/check-phase6.sh` | [ ] Passed |
| Playwright E2E (desktop + mobile) | `pnpm --dir markuswagner.cloud test:e2e` | [ ] Passed |
| Importer idempotency | `pnpm --dir markuswagner.cloud check:idempotent` | [ ] Passed |
| Visual spot-check of generated PDFs | Open `public/cv/markus-wagner-cv-en.pdf` and `markus-wagner-cv-de.pdf` in a PDF viewer (verify page breaks, typography, zero raw URLs, zero dark background) | [ ] Passed |

### Final Owner Go-Live Sign-Off

- **Owner:** Markus Wagner
- **Release Commit SHA:** `____________________`
- **Go-Live Approval Date:** `YYYY-MM-DD`
- **Signature:** `____________________`
