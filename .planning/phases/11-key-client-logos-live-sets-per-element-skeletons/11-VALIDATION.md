---
phase: "11"
slug: "key-client-logos-live-sets-per-element-skeletons"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-28"
---

# Phase 11 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `5.1.2` (`environment: 'node'`) + Playwright `1.66.0` |
| **Config file** | `vitest.config.ts`, `playwright.config.ts` (`projects: desktop, mobile, reduced-motion, no-js`) |
| **Quick run command** | `pnpm test -- tests/importer/ tests/unit/transitions.test.ts` |
| **Full suite command** | `pnpm import:notion && pnpm check:idempotent && pnpm test && pnpm typecheck && pnpm lint && pnpm generate && pnpm test:e2e` |
| **Estimated runtime** | ~5 seconds (quick) / ~120 seconds (full) |

---

## Sampling Rate

- **After every task commit:** Run `pnpm vitest run tests/importer/ tests/unit/` + `pnpm lint`
- **After every plan wave:** Run `pnpm typecheck && pnpm generate && pnpm exec playwright test tests/e2e/motion.spec.ts tests/e2e/portfolio.spec.ts tests/e2e/phase11.spec.ts`
- **Before `/gsd-verify-work`:** Full suite must be green (`pnpm check:idempotent`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm generate`, `pnpm test:e2e`)
- **Max feedback latency:** 15 seconds (unit/importer feedback loop)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 11-01-01 | 01 | 1 | CLNT-01 | T-11-01 | Path traversal blocked via `resolveAsset()`; all 8 logos retained past pruning and sanitized | unit/importer | `pnpm vitest run tests/importer/profile.test.ts tests/importer/integrity.test.ts tests/importer/schema.test.ts` | Extend existing | ⬜ pending |
| 11-01-02 | 01 | 1 | SOUND-01 | T-11-02, T-11-03 | Strict HTTPS + exact hostname allowlist (`w.soundcloud.com`, `player-widget.mixcloud.com`), `indify.co` dropped, 10-digit ID stays inside URL | unit/importer | `pnpm vitest run tests/importer/profile.test.ts tests/importer/pii.test.ts tests/unit/audio-embeds.test.ts` | ❌ W0 (`tests/unit/audio-embeds.test.ts`) | ⬜ pending |
| 11-02-01 | 02 | 2 | CLNT-01 | T-11-01 | 8 client logos render with `naturalWidth > 0`, proper `alt` text (no filenames), `#ffffff` plates legible across themes, print grid, zero overflow at 375px | e2e | `pnpm exec playwright test tests/e2e/portfolio.spec.ts tests/e2e/phase11.spec.ts` | ❌ W0 (`tests/e2e/phase11.spec.ts`) | ⬜ pending |
| 11-02-02 | 02 | 2 | SOUND-01 | T-11-02, T-11-04 | Zero `<iframe>` and zero third-party network requests before click; single-provider sandboxed iframe on click; unload; no-JS external fallback; `datenschutz` copy | e2e | `pnpm exec playwright test tests/e2e/phase11.spec.ts --project=desktop --project=mobile --project=reduced-motion --project=no-js` | ❌ W0 (`tests/e2e/phase11.spec.ts`) | ⬜ pending |
| 11-03-01 | 03 | 2 | SKEL-01 | — | `[data-route-mask]` removed; inline `<USkeleton>` matches geometry with `aria-busy="true"`, polite `sr-only` status, `motion-reduce:animate-none`, `print:hidden`, no SSG skeleton leak | unit/e2e | `pnpm vitest run tests/unit/transitions.test.ts && pnpm exec playwright test tests/e2e/motion.spec.ts` | ✅ Migrate `tests/e2e/motion.spec.ts` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/unit/audio-embeds.test.ts` — unit tests for embed host allowlist, HTTPS scheme guard, Mixcloud `externalUrl` derivation, `indify.co` exclusion, and EN/DE i18n parity for Phase 11 keys
- [ ] `tests/e2e/phase11.spec.ts` — E2E coverage for Key Client logos (EN/DE, themes, 375px mobile overflow, print) and Live Sets click-to-load facades (zero third-party requests before click, single-provider mount, unload, zero CLS, no-JS fallback, print hiding, `datenschutz` copy)
- [ ] `playwright.config.ts` — include `phase11` in `reduced-motion` and `no-js` `testMatch` regexes
- [ ] Update `tests/importer/profile.test.ts`, `tests/importer/schema.test.ts`, and `tests/e2e/motion.spec.ts` (remove `[data-route-mask]` assertions, verify inline skeletons)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual legibility and aesthetic balance of all 8 client logo plates across all 8 themes (`dracula`, `neo`, `light`, `dark`, 4 Catppuccin) | CLNT-01 | Subjective visual balance & brand aesthetics | Switch through all 8 themes in `ThemePicker.vue` on `/en` and `/de` (desktop + mobile) and confirm uniform plate framing |
| Public client logo NDA/display clearance confirmation | CLNT-01 | Legal/owner authorization (pre-existing Phase 6 `PUBLISH-CHECKLIST.md`) | Owner verifies display permission for all 8 logos before production launch |
| Real audio playback inside clicked SoundCloud/Mixcloud iframes | SOUND-01 | External third-party streaming/region availability | Click `Load SoundCloud player` and `Load Mixcloud player` on `/en`, verify players render and play without console errors |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
