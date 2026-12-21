import { joinURL } from 'ufo'

export function prefixBaseUrl(path: string, baseURL = '/'): string {
  if (!path.startsWith('/') || path.startsWith('//'))
    return path

  const trimmedBase = baseURL.trim()
  if (!trimmedBase || trimmedBase === '/')
    return path

  const withLeadingSlash = trimmedBase.startsWith('/') ? trimmedBase : `/${trimmedBase}`
  const normalizedBase = withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`

  if (path === normalizedBase.slice(0, -1) || path.startsWith(normalizedBase))
    return path

  return joinURL(normalizedBase, path)
}

export function useAssetPath() {
  const baseURL = useRuntimeConfig().app.baseURL || '/'
  return (path: string) => prefixBaseUrl(path, baseURL)
}
