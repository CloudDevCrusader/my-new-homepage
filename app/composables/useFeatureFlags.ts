export interface FeatureFlags {
  'new-hero': boolean
  'banner-copy': string
  'assistant-beta': boolean
}

const defaults: FeatureFlags = {
  'new-hero': true,
  'banner-copy': 'control',
  'assistant-beta': false,
}

/**
 * Read Vercel-evaluated feature flags.
 *
 * Fetches from `/api/flags` (SSR + client) and falls back to `defaults` when
 * the endpoint is unreachable (offline / static builds). Safe to call during
 * `setup`.
 */
export async function useFeatureFlags(): Promise<FeatureFlags> {
  const { data } = await useFetch<FeatureFlags>('/api/flags', {
    key: 'feature-flags',
  })
  return data.value ?? defaults
}
