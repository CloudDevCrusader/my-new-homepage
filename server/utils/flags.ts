// Server-side Vercel Flags client for Nuxt 4 / Nitro using @vercel/flags-core.
//
// Usage notes:
// - The client is created once at module scope, without calling `initialize()`.
//   Vercel OIDC tokens are request-scoped, so `evaluate()` / `bulkEvaluate()`
//   must only be called inside Nitro request handlers or SSR code — never
//   during module loading.
// - On Vercel (and locally after `vercel env pull` writes VERCEL_OIDC_TOKEN to
//   .env.local), authentication uses OIDC automatically. Outside Vercel, set
//   the `FLAGS` SDK key environment variable.
// - Purely static builds (e.g. GitHub Pages via `nuxt generate`) have no Nitro
//   runtime; server-evaluated flags apply to Vercel Functions / SSR routes.
import { createClient } from '@vercel/flags-core'
import type { CreateClientOptions, FlagsClient, Value } from '@vercel/flags-core'

/**
 * Evaluation context entities sent to Vercel Flags.
 * Entity and attribute names must match those defined in Vercel Dashboard -> Flags -> Entities.
 */
export interface FlagEntities extends Record<string, unknown> {
  user?: {
    id: string
  }
}

/**
 * Creates a `@vercel/flags-core` client without triggering module-scope network I/O.
 * Uses `process.env.FLAGS` (SDK key) when explicitly set; otherwise relies on
 * Vercel OIDC (request-scoped on Vercel, or `VERCEL_OIDC_TOKEN` from `.env.local`).
 *
 * Streaming is disabled by default because `@vercel/flags-core` retries HTTP 404
 * stream responses in the background (e.g. when Vercel Flags is not yet enabled on
 * the project), logging `Max retry count exceeded`. On Vercel (`VERCEL=1`),
 * header-driven revalidation stays active via `polling: true`. Outside Vercel
 * without an SDK key, polling and metrics are disabled so local dev and static
 * prerenders fall back immediately with no background timers.
 */
export function createFlagsClient(
  options?: CreateClientOptions<FlagEntities>,
  sdkKey: string | undefined = process.env.FLAGS || undefined,
): FlagsClient<FlagEntities> {
  const isVercel = process.env.VERCEL === '1'
  const isPrerender = Boolean(
    (import.meta as { prerender?: boolean }).prerender
    || process.env.NITRO_PRESET === 'github_pages'
    || process.env.NITRO_PRESET === 'github-pages',
  )

  const resolvedOptions: CreateClientOptions<FlagEntities> = {
    stream: false,
    polling: isVercel || Boolean(sdkKey),
    disableMetrics: !isVercel,
    ...(isPrerender ? { buildStep: true } : {}),
    ...options,
  }

  if (sdkKey) {
    return createClient<FlagEntities>(sdkKey, resolvedOptions)
  }
  return createClient<FlagEntities>(resolvedOptions)
}

// Single module-scope client; initialized lazily on the first request-time evaluation.
const defaultClient = createFlagsClient()

/**
 * Returns the shared server-side Vercel Flags client for advanced usage
 * (e.g. inspecting `EvaluationResult.reason` or `variantId`).
 * Call methods on this client only inside Nitro request handlers.
 */
export function getFlagsClient(): FlagsClient<FlagEntities> {
  return defaultClient
}

/**
 * Evaluates a single Vercel Flag inside a Nitro request handler.
 * Always falls back to `defaultValue` when the flag is archived, missing,
 * or evaluation cannot reach Vercel Flags.
 */
export async function evaluateFlag<T extends Value>(
  key: string,
  defaultValue: T,
  entities?: FlagEntities,
  client: FlagsClient<FlagEntities> = defaultClient,
): Promise<T> {
  try {
    const result = await client.evaluate<T>(key, defaultValue, entities)
    return result.value ?? defaultValue
  }
  catch {
    return defaultValue
  }
}

/**
 * Evaluates multiple Vercel Flags in a single `bulkEvaluate` call inside a
 * Nitro request handler, sharing one datafile read across all keys.
 *
 * Pass a map of `{ [flagKey]: defaultValue }`; returns an object with the same
 * keys and resolved values (falling back per-key to its default on error).
 */
export async function evaluateFlags<T extends Record<string, Value>>(
  definitions: T,
  entities?: FlagEntities,
  client: FlagsClient<FlagEntities> = defaultClient,
): Promise<{ [K in keyof T]: T[K] }> {
  const entries = Object.entries(definitions) as [keyof T & string, T[keyof T]][]
  if (entries.length === 0) {
    return {} as { [K in keyof T]: T[K] }
  }

  try {
    const results = await client.bulkEvaluate(
      entries.map(([key, defaultValue]) => ({ key, defaultValue })),
      entities,
    )
    const resolved = {} as { [K in keyof T]: T[K] }
    for (const [key, defaultValue] of entries) {
      const value = results[key]?.value
      resolved[key] = (value ?? defaultValue) as T[typeof key]
    }
    return resolved
  }
  catch {
    return { ...definitions }
  }
}
