import { eventHandler } from 'h3'
import { evaluateFlags } from '../utils/flags'

/**
 * Vercel Feature Flags exposed to the client.
 *
 * Evaluated server-side on every request (Vercel Functions / SSR) via
 * `@vercel/flags-core`. Falls back to the defaults below when flags cannot be
 * reached (offline, static builds, missing SDK key/OIDC token).
 *
 * Toggle flags in Vercel Dashboard -> Flags. Flag keys must match entities
 * defined there.
 */
export default eventHandler(async () => {
  return evaluateFlags({
    'new-hero': true,
    'banner-copy': 'control',
    'assistant-beta': false,
    'discovery-tour': false,
  })
})
