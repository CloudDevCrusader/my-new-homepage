import AOS from 'aos'

/** Document-space top offset of an element, unaffected by CSS transforms (matches AOS). */
function documentTop(el: HTMLElement): number {
  let top = 0
  let node: HTMLElement | null = el
  while (node && !Number.isNaN(node.offsetTop)) {
    top += node.offsetTop - (node.tagName !== 'BODY' ? node.scrollTop : 0)
    node = node.offsetParent as HTMLElement | null
  }
  return top
}

export default defineNuxtPlugin({
  name: 'aos-refresh',
  // Register before Nuxt's view-transitions plugin so `page:finish` settles
  // above-the-fold `[data-aos]` elements BEFORE `::view-transition-new(root)`
  // is captured — preventing a second AOS fade-up on top of the route change.
  enforce: 'pre',
  setup(nuxtApp) {
    const router = useRouter()
    let interactive = false
    let isClientNav = false
    let isPopstate = false
    let targetHasHash = false

    window.addEventListener('popstate', () => {
      isPopstate = true
    })

    nuxtApp.hook('app:mounted', () => {
      interactive = true
    })

    router.beforeEach((to, from) => {
      if (!interactive || to.path === from.path)
        return
      isClientNav = true
      targetHasHash = Boolean(to.hash)
    })

    nuxtApp.hook('page:finish', () => {
      if (!isClientNav) {
        nextTick(() => AOS.refreshHard())
        return
      }

      const targetScrollY = (!isPopstate && !targetHasHash) ? 0 : window.scrollY
      isClientNav = false
      isPopstate = false
      targetHasHash = false

      const viewportBottom = targetScrollY + window.innerHeight
      const elements = document.querySelectorAll<HTMLElement>('[data-aos]')

      for (const el of elements) {
        const top = documentTop(el)
        if (top < viewportBottom) {
          el.classList.add('aos-init', 'aos-animate', 'aos-no-transition')
        }
        else {
          el.classList.remove('aos-animate', 'aos-no-transition')
        }
      }

      // Re-index below-the-fold sections after Nuxt's scrollBehavior finishes
      // (router.options runs scrollTo inside page:loading:end -> rAF), so
      // navigating from a scrolled page does not prematurely reveal items below
      // the fold on the new route.
      nuxtApp.hooks.hookOnce('page:loading:end', () => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            AOS.refreshHard()
          })
        })
      })
    })
  },
})
