import type { Directive, DirectiveBinding } from 'vue'

interface RevealOptions {
  /** Delay in milliseconds applied before the transition starts. */
  delay?: number
  /** IntersectionObserver threshold (0..1). Defaults to 0.15. */
  threshold?: number
}

type RevealValue = RevealOptions | number

const pendingClass = 'reveal--pending'
const shownClass = 'reveal--in'
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

function resolveOptions(value: RevealValue | undefined): RevealOptions {
  if (typeof value === 'number')
    return { delay: value }

  return value ?? {}
}

function resolveDelay(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

function resolveThreshold(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
    ? value
    : 0.15
}

/**
 * Progressive-enhancement scroll reveal.
 *
 * The element is visible in the server-rendered HTML and before this directive runs. On the
 * client, the first IntersectionObserver callback decides the state: an element that is
 * already in view is shown immediately, and only an element proven to be below the fold gets
 * `reveal--pending` (opacity 0 + translateY) so above-the-fold content never flashes.
 * Reduced-motion users never observe the element and content stays visible.
 */
export const vReveal: Directive<HTMLElement, RevealValue> = {
  mounted(el, binding: DirectiveBinding<RevealValue>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return

    const options = resolveOptions(binding.value)
    const delay = resolveDelay(options.delay)
    const threshold = resolveThreshold(options.threshold)

    el.style.setProperty('--reveal-delay', `${delay}ms`)

    const show = () => {
      el.classList.remove(pendingClass)
      el.classList.add(shownClass)
      observers.get(el)?.disconnect()
      observers.delete(el)
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (!entry)
        return

      if (entry.isIntersecting) {
        show()
        return
      }

      // Below the fold: hide only now that the observer has proven it, never in SSR HTML.
      if (!el.classList.contains(pendingClass))
        el.classList.add(pendingClass)
    }, { threshold, rootMargin: '0px 0px -10% 0px' })

    observers.set(el, observer)
    observer.observe(el)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
    observers.delete(el)
  },
}

export default vReveal
