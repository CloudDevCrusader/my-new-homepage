# Phase 12: Posts & Real-Time Comments - Context

**Gathered:** 2026-12-28
**Status:** Deferred pending Phase 11 completion (queued for `/gsd-discuss-phase 12` / `/gsd-plan-phase 12`)

<domain>
## Phase Boundary

Phase 12 adds a bilingual Posts section backed by Nuxt Content (`content/{en,de}/posts/`) and a real-time Comments section compatible with Vercel Serverless (persistent store + SSE or managed realtime updates) that degrades gracefully on static GitHub Pages builds, with Zod validation, XSS-safe plain-text rendering, rate limiting, and anti-spam controls. Depends on Phase 11.

</domain>

<decisions>
## Implementation Decisions

### Posts Storage & Routing (POST-01)
- **D-01:** Use Nuxt Content (`content/{en,de}/posts/`) as the Posts source with the shared schema conventions, list and detail routes, tags, SEO/`hreflang`, and EN/DE fallback parity (reusing existing `noindex, follow` fallback semantics). — **Reversibility: reversible**

### Real-Time Comments Architecture (COMM-01)
- **D-02:** Use a Vercel Serverless-compatible persistent store + realtime update channel (SSE or managed realtime service such as Supabase/PartyKit/Upstash — exact provider chosen during Phase 12 discussion/planning), rather than assuming persistent raw WebSocket sockets on Vercel Serverless Functions. — **Reversibility: one-way**
- **D-03:** Degrade gracefully on static GitHub Pages builds (where Nitro server endpoints are absent), showing clear EN/DE unavailable/read-only state with zero broken requests or console errors. — **Reversibility: reversible**

### Security, Validation & Moderation (COMM-02)
- **D-04:** Enforce Zod input validation, plain-text/XSS-safe rendering (no raw `v-html`), server-side rate limiting, honeypot/anti-spam controls, and EN/DE UI feedback on all comment endpoints and forms. — **Reversibility: reversible**

### the agent's Discretion
- Exact database/realtime provider choice (e.g. Neon Postgres + SSE, Supabase Realtime, Upstash Redis + SSE, or PartyKit) — to be confirmed in `/gsd-discuss-phase 12`
- Exact moderation workflow (auto-publish with rate limit vs. pending approval)
- Whether comments are anonymous with display name, or authenticated

### Folded Todos
None.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` Phase 12 — goal, dependencies, success criteria (`POST-01`, `COMM-01`, `COMM-02`)
- `.planning/REQUIREMENTS.md` `POST-01`, `COMM-01`, `COMM-02`
- `nuxt.config.ts` — Vercel / GitHub Pages build configuration and `nitro.prerender`
- `server/api/` — existing Nitro API handler patterns and rate-limiting conventions
- `server/assistant/chat.ts` — existing server validation, rate-limiting, and graceful degradation pattern

</canonical_refs>
