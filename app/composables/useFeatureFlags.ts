import type { ComputedRef } from 'vue'

export interface FeatureFlags {
  'new-hero': boolean
  'banner-copy': string
  'assistant-beta': boolean
  'discovery-tour': boolean
}

const defaults: FeatureFlags = {
  'new-hero': true,
  'banner-copy': 'control',
  'assistant-beta': false,
  'discovery-tour': false,
}

/**
 * Read Vercel-evaluated feature flags as a reactive ComputedRef.
 *
 * Fetches from `/api/flags` (SSR + client) and falls back to `defaults` when
 * the endpoint is unreachable (offline / static builds). Safe to call during
 * `setup`.
 */
export async function useFeatureFlags(): Promise<ComputedRef<FeatureFlags>> {
  const { data } = await useFetch<FeatureFlags>('/api/flags', {
    key: 'feature-flags',
    default: () => ({ ...defaults }),
  })
  return computed<FeatureFlags>(() => ({
    ...defaults,
    ...(data.value ?? {}),
  }))
}
