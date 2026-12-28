# Phase 12: Posts & Real-Time Comments - Context

**Gathered:** 2026-12-28
**Status:** Context locked for Phase 12 planning

<domain>
## Phase Boundary

Phase 12 adds a bilingual Posts section backed by Nuxt Content (`content/{en,de}/posts/`) and a real-time Comments section compatible with Vercel Serverless (persistent store + SSE or managed realtime updates) that degrades gracefully on static GitHub Pages builds, with Zod validation, XSS-safe plain-text rendering, rate limiting, and anti-spam controls. Depends on Phase 11.

</domain>

<decisions>
## Implementation Decisions

### Posts Storage & Routing (POST-01)
- **D-01:** Use Nuxt Content (`content/{en,de}/posts/`) as the Posts source with the shared schema conventions, list and detail routes, tags, SEO/`hreflang`, and EN/DE fallback parity (reusing existing `noindex, follow` fallback semantics). — **Reversibility: reversible**

### Real-Time Comments Architecture (COMM-01)
- **D-02:** Use **Upstash Redis (`@upstash/redis` HTTP/REST) + Nitro SSE** as the Vercel Serverless-compatible persistent store and realtime update channel — lightweight HTTP/REST client, zero DB migrations, native Vercel Marketplace integration, shared rate-limiting + SSE live updates, degrading gracefully when Upstash env vars are unset or on static GitHub Pages builds (never assuming persistent raw WebSocket sockets on Vercel Serverless Functions). — **Reversibility: one-way**
- **D-03:** Degrade gracefully on static GitHub Pages builds (where Nitro server endpoints are absent), showing clear EN/DE unavailable/read-only state with zero broken requests or console errors. — **Reversibility: reversible**

### Security, Validation & Moderation (COMM-02)
- **D-04:** Enforce Zod input validation, plain-text/XSS-safe rendering (no raw `v-html`), server-side rate limiting, honeypot/anti-spam controls, and EN/DE UI feedback on all comment endpoints and forms. — **Reversibility: reversible**
- **D-05:** **Auto-publish moderation** — comments go live immediately for real-time UX after passing Zod validation, server-side rate limiting, honeypot, and profanity/link guardrails. — **Reversibility: reversible**
- **D-06:** **Anonymous with required display name** — no login friction, plain-text only, IP-hashed rate limiting (GDPR-safe; no raw IPs persisted). — **Reversibility: reversible**

### the agent's Discretion
- Exact Upstash Redis key schema, TTL/retention policy, and SSE polling/heartbeat interval compatible with Vercel Serverless fluid compute limits
- Exact profanity/link guardrail rules and rate-limit thresholds
- Visual layout/component composition of Posts list, Post detail, and Comments section matching existing portfolio design tokens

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
