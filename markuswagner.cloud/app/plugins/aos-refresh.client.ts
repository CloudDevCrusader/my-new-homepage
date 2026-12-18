import AOS from 'aos'

export default defineNuxtPlugin((nuxtApp) => {
  // Re-observe newly rendered sections after client-side navigation.
  nuxtApp.hook('page:finish', () => {
    nextTick(() => AOS.refreshHard())
  })
})
