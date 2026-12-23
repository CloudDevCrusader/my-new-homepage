import { track } from '@vercel/analytics'

export type AnalyticsEventName
  = | 'calendly_open'
    | 'cv_download'
    | 'cv_print'
    | 'contact_submit'
    | 'social_click'
    | 'assistant_open'
    | 'tag_filter'

export type AnalyticsEventProps = Record<string, string | number | boolean | null>

/**
 * Safely emit a custom Vercel Web Analytics event in the browser.
 * No-ops during SSR and swallows runtime errors so user flows are never blocked.
 */
export function trackEvent(name: AnalyticsEventName, properties?: AnalyticsEventProps): void {
  if (typeof window === 'undefined')
    return
  try {
    track(name, properties)
  }
  catch {
    // Analytics must never interrupt user interactions.
  }
}
