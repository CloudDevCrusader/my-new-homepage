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
  // Settle above-the-fold `[data-aos]` elements on `page:finish` so entering
  // routes revealed by the Vue page transition do not play a second AOS fade-up.
  enforce: 'pre',
  setup(nuxtApp) {
    const router = useRouter()
    let interactive = false
    let isPopstate = false
    let activeNav: {
      targetScrollY: number
      hasTransition: boolean
      pageFinished: boolean
      transitionFinished: boolean
    } | null = null

    window.addEventListener('popstate', () => {
      isPopstate = true
    })

    nuxtApp.hook('app:mounted', () => {
      interactive = true
    })

    const settleAndRefresh = (targetScrollY: number) => {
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

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          AOS.refreshHard()
        })
      })
    }

    router.beforeEach((to, from) => {
      if (!interactive || to.path === from.path)
        return
      const targetHasHash = Boolean(to.hash)
      const targetScrollY = (!isPopstate && !targetHasHash) ? 0 : window.scrollY
      isPopstate = false
      activeNav = {
        targetScrollY,
        hasTransition: to.meta.pageTransition !== false,
        pageFinished: false,
        transitionFinished: false,
      }
    })

    const clearNav = () => {
      activeNav = null
    }

    router.afterEach((_to, _from, failure) => {
      if (failure)
        clearNav()
    })

    nuxtApp.hook('app:error', clearNav)
    router.onError(clearNav)

    nuxtApp.hook('page:finish', () => {
      if (!activeNav) {
        nextTick(() => AOS.refreshHard())
        return
      }
      activeNav.pageFinished = true
      // With `pageTransition: { mode: 'out-in' }`, `page:finish` can resolve
      // while the outgoing page is still playing its leave transition. Wait for
      // `page:transition:finish` so visible leaving sections are never stripped
      // of `.aos-animate` mid-fade-out.
      if (activeNav.hasTransition && !activeNav.transitionFinished)
        return
      const { targetScrollY } = activeNav
      activeNav = null
      nextTick(() => settleAndRefresh(targetScrollY))
    })

    nuxtApp.hook('page:transition:finish', () => {
      if (!activeNav)
        return
      activeNav.transitionFinished = true
      if (!activeNav.pageFinished)
        return
      const { targetScrollY } = activeNav
      activeNav = null
      nextTick(() => settleAndRefresh(targetScrollY))
    })
  },
})
