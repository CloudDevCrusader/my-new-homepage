---
phase: "04"
slug: "en-vertical-slice"
status: verified
threats_open: 0
asvs_level: 1
created: "2026-12-07"
---

# Phase 04 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Notion export → importer | Offline importer reads the owner's markdown/CSV export and writes committed content | Personal contact details, project/client copy, local assets |
| Imported markdown → rendered HTML | `ContentRenderer` renders cleaned Notion markdown into pages | Public portfolio copy (PII-filtered) |
| Profile frontmatter → contact UI | Allowlisted contact entries drive mailto/tel/https links | Allowlisted email, LinkedIn, optional phone |
| Static output → public web | `nuxt generate` output served by static hosting | Public HTML/assets only |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-04-01 | Information Disclosure | experience.ts role split | high | mitigate | Role bodies pass through `clean()`/`rewriteAssets`; contact allowlist path untouched; `pii.test.ts` green (`run.ts:72-75`, `pii.test.ts:61-68`) | closed |
| T-04-02 | Tampering | external img tags in imported HTML | medium | mitigate | `clean.ts:8-9` strips http(s) images; test + `check-phase4.sh:33-35` | closed |
| T-04-03 | Denial of Service | duplicate role ids overwriting files | low | mitigate | `experience.ts:89-91` throws on duplicate id; `experience.test.ts:84-87` | closed |
| T-04-04 | Tampering | works/writing [slug] pages | medium | mitigate | Collection name from fixed allowlist; slug only in path equality query; kind mismatch → 404 (`useImported.ts:10-14,37,44`) | closed |
| T-04-05 | Information Disclosure | external project links | low | mitigate | Only `https?://` links rendered with `target="_blank" rel="noopener noreferrer"` (`project/Detail.vue:10-13,58-66`) | closed |
| T-04-06 | Information Disclosure | profile body on About | high | mitigate | Only PII-filtered profile body rendered; contact solely from allowlisted frontmatter (`content/About.vue:4-7,26-31`; `profile.ts:36-40`) | closed |
| T-04-07 | Tampering | raw HTML in imported bodies | low | accept | Committed, reviewed output of an offline importer from the owner's own export (see Accepted Risks) | closed |
| T-04-08 | Information Disclosure | home contact block | high | mitigate | Only allowlisted profile frontmatter contacts rendered (`home/Intro.vue:13`, `home/Social.vue:27-32`); no phone, no hard-coded contacts | closed |
| T-04-09 | Tampering | contact href schemes | medium | mitigate | Schema restricts `type` to email/linkedin/phone; `safeHref` emits only `mailto:`/`tel:`/`https?:` (`Social.vue:17-25`) | closed |
| T-04-10 | Information Disclosure | generated HTML | high | mitigate | `check-phase4.sh:54-56` identity grep, `:33-35` external-image grep, `pii.test.ts` in suite; independent output grep clean | closed |
| T-04-11 | Denial of Service | deleting still-used components/i18n keys | medium | mitigate | Consumer grep before deletions; typecheck/lint/generate/gate all green (`ff59ee4`) | closed |
| T-04-SC | Tampering | package installs | high | accept | No runtime dependency changes across the phase (`git log` over `package.json`/`pnpm-lock.yaml` empty) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-04-01 | T-04-07 | Raw HTML in imported bodies is committed, reviewed output of an offline importer run over the owner's own Notion export; no untrusted third-party content enters the pipeline | Markus Wagner | 2026-12-07 |
| R-04-02 | T-04-SC | No packages are installed in this phase; the dependency set is unchanged (verified against `package.json`/`pnpm-lock.yaml`) | Markus Wagner | 2026-12-07 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-07 | 12 | 12 | 0 | gsd-security-auditor (ASVS L1, block_on high) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-07
