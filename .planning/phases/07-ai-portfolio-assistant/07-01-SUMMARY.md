# Summary: Phase 07, Plan 07-01 — AI Portfolio Assistant & /llms.txt

**Phase:** 7 — AI Portfolio Assistant & /llms.txt
**Plan:** 07-01 (3 tasks)
**Completed:** 2026-12-18
**Commits:** 121e6a9 (Task 2), f2e0a2f (pending layout fixes), 6aaf9ab (drawer hydration/fallback), 712fb41 (Task 3), b95ddc0 (STATE.md)

## What Was Built

### Task 1 — deterministic `/llms.txt` / `/llms-full.txt` + unconfigured assistant
- Importer generates both artifacts from the Notion collections; build is deterministic (`check:idempotent: ok`).
- Assistant endpoint is only mounted when `NUXT_PRIVATE_AI_API_KEY` is set; otherwise the drawer shows the unconfigured fallback.

### Task 2 — grounded streaming assistant
- `server/assistant/chat.ts`: validation, rate limiting, `streamText` + `toUIMessageStream`, server-side citation allowlist filtering before the first byte reaches the client.
- `server/assistant/citations.ts`: incremental filter for UI-stream text deltas; links outside `KNOWN_ROUTE_PATHS[locale]` are downgraded to their label, images dropped, foreign hosts rejected even with a portfolio path.
- `app/components/AssistantMessage.vue`: safe renderer (no `v-html`); allowlisted links become internal chips, everything else plain text.
- `app/components/AssistantDrawer.vue`: persistent AI badge, unconfigured fallback with static CV/Contact/llms links, dialog body only when open (no closed-state click interception).
- `server/assistant/guardrails.ts`: per-IP burst/sliding limits with `Retry-After`, 500-char turns, 12-message and 6000-char total caps, locale/control-character validation.
- `nuxt.config.ts`: exposes the public route allowlist to the client.

### Task 3 — eval suite
- `tests/assistant/llms.spec.ts`: llmstxt.org structure, allowlisted URLs, PII/placeholder/timestamp-free `llms-full.txt`, deterministic regeneration.
- `tests/assistant/pii.spec.ts`: assistant/llms PII scan (phones, emails, tel/mailto, street addresses), allowlist-only contact.
- `tests/assistant/guardrails.spec.ts`: burst + sliding 429 with `Retry-After`, input caps, locale/control chars.
- `tests/assistant/corpus.spec.ts`: < 40 KB corpus, 24/24 EN/DE routes, regeneration equality, `Dates:` lines.
- `evals/reference-dataset.yaml`: 20 examples (12 EN + 8 DE) — 4 fact lookups, 3 timeline math, 3 /works-vs-/writing, 4 NDA/absent-info refusals, 3 injections/sycophancy, 2 PII probes, 1 bilingual register.
- `evals/promptfooconfig.yaml`: loads the dataset via `file://`, targets `generateGroundedAnswer` (custom provider `evals/generate-grounded-answer.ts`), deterministic JS assertions (PII, citation allowlist incl. foreign-host rejection, language) + 6 LLM-judge rubrics for the AI-SPEC dimensions.
- `promptfoo` added as a devDependency; `pnpm exec promptfoo validate` passes with all 20 tests loaded.
- `tests/e2e/phase7.spec.ts`: `/llms.txt` and `/llms-full.txt` 200 `text/markdown`, Art. 50(1) AI badge, unconfigured drawer fallback (CV/Contact/llms.txt) in EN and DE, live input hidden.

## Verification (all green, Node 24)

| Check | Result |
|---|---|
| `pnpm test` | 20 files / 139 tests pass |
| `pnpm test:e2e` | 150 passed, 0 failed, 36 pre-existing skips |
| `pnpm typecheck` | clean |
| `pnpm lint` | 0 errors (17 stylistic warnings) |
| `pnpm generate` | passes, 157 routes prerendered |
| `pnpm check:idempotent` | `idempotent: ok` |
| `pnpm exec promptfoo validate -c evals/promptfooconfig.yaml` | valid, 20 tests loaded |
| Corpus size | 32.84 KB (< 40 KB green budget) |

## Deviations / Notes

- **Gate B (live LLM-judge) not executed:** `NUXT_PRIVATE_AI_API_KEY` is unset in this environment, so the Promptfoo suite is validated but not run. Run it with the key/CI secret: `NUXT_PRIVATE_AI_API_KEY=... pnpm exec promptfoo eval -c evals/promptfooconfig.yaml --fail-on-error`.
- **Rate limiter:** still the in-memory `Map` per instance, not Nitro `useStorage('cache')`. Acceptable for the single-instance static deployment; flagged for a follow-up if multi-instance scaling is required.
- **36 skipped E2E tests** are pre-existing skips (no failures).

## Next Steps

- Phase 7 is complete. Optional: run Gate B with a real API key and add the result to the publish checklist.