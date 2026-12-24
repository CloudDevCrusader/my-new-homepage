export interface ShortcutKeyEvent {
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
  key: string
}

export interface ToggleStudioOptions {
  studioRoute: string
  currentPath: string
  isMac?: boolean
  doc?: Pick<Document, 'querySelector' | 'body'>
  dispatch?: (event: Event) => boolean
  navigateToUrl?: (url: string) => void
  navigateBack?: () => void
  hasHistory?: boolean
}

export type ToggleStudioResult = 'toggled-overlay' | 'opened-route' | 'closed-route'

export function isStudioToggleShortcut(event: ShortcutKeyEvent): boolean {
  return (
    event.ctrlKey
    && !event.metaKey
    && !event.altKey
    && !event.shiftKey
    && event.key.toLowerCase() === 'e'
  )
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object')
    return false

  const el = target as { tagName?: string, isContentEditable?: boolean }
  if (el.isContentEditable)
    return true

  const tag = el.tagName?.toUpperCase()
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

export function isStudioOverlayOpen(doc: Pick<Document, 'body'> | undefined = typeof document !== 'undefined' ? document : undefined): boolean {
  return Boolean(doc?.body?.hasAttribute?.('data-studio-active'))
}

export function detectMacPlatform(userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return /mac/i.test(userAgent)
}

/**
 * Toggles Nuxt Studio:
 * - When the `<nuxt-studio>` custom element is mounted (dev mode or authenticated session),
 *   dispatches Studio's built-in `meta_.` shortcut (`Cmd+.` on macOS, `Ctrl+.` elsewhere)
 *   so `defineShortcuts` inside Studio calls its native `ui.toggle()`.
 * - Otherwise (unauthenticated production visitor), navigates to the Studio route
 *   (or back when already on `studioRoute`).
 */
export function toggleNuxtStudio(options: ToggleStudioOptions): ToggleStudioResult {
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined)
  const isMounted = Boolean(doc?.querySelector('nuxt-studio'))

  if (isMounted) {
    const isMac = options.isMac ?? detectMacPlatform()
    const event = new KeyboardEvent('keydown', {
      key: '.',
      code: 'Period',
      metaKey: isMac,
      ctrlKey: !isMac,
      bubbles: true,
      cancelable: true,
    })

    if (options.dispatch) {
      options.dispatch(event)
    }
    else if (doc?.body) {
      doc.body.dispatchEvent(event)
    }
    else if (typeof window !== 'undefined') {
      window.dispatchEvent(event)
    }

    return 'toggled-overlay'
  }

  const normalizedRoute = options.studioRoute.replace(/\/$/, '')
  const normalizedPath = options.currentPath.replace(/\/$/, '')

  if (normalizedPath === normalizedRoute) {
    options.navigateBack?.()
    return 'closed-route'
  }

  const redirectUrl = `${options.studioRoute}?redirect=${encodeURIComponent(options.currentPath || '/')}`
  options.navigateToUrl?.(redirectUrl)
  return 'opened-route'
}
