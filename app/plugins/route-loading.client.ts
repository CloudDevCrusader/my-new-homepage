import { isNavigationFailure, NavigationFailureType } from 'vue-router'

// Client-only route-loading state.
//
// Nuxt 4.7 emits `page:start` from the page Suspense's onPending callback,
// which runs after the route payload has resolved, so it is too late to cover
// a slow navigation. Drive the flag from the vue-router guards instead, with
// two safeguards so the route mask and View Transitions never double-animate:
//
// 1. Wait SHOW_DELAY_MS before showing the mask so fast/prefetched navigations
//    play only the View Transition with no spinner flash.
// 2. When a slow navigation does show the mask, skip the View Transition on
//    `page:view-transition:start` so the old/new snapshots never bake in and
//    cross-fade a second copy of the mask; instead the new page mounts under
//    the mask and reveals once when `page:finish` / `page:loading:end` clears it.
const SHOW_DELAY_MS = 150

export default defineNuxtPlugin((nuxtApp) => {
  const loading = useState<boolean>('route-loading', () => false)
  const router = useRouter()
  let interactive = false
  let navSeq = 0
  let showTimer: ReturnType<typeof setTimeout> | null = null
  let pendingFullPath: string | null = null

  const cancelTimer = () => {
    if (showTimer !== null) {
      clearTimeout(showTimer)
      showTimer = null
    }
  }

  const clear = () => {
    navSeq += 1
    cancelTimer()
    pendingFullPath = null
    loading.value = false
  }

  nuxtApp.hook('app:mounted', () => {
    interactive = true
  })

  nuxtApp.hook('page:view-transition:start', (transition) => {
    cancelTimer()
    if (loading.value) {
      transition.skipTransition()
    }
  })

  nuxtApp.hook('page:finish', clear)
  nuxtApp.hook('page:loading:end', clear)
  nuxtApp.hook('app:error', clear)
  nuxtApp.hook('vue:error', clear)

  router.beforeEach((to, from) => {
    if (!interactive)
      return
    if (to.path === from.path) {
      clear()
      return
    }
    const seq = ++navSeq
    pendingFullPath = to.fullPath
    cancelTimer()
    if (!loading.value) {
      showTimer = setTimeout(() => {
        showTimer = null
        if (seq === navSeq)
          loading.value = true
      }, SHOW_DELAY_MS)
    }
  })

  router.afterEach((to, from, failure) => {
    const isSuperseded = failure
      && isNavigationFailure(failure, NavigationFailureType.cancelled)
      && pendingFullPath !== null
      && pendingFullPath !== to.fullPath
    if (isSuperseded)
      return
    cancelTimer()
    if (failure || to.path === from.path)
      clear()
  })

  router.onError(clear)
})
