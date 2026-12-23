import { classifyClientError, createErrorDeduplicator, type ErrorSource } from '~/utils/errorHandling'

const FALLBACK_COPY = {
  title: 'Something went wrong',
  fatal_title: 'A critical error occurred',
  chunk_title: 'App update available',
  default_message: 'An unexpected error occurred. Please try again.',
  fatal_message: 'The page encountered a fatal issue and may not work properly until reloaded.',
  chunk_message: 'A required resource failed to load. Reload the page to get the latest version.',
  reload: 'Reload page',
} as const

type ErrorCopyKey = keyof typeof FALLBACK_COPY

export default defineNuxtPlugin((nuxtApp) => {
  const toast = useToast()
  const router = useRouter()
  const dedupe = createErrorDeduplicator(2000)
  let reporting = false

  function resolveCopy(key: ErrorCopyKey): string {
    const fullKey = `global.errors.${key}`
    try {
      const i18n = nuxtApp.$i18n as { t?: (k: string) => string } | undefined
      const translated = i18n?.t?.(fullKey)
      if (typeof translated === 'string' && translated && translated !== fullKey) {
        return translated
      }
    }
    catch {
      // Fall back to static English copy if i18n is not ready during an early failure.
    }
    return FALLBACK_COPY[key]
  }

  function reportError(err: unknown, source: ErrorSource) {
    if (reporting)
      return

    const classified = classifyClientError(err, source)
    if (classified.kind === 'ignore')
      return
    if (!dedupe.shouldReport(classified.key))
      return

    reporting = true
    try {
      if (classified.kind === 'fatal') {
        const title = classified.isChunkError
          ? resolveCopy('chunk_title')
          : resolveCopy('fatal_title')
        const description = classified.isChunkError
          ? resolveCopy('chunk_message')
          : (classified.message || resolveCopy('fatal_message'))

        toast.add({
          id: 'fatal-app-error',
          title,
          description,
          color: 'error',
          icon: 'lucide:octagon-alert',
          duration: 0,
          actions: [
            {
              label: resolveCopy('reload'),
              icon: 'lucide:rotate-cw',
              color: 'error',
              variant: 'soft',
              onClick: () => {
                window.location.reload()
              },
            },
          ],
        })
      }
      else {
        toast.add({
          title: resolveCopy('title'),
          description: classified.message || resolveCopy('default_message'),
          color: 'error',
          icon: 'lucide:alert-circle',
        })
      }
    }
    catch (toastError) {
      console.error('[error-handler] Failed to display error toast:', toastError)
    }
    finally {
      reporting = false
    }
  }

  nuxtApp.hook('vue:error', (err) => {
    reportError(err, 'vue')
  })

  nuxtApp.hook('app:error', (err) => {
    reportError(err, 'app')
  })

  nuxtApp.hook('app:chunkError', ({ error }) => {
    reportError(error, 'chunk')
  })

  router.onError((err) => {
    reportError(err, 'router')
  })

  window.addEventListener('unhandledrejection', (event) => {
    reportError(event.reason, 'rejection')
  })
})
