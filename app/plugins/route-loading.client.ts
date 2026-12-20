// Client-only route-loading state.
//
// Nuxt 4.7 emits `page:start` from the page Suspense's onPending callback,
// which runs after the route payload has resolved, so it is too late to cover
// a slow navigation. Drive the flag from the vue-router guards instead:
// beforeEach marks the route as loading, afterEach/page:finish/app:error
// clears it. app.vue renders the non-blocking mask from the same useState
// key; the visual layer is aria-hidden/pointer-events-none and a separate
// polite live region outside it carries the announcement.
export default defineNuxtPlugin((nuxtApp) => {
  const loading = useState<boolean>('route-loading', () => false)
  const router = useRouter()
  let interactive = false

  const clear = () => {
    loading.value = false
  }

  nuxtApp.hook('app:mounted', () => {
    interactive = true
  })
  nuxtApp.hook('page:finish', clear)
  nuxtApp.hook('app:error', clear)

  router.beforeEach(() => {
    if (interactive) loading.value = true
  })
  router.afterEach(clear)
  router.onError(clear)
})
