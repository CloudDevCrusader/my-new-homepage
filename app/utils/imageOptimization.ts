import { stripControlAndSpace } from './useString'

/**
 * Validate and normalize a local image path.
 * Rejects empty strings, external HTTP(S) URLs, protocol-relative URLs,
 * and dangerous or arbitrary URI schemes (even when obfuscated with whitespace/control chars).
 */
export function sanitizeLocalImageSrc(rawSrc?: string): string | undefined {
  const raw = rawSrc?.trim() ?? ''
  if (!raw)
    return undefined

  const normalized = stripControlAndSpace(raw)
  if (!normalized)
    return undefined

  if (/^https?:\/\//i.test(normalized) || raw.startsWith('//') || normalized.startsWith('//'))
    return undefined

  if (/^(?:javascript|vbscript|data|file):/i.test(normalized) || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized))
    return undefined

  return raw
}

/**
 * Determine whether a local image path is a raster format suitable for IPX optimization.
 * Excludes SVGs (vector) and GIFs (potentially animated), as well as non-root-relative paths.
 */
export function isOptimizableRasterImage(src: string): boolean {
  if (!src.startsWith('/') || src.startsWith('//'))
    return false

  const pathname = src.split(/[?#]/)[0] ?? ''
  return /\.(?:jpe?g|png|webp|avif)$/i.test(pathname)
}
