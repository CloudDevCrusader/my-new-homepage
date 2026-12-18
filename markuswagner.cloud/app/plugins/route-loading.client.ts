// Client-only route-loading state.
//
// Nuxt 4.7.0 exposes no beforeNavigate/afterNavigate navigation hooks, so the
// shared flag is driven by the page lifecycle app hooks: page:start marks the
// route as loading and page:finish (or app:error) clears it. app.vue renders
// the non-blocking mask from the same useState key; the visual layer is
// aria-hidden/pointer-events-none and a separate polite live region outside it
// carries the announcement.
export default defineNuxtPlugin((nuxtApp) => {
  const loading = useState<boolean>('route-loading', () => false)

  nuxtApp.hook('page:start', () => {
    loading.value = true
  })

  nuxtApp.hook('page:finish', () => {
    loading.value = false
  })

  nuxtApp.hook('app:error', () => {
    loading.value = false
  })
})
