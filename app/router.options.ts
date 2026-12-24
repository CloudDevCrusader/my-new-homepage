import type { RouterConfig } from '@nuxt/schema'
import { START_LOCATION } from 'vue-router'

const NAVBAR_OFFSET = 96

function preferredScrollBehavior(): ScrollBehavior {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return 'auto'
  return 'smooth'
}

function offsetFor(el: HTMLElement): number {
  const elMargin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  const docPadding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  return Math.max(NAVBAR_OFFSET, elMargin + docPadding)
}

function findFragmentTarget(hash: string): HTMLElement | null {
  const raw = hash.replace(/^#!?/, '')
  if (!raw)
    return null

  let targetId = raw
  try {
    targetId = decodeURIComponent(raw)
  }
  catch {
    targetId = raw
  }

  const direct = document.getElementById(targetId)
  if (direct)
    return direct

  const containers = Array.from(document.querySelectorAll<HTMLElement>('[id]'))
    .filter(el => el.id && targetId.startsWith(`${el.id}-`))
    .sort((a, b) => b.id.length - a.id.length)

  for (const container of containers) {
    const subId = targetId.slice(container.id.length + 1)
    if (subId) {
      const nested = Array.from(container.querySelectorAll<HTMLElement>('[id]'))
        .find(el => el.id === subId)
      if (nested)
        return nested
    }
    return container
  }

  return null
}

function resolveHashPosition(hash: string, behavior: ScrollBehavior) {
  const target = findFragmentTarget(hash)
  if (!target)
    return false as const
  return {
    el: target,
    top: offsetFor(target),
    behavior,
  }
}

export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    if (import.meta.server)
      return false

    const nuxtApp = useNuxtApp()
    const router = useRouter()

    if (from === START_LOCATION && !savedPosition && !to.hash)
      return false

    if (to.path.replace(/\/$/, '') === from.path.replace(/\/$/, '')) {
      if (from.hash && !to.hash)
        return savedPosition ?? { left: 0, top: 0 }

      if (to.hash) {
        return new Promise((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve(resolveHashPosition(to.hash, preferredScrollBehavior()))
            })
          })
        })
      }

      return false
    }

    const scrollToTop = to.meta.scrollToTop
    const shouldScroll = typeof scrollToTop === 'function' ? scrollToTop(to, from) : scrollToTop
    if (shouldScroll === false)
      return false

    if (from === START_LOCATION) {
      if (savedPosition)
        return savedPosition
      if (to.hash) {
        return new Promise((resolve) => {
          requestAnimationFrame(() => {
            resolve(resolveHashPosition(to.hash, preferredScrollBehavior()))
          })
        })
      }
      return false
    }

    return new Promise((resolve) => {
      const doScroll = () => {
        requestAnimationFrame(() => {
          if (router.currentRoute.value.fullPath !== to.fullPath) {
            resolve(false)
            return
          }
          if (savedPosition) {
            resolve(savedPosition)
            return
          }
          if (to.hash) {
            resolve(resolveHashPosition(to.hash, preferredScrollBehavior()))
            return
          }
          resolve({ left: 0, top: 0 })
        })
      }

      nuxtApp.hooks.hookOnce('page:loading:end', () => {
        const transitionPromise = (nuxtApp as unknown as Record<string, Promise<void> | undefined>)['~transitionPromise']
        if (transitionPromise)
          transitionPromise.then(doScroll)
        else
          doScroll()
      })
    })
  },
}
