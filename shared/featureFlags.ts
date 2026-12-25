// Build-time feature flags.
//
// These are resolved while `nuxt.config.ts` loads, so a disabled flag removes the
// feature from the build entirely (no module, routes, server handlers or client code).
// Runtime-toggleable flags live in Vercel Flags (see `server/api/flags.get.ts`).

type Env = Record<string, string | undefined>

const TRUTHY = new Set(['1', 'true', 'on', 'yes'])
const FALSY = new Set(['0', 'false', 'off', 'no'])

/**
 * Whether Nuxt Studio (`nuxt-studio` module, `/_studio` route, editor shortcut) is built in.
 *
 * Resolution order:
 * 1. GitHub Pages static builds: always off (Studio needs a server runtime).
 * 2. `FEATURE_NUXT_STUDIO` explicit override (`true`/`false`, `1`/`0`, `on`/`off`, `yes`/`no`).
 * 3. Default per environment: enabled in development, disabled in production
 *    (Vercel `VERCEL_ENV`, otherwise `NODE_ENV`).
 */
export function isNuxtStudioEnabled(env: Env = process.env): boolean {
  if (env.NITRO_PRESET === 'github_pages' || env.NITRO_PRESET === 'github-pages')
    return false

  const override = env.FEATURE_NUXT_STUDIO?.trim().toLowerCase()
  if (override && TRUTHY.has(override))
    return true
  if (override && FALSY.has(override))
    return false

  if (env.VERCEL_ENV)
    return env.VERCEL_ENV === 'development'

  return env.NODE_ENV !== 'production'
}
