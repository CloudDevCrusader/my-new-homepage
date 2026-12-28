// Pure audio embed allowlist and URL parsing helper (zero Nuxt dependencies).
// Shared across the offline importer, Vitest unit tests, and runtime Live Sets UI.

export type AudioEmbedProvider = 'soundcloud' | 'mixcloud'

export interface AudioEmbed {
  id: string
  provider: AudioEmbedProvider
  title?: string
  embedUrl: string
  externalUrl: string
}

export const ALLOWED_AUDIO_EMBED_HOSTS: ReadonlyMap<string, AudioEmbedProvider> = new Map([
  ['w.soundcloud.com', 'soundcloud'],
  ['player-widget.mixcloud.com', 'mixcloud'],
])

/**
 * Return true only for valid HTTPS URLs whose exact lowercase hostname is allowlisted.
 * Rejects http:, javascript:, data:, vbscript:, protocol-relative //, and substring spoofs.
 */
export function isAllowedAudioEmbedUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('//'))
    return false

  try {
    const url = new URL(trimmed)
    return url.protocol === 'https:' && ALLOWED_AUDIO_EMBED_HOSTS.has(url.hostname.toLowerCase())
  }
  catch {
    return false
  }
}

/**
 * Return true only for valid HTTPS external URLs.
 */
export function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('//'))
    return false

  try {
    const url = new URL(trimmed)
    return url.protocol === 'https:'
  }
  catch {
    return false
  }
}

/**
 * Validate and normalize an allowlisted SoundCloud or Mixcloud embed URL.
 * Returns null for any non-HTTPS scheme, disallowed host, or malformed feed parameter.
 */
export function parseAudioEmbed(rawUrl: string): AudioEmbed | null {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.startsWith('//'))
    return null

  let url: URL
  try {
    url = new URL(trimmed)
  }
  catch {
    return null
  }

  if (url.protocol !== 'https:')
    return null

  const provider = ALLOWED_AUDIO_EMBED_HOSTS.get(url.hostname.toLowerCase())
  if (!provider)
    return null

  if (provider === 'mixcloud') {
    const feed = url.searchParams.get('feed') ?? ''
    if (!feed.startsWith('/'))
      return null

    const handle = feed.replace(/^\/+|\/+$/g, '') || 'diox_dj'
    const slugHandle = handle
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'diox-dj'

    return {
      id: `mixcloud-${slugHandle}`,
      provider: 'mixcloud',
      title: 'Mixcloud Live Sets',
      embedUrl: url.toString(),
      externalUrl: `https://www.mixcloud.com/${handle}/`,
    }
  }

  // Non-numeric slug id keeps the SoundCloud playlist ID strictly inside HTTPS URLs (PII scanner).
  return {
    id: 'soundcloud-playlist',
    provider: 'soundcloud',
    title: 'SoundCloud Playlist',
    embedUrl: url.toString(),
    externalUrl: url.toString(),
  }
}

/**
 * Runtime guard for audio embeds before rendering any iframe or external link.
 */
export function resolveSafeAudioEmbed(embed: AudioEmbed): (AudioEmbed & { externalUrl: string }) | null {
  if (!isAllowedAudioEmbedUrl(embed.embedUrl) || !isSafeExternalHttpsUrl(embed.externalUrl))
    return null

  return {
    ...embed,
    externalUrl: embed.externalUrl,
  }
}

/**
 * Human-readable display label for an allowlisted audio provider.
 */
export function audioProviderLabel(provider: AudioEmbedProvider): string {
  return provider === 'soundcloud' ? 'SoundCloud' : 'Mixcloud'
}
