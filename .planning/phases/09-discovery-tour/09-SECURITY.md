---
phase: "9"
slug: "discovery-tour"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-24"
---

# Phase 9 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Browser `localStorage` -> `parseTourState()` | Client-modifiable browser storage string parsed into tour onboarding state | Versioned tour status and timestamp |
| Feature flag API (`/api/flags`) -> client defaults | Server-evaluated feature flags controlling default-off visibility of discovery tour chrome | Boolean feature-flag state |
| Browser `localStorage` -> `useDiscoveryTour` | Restricted/private-mode storage access inside client-only composable | Versioned tour status and timestamp |
| Feature flag API (`/api/flags`) -> `app/layouts/default.vue` | Server-evaluated feature flags controlling mounting of `TourOverlay` | Boolean feature-flag state |
| i18n locale bundles -> `TourOverlay.vue` template | Localized UI copy rendered inside toast and tour dialog | Static EN/DE tour copy |
| Browser keyboard & DOM focus events -> `TourOverlay` | Global window keydown and focus transitions during active modal state | User keyboard/focus events |
| DOM `ResizeObserver` & timer callbacks -> `TourOverlay` | Asynchronous layout measurement callbacks tied to component lifecycle | Element geometry and lifecycle callbacks |
| Playwright E2E harness -> local static preview (`127.0.0.1:4173`) | Test-only route interception for `/api/flags` and `_payload.json` | Synthetic boolean flags and non-PII storage state |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-09-01 | Tampering | `app/utils/discoveryTour.ts` (`parseTourState`) | medium | mitigate | `try/catch` JSON parsing, plain-object and version checks, allowlisted fields, `Object.prototype.hasOwnProperty`, and fresh literal construction; covered by unit tests | closed |
| T-09-02 | Denial of Service | `app/composables/useDiscoveryTour.ts` (`localStorage` access) | low | mitigate | All storage access gated by `import.meta.client` and `try/catch`, degrading to in-memory state | closed |
| T-09-03 | Tampering | `app/components/tour/Overlay.vue` & `i18n/locales/{en,de}/tour.json` | medium | mitigate | Static localized strings rendered through Vue interpolation and Nuxt UI props; no raw HTML directives | closed |
| T-09-04 | Tampering | `app/components/tour/Trigger.vue` & `app/components/tour/Overlay.vue` | low | mitigate | Static text interpolation, modal-scoped keydown listener, and `previousActiveElement.isConnected` focus guard | closed |
| T-09-05 | Denial of Service | `app/components/tour/Overlay.vue` (observers & timers) | low | mitigate | Observer disconnect, animation-frame cancellation, timer clearing, and listener removal on step change, close, and unmount | closed |
| T-09-06 | Information Disclosure | `tests/e2e/discovery-tour.spec.ts` & `tests/e2e/flag-helpers.ts` | low | accept | Local/CI Playwright harness uses synthetic boolean flags and non-PII browser storage state; accepted risk documented below | closed |
| T-09-SC | Tampering | npm/pnpm package installs | high | mitigate | Zero external packages installed in Phase 9; no Phase 09 commit changes `package.json` or `pnpm-lock.yaml` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| T-09-06 | T-09-06 | Local/CI Playwright route interception uses synthetic boolean feature flags and non-PII browser storage state; zero credentials or user PII involved | Phase 09 plan-time disposition | 2026-12-23 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-24 | 7 | 7 | 0 | Mistral Vibe |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-24

## Security Audit 2026-12-24

| Metric | Count |
|---|---|
| Threats found | 7 |
| Closed | 7 |
| Open | 0 |
