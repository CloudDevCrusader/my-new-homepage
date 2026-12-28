# AI SDK Guide

This guide documents the Vercel AI SDK usage in the portfolio assistant. It is
intentionally project-specific: the assistant has security, grounding, streaming,
and localization requirements that a generic quickstart does not capture.

## 1. Verified installation

The versions below were read from the installed packages in `node_modules`, not
from the version ranges in `package.json`.

| Package | Installed version | Project use |
| --- | ---: | --- |
| `ai` | 7.1.14 | Server generation, UI message streams, structured output, and chat transport |
| `@ai-sdk/google` | 4.0.145 | Direct Google provider through `createGoogle` |
| `@ai-sdk/vue` | 4.0.204 | Vue `useChat` composable |
| `zod` | 4.6.7 | Request and structured-output schemas |

`npm view ai version` currently reports `7.1.21`, so a newer patch release is
available. This is not a major-version gap. Update deliberately, then rerun the
checks in [Verification](#7-verification-commands); do not upgrade just to make
an API example look newer.

### Version-matched sources

Always check the installed sources before changing an API:

- `node_modules/ai/docs/`
- `node_modules/ai/src/`
- `node_modules/@ai-sdk/google/docs/15-google.mdx`
- `node_modules/@ai-sdk/google/dist/index.d.ts`
- `node_modules/@ai-sdk/vue/src/use-chat.ts`
- `node_modules/@ai-sdk/vue/dist/index.d.ts`

The online documentation is at <https://ai-sdk.dev/docs>. The bundled files are
preferable for implementation work because they match the installed release.
Provider and framework package versions are independent of the `ai` package
version; a `7.x` AI SDK can legitimately use a `4.x` provider package.

## 2. Assistant architecture

The request path is:

1. `app/composables/usePortfolioAssistant.ts` wraps Vue `useChat` with
   `DefaultChatTransport` and sends requests to `/api/assistant`.
2. `nuxt.config.ts` registers that route through the `nitro:config` hook when
   `NUXT_PRIVATE_AI_API_KEY` is present in the build environment.
3. `server/assistant/chat.ts` applies the rate limit and `assistant-beta` feature
   flag, reads the runtime configuration, validates the body, and bounds the
   message history.
4. The handler awaits `convertToModelMessages`, calls `streamText`, filters the
   resulting UI-message chunks, and returns `createUIMessageStreamResponse`.
5. `server/assistant/provider.ts` isolates provider-specific imports and creates
   the model. The browser never imports this file or receives the API key.
6. `server/assistant/generate.ts` is the separate structured-output/evaluation
   path. It uses `generateText` with `Output.object({ schema })` and returns the
   validated `GroundedAnswer`.

Related project files:

| Concern | File |
| --- | --- |
| Request and output schemas | `schemas/assistant.ts` |
| System prompt and corpus grounding | `server/assistant/prompt.ts`, `server/assistant/corpus.generated.ts` |
| Input limits and rate limiting | `server/assistant/guardrails.ts` |
| Citation allowlisting and stream filtering | `server/assistant/citations.ts` |
| Vue chat state and submission | `app/composables/usePortfolioAssistant.ts` |
| Promptfoo evaluation provider | `evals/generate-grounded-answer.ts` |

## 3. Rules for changing the integration

1. **Verify the installed API first.** Do not copy SDK examples from memory or
   from an older major version. Check the bundled docs and declarations for the
   exact installed versions.
2. **Keep credentials server-only.** `NUXT_PRIVATE_AI_API_KEY` must remain in
   server runtime configuration. Never put it in `runtimeConfig.public`, client
   environment variables, source code, logs, or browser requests.
3. **Validate every untrusted input.** Keep the Zod request validation and the
   message bounds in `guardrails.ts`. Do not pass arbitrary client messages
   directly to the model.
4. **Convert messages explicitly.** `UIMessage` and model messages are different
   shapes. In this installation, `convertToModelMessages` is async and must be
   awaited.
5. **Keep the UI stream protocol intact.** Use a UI-message stream between the
   server and `DefaultChatTransport`. Do not substitute a raw text stream or an
   arbitrary JSON response.
6. **Filter model output on the server.** Prompt instructions are not a security
   boundary. Citation allowlisting, PII checks, and other deterministic guards
   must remain server-side.
7. **Preserve stream chunk semantics.** A filter must retain chunk IDs and
   non-text chunks, and must flush buffered text at both part end and stream end.
8. **Validate structured output and handle its errors.** Use the schema from
   `schemas/assistant.ts`; do not accept an unvalidated model object as a
   `GroundedAnswer`.
9. **Bound generation.** Retain explicit output-token, retry, temperature, and
   abort/timeout policies. Re-check provider support when changing models.
10. **Regenerate grounded artifacts deterministically.** After content changes,
    regenerate the corpus and `llms` artifacts through the importer rather than
    editing generated files by hand.
11. **Test behavior, not just types.** Run the assistant unit tests and the
    Promptfoo suite when prompts, schemas, models, or corpus content change.
12. **Preserve the static fallback.** A static GitHub Pages build has no Nitro
    API runtime. Never solve that by exposing a provider key in the browser.

## 4. Request and response contract

### Client to server

The Vue composable configures `DefaultChatTransport` with:

- `api: '/api/assistant'`
- a dynamic `body` function returning `{ locale: locale.value }`
- `sendMessage({ text })` for new user messages

The transport resolves dynamic body values when sending. It also adds its own
request metadata, including `messages` and chat request fields such as `id`,
`trigger`, and `messageId`. The server should validate the fields it needs and
should not accidentally reject harmless transport metadata.

The current server limits are:

- at most 12 normalized messages;
- at most 6,000 characters of total message text;
- at most 500 characters per user message;
- at most 4,000 characters per assistant message;
- roles limited to `user` and `assistant` after normalization;
- locale limited to `en` or `de`.

Legacy `{ role, content }` messages are normalized to AI SDK UI messages with
`parts: [{ type: 'text', text }]` before conversion.

### Server to client

The server uses this pipeline:

```text
streamText
  -> result.toUIMessageStream()
  -> citation filter for text deltas
  -> createUIMessageStreamResponse
  -> DefaultChatTransport / useChat
```

The citation filter operates on `UIMessageChunk` values. It must not discard
chunks other than the text deltas it intentionally transforms. In particular,
it preserves part IDs and flushes pending text before `text-end` and before the
stream closes.

## 5. Pitfalls and troubleshooting

| Pitfall | Why it happens | Prevention / diagnosis |
| --- | --- | --- |
| Old provider import or model example | SDK and provider documentation changes frequently | Check the installed `.d.ts` and provider docs. The installed Google docs use `createGoogle`; the declarations also contain a `createGoogleGenerativeAI` alias, but the documented API should be preferred. |
| Assuming matching major versions | `ai`, provider, and framework packages are versioned independently | Compare each package's own installed version and peer requirements. |
| Missing `await` before model conversion | `convertToModelMessages` is async in this install | Await it and pass the resulting model messages to `streamText`. |
| Mixing message shapes | UI messages contain `parts` and UI metadata; model messages do not | Normalize/validate UI messages, then convert them explicitly. |
| Wrong response protocol | `useChat` with `DefaultChatTransport` expects UI-message chunks, not plain text | Return `createUIMessageStreamResponse` with a UI-message stream. |
| Dropping non-text chunks | Filtering only selected chunk types can break the protocol | Forward all unrelated chunks unchanged and preserve IDs. |
| Citation leaking across chunks | A Markdown link can be split between deltas | Keep the hold-back buffer until a link is complete; flush it at part and stream boundaries. |
| Client-only citation filtering | The browser can receive untrusted output before it is filtered | Filter on the server before the first response byte is sent. |
| Treating Vue chat state as plain values | Vue `useChat` exposes refs | Use `.value` in script code; template refs are auto-unwrapped. |
| Using the wrong chat status name | Some dependency comments are stale | In this install, core `ChatStatus` is `'submitted' \| 'streaming' \| 'ready' \| 'error'`. The Vue declaration comment mentions `generating`, but the core source is authoritative. |
| Assuming structured output is always a plain value | `result.output` is a getter with error behavior | The docs describe `AI_NoObjectGeneratedError` for parse/validation failure and `AI_NoOutputGeneratedError` when output is unavailable. Wrap output access in `try/catch`; an `if (!result.output)` check alone is not complete error handling. |
| Expecting streaming errors to be thrown normally | Streaming errors become part of the stream | Configure server `onError`/stream error handling and handle the client `error` state. |
| Assuming every failure is retried | The installed reference distinguishes `maxRetries` from `streamRetries` | The project sets `maxRetries: 2`; do not assume post-stream failures are retried. If tools are added, audit retries for repeated side effects. |
| Reusing Google thinking options across models | Google options are model-specific | The installed docs use `thinkingBudget` for Gemini 2.5 and `thinkingLevel` for Gemini 3 and later. Verify the selected model before changing provider options. |
| 404 from `/api/assistant` | The route was not registered, or the feature flag is disabled | Check the build-time API-key condition in `nuxt.config.ts` and the `assistant-beta` flag. The flag defaults to `false` and evaluation failures fail closed. |
| 503 from `/api/assistant` | Runtime AI credentials are missing | Check server runtime configuration, not public browser configuration. |
| Assistant works locally but not on static hosting | Static output has no server runtime | Keep the fallback drawer and static `llms` artifacts; do not move the key client-side. |
| Rate limit appears inconsistent across instances | The current limiter uses process-local state | See `docs/KNOWN-ISSUES.md`; a distributed store is needed for a global limit across serverless isolates. |

## 6. Configuration and operations

| Setting | Default / behavior |
| --- | --- |
| `NUXT_PRIVATE_AI_API_KEY` | Server-only credential. When absent, the public assistant-enabled flag is false and the route registration is omitted from the build. |
| `NUXT_PRIVATE_AI_PROVIDER` | `google` |
| `NUXT_PRIVATE_AI_MODEL` | `gemini-2.5-flash`; verify supported model IDs before changing it |
| `assistant-beta` flag | Defaults to `false`; disabled requests receive 404 |
| `FLAGS` or Vercel OIDC | Authentication for the server-side Vercel Flags client |

The route is registered by the `nitro:config` hook, so changing whether the API
key exists may require a rebuild/restart rather than only a runtime environment
change. Verify both the route and the feature flag when troubleshooting.

The current rate limiter allows a burst of 5 requests per minute and 15 requests
per 10-minute sliding window. It is process-local, not a distributed global
limiter.

## 7. Verification commands

Run commands from the repository root.

### Inspect versions

```bash
node -e "for (const p of ['ai', '@ai-sdk/google', '@ai-sdk/vue', 'zod']) console.log(p, require('./node_modules/' + p + '/package.json').version)"
npm view ai version
```

### Check the implementation

```bash
pnpm typecheck
pnpm lint
pnpm exec vitest run tests/assistant
pnpm test
```

### Regenerate content and grounded artifacts

Run the idempotency gate on a committed generated tree, as required by
`scripts/check-idempotent.sh`:

```bash
pnpm import:notion
pnpm check:idempotent
```

### Run the optional evaluation gate

This requires a real API key and may incur provider costs:

```bash
NUXT_PRIVATE_AI_API_KEY=... pnpm exec promptfoo eval \
  -c evals/promptfooconfig.yaml --fail-on-error
```

After any prompt, model, schema, or corpus change, review both deterministic
tests and evaluation results. A typecheck alone does not prove grounding,
citation safety, or localization correctness.
