<script setup lang="ts">
const { t, locale } = useI18n()
const toast = useToast()
const route = useRoute()
const prefersReducedMotion = usePreferredReducedMotion()

const {
  isOpen,
  stepIndex,
  currentStep,
  totalSteps,
  hasPrev,
  isLastStep,
  emptyNoticeCount,
  startTour,
  nextStep,
  prevStep,
  closeTour,
  markDismissed,
  shouldShowInvite,
} = useDiscoveryTour()

const dialogRef = ref<HTMLElement | null>(null)
const inviteToastOpen = ref(false)
const targetRect = ref<TourRect | null>(null)
const cardPosition = ref<TourCardPosition>({
  top: TOUR_VIEWPORT_MARGIN,
  left: TOUR_VIEWPORT_MARGIN,
  placement: 'bottom',
})

// Focus management
const previousActiveElement = ref<HTMLElement | null>(null)

// Live tracking
const resizeObserver = ref<ResizeObserver | null>(null)
const settleTimers = ref<ReturnType<typeof setTimeout>[]>([])
const rafId = ref<number | null>(null)
const scrollRafId = ref<number | null>(null)
let activeTargetEl: Element | null = null

const isReducedMotion = computed(() => prefersReducedMotion.value === 'reduce')

const spotlightStyle = computed(() => {
  if (!targetRect.value) {
    return {
      top: '0px',
      left: '0px',
      width: '0px',
      height: '0px',
      boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
    }
  }

  const pad = TOUR_SPOTLIGHT_PADDING
  return {
    top: `${targetRect.value.top - pad}px`,
    left: `${targetRect.value.left - pad}px`,
    width: `${targetRect.value.width + pad * 2}px`,
    height: `${targetRect.value.height + pad * 2}px`,
    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
  }
})

const dialogStyle = computed(() => ({
  top: `${cardPosition.value.top}px`,
  left: `${cardPosition.value.left}px`,
}))

function buildInviteToastPayload() {
  return {
    'title': t('tour.toast.title'),
    'description': t('tour.toast.description'),
    'icon': 'lucide:compass',
    'color': 'primary' as const,
    'type': 'background' as const,
    'duration': 0,
    'progress': false,
    'actions': [
      {
        label: t('tour.toast.start'),
        color: 'primary' as const,
        variant: 'solid' as const,
        icon: 'lucide:play',
        onClick: async () => {
          markDismissed()
          inviteToastOpen.value = false
          toast.remove(TOUR_INVITE_TOAST_ID)
          // Await toast teardown before opening the tour dialog so the toaster
          // (z-100) never paints behind the opening dialog (z-85) on mobile.
          await nextTick()
          startTour()
        },
      },
      {
        label: t('tour.toast.dismiss'),
        color: 'neutral' as const,
        variant: 'ghost' as const,
        onClick: () => {
          markDismissed()
          inviteToastOpen.value = false
          toast.remove(TOUR_INVITE_TOAST_ID)
        },
      },
    ],
    'onUpdate:open': (open: boolean) => {
      if (!open && !isOpen.value && shouldShowInvite()) {
        inviteToastOpen.value = false
        markDismissed()
      }
    },
  }
}

function clearSettleTimers() {
  settleTimers.value.forEach(timer => clearTimeout(timer))
  settleTimers.value = []
}

function cancelRaf() {
  if (rafId.value !== null) {
    cancelAnimationFrame(rafId.value)
    rafId.value = null
  }
}

function isFixedElement(el: Element): boolean {
  let node: Element | null = el
  while (node && node !== document.documentElement) {
    if (getComputedStyle(node).position === 'fixed') {
      return true
    }
    node = node.parentElement
  }
  return false
}

function onUserScrollAbort() {
  cancelScrollAnimation()
}

function cancelScrollAnimation() {
  if (scrollRafId.value !== null) {
    cancelAnimationFrame(scrollRafId.value)
    scrollRafId.value = null
  }
  if (import.meta.client) {
    window.removeEventListener('wheel', onUserScrollAbort)
    window.removeEventListener('touchstart', onUserScrollAbort)
  }
}

function scrollTargetIntoView(el: Element) {
  cancelScrollAnimation()
  if (isFixedElement(el)) {
    return
  }

  const startY = window.scrollY
  const rect = el.getBoundingClientRect()
  const targetY = computeTourScrollTargetY(
    rect,
    startY,
    window.innerHeight,
    document.documentElement.scrollHeight,
  )
  const delta = targetY - startY
  const duration = computeTourScrollDuration(delta)
  if (duration === 0) {
    return
  }

  if (isReducedMotion.value) {
    window.scrollTo({ top: targetY, behavior: 'instant' })
    return
  }

  window.addEventListener('wheel', onUserScrollAbort, { passive: true, once: true })
  window.addEventListener('touchstart', onUserScrollAbort, { passive: true, once: true })

  const startTime = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration)
    window.scrollTo({
      top: startY + delta * easeInOutCubic(progress),
      behavior: 'instant',
    })
    if (progress < 1) {
      scrollRafId.value = requestAnimationFrame(step)
    }
    else {
      cancelScrollAnimation()
      measureCurrentTarget(false)
      scheduleSettleMeasures()
    }
  }
  scrollRafId.value = requestAnimationFrame(step)
}

function measureCurrentTarget(shouldScroll: boolean) {
  if (!import.meta.client || !isOpen.value || !currentStep.value) {
    return
  }

  const el = document.querySelector(currentStep.value.selector)
  if (!el) {
    cancelRaf()
    targetRect.value = null
    return
  }

  activeTargetEl = el

  if (shouldScroll) {
    scrollTargetIntoView(el)
  }

  // Measure inside requestAnimationFrame for accuracy after scroll
  cancelRaf()
  rafId.value = requestAnimationFrame(() => {
    const rect = el.getBoundingClientRect()
    const nextRect: TourRect = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    }
    targetRect.value = nextRect

    const dialogBox = dialogRef.value?.getBoundingClientRect()
    const fallbackWidth = Math.min(384, window.innerWidth - TOUR_VIEWPORT_MARGIN * 2)
    const cardSize: TourSize = {
      width: dialogBox && dialogBox.width > 0 ? dialogBox.width : fallbackWidth,
      height: dialogBox && dialogBox.height > 0 ? dialogBox.height : 220,
    }
    const viewport: TourViewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    }

    cardPosition.value = computeTourCardPosition(
      nextRect,
      cardSize,
      viewport,
      currentStep.value!.placement,
    )
    rafId.value = null
  })
}

function onViewportChange() {
  measureCurrentTarget(false)
}

function onTargetTransitionEnd() {
  measureCurrentTarget(false)
}

function attachTracking() {
  if (!import.meta.client || !isOpen.value || !currentStep.value) {
    return
  }

  const el = document.querySelector(currentStep.value.selector)
  if (!el) {
    return
  }

  activeTargetEl = el

  // ResizeObserver on the active target (handles LanguageToggle 3s auto-collapse)
  if (resizeObserver.value) {
    resizeObserver.value.disconnect()
  }
  resizeObserver.value = new ResizeObserver(() => {
    measureCurrentTarget(false)
  })
  resizeObserver.value.observe(el)

  // Passive scroll with capture + resize listeners
  window.addEventListener('scroll', onViewportChange, { passive: true, capture: true })
  window.addEventListener('resize', onViewportChange, { passive: true })

  // transitionend on the active target (AOS animations)
  el.addEventListener('transitionend', onTargetTransitionEnd)
}

function cleanupTracking() {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect()
    resizeObserver.value = null
  }
  cancelRaf()
  cancelScrollAnimation()
  clearSettleTimers()
  if (import.meta.client) {
    window.removeEventListener('scroll', onViewportChange, { capture: true })
    window.removeEventListener('resize', onViewportChange)
    // The keydown listener is modal-scoped (attached/removed by the isOpen
    // watcher and onUnmounted), never step-scoped — removing it here would
    // kill keyboard navigation after the first step change.
    if (activeTargetEl) {
      activeTargetEl.removeEventListener('transitionend', onTargetTransitionEnd)
    }
  }
  activeTargetEl = null
}

function scheduleSettleMeasures() {
  clearSettleTimers()
  if (isReducedMotion.value) {
    return
  }
  // AOS fade-up is 600ms; schedule re-measures at 350ms and 700ms
  settleTimers.value.push(setTimeout(() => measureCurrentTarget(false), 350))
  settleTimers.value.push(setTimeout(() => measureCurrentTarget(false), 700))
}

function getFocusableElements(): HTMLElement[] {
  if (!dialogRef.value) {
    return []
  }
  const selector = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  return Array.from(dialogRef.value.querySelectorAll<HTMLElement>(selector))
}

function onKeydown(event: KeyboardEvent) {
  if (!isOpen.value) {
    return
  }

  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      event.stopPropagation()
      closeTour()
      break
    case 'ArrowRight':
      event.preventDefault()
      nextStep()
      break
    case 'ArrowLeft':
      event.preventDefault()
      prevStep()
      break
    case 'Tab': {
      const focusable = getFocusableElements()
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement

      if (event.shiftKey) {
        if (active === first || !dialogRef.value?.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      }
      else {
        if (active === last || !dialogRef.value?.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }
      break
    }
  }
}

function restoreFocus() {
  if (!import.meta.client) {
    return
  }

  nextTick(() => {
    const prev = previousActiveElement.value
    const isToastElement = prev?.closest('[role="alert"], [role="status"], [data-state="closed"], [aria-roledescription="toast"]')
    const isValidTarget = prev
      && prev.isConnected
      && prev !== document.body
      && prev !== document.documentElement
      && !isToastElement

    if (isValidTarget) {
      prev.focus()
    }
    else {
      // Fall back to the replay trigger button
      document.querySelector<HTMLElement>('[data-testid="tour-trigger"]')?.focus()
    }
    previousActiveElement.value = null
  })
}

// Watch isOpen for open/close transitions
watch(isOpen, async (open, wasOpen) => {
  if (open && !wasOpen) {
    // Capture the previously focused element
    previousActiveElement.value = document.activeElement as HTMLElement | null

    // Dismiss the invite toast immediately
    inviteToastOpen.value = false
    toast.remove(TOUR_INVITE_TOAST_ID)
    if (shouldShowInvite()) {
      markDismissed()
    }

    // Attach keyboard listener only while open
    window.addEventListener('keydown', onKeydown)

    // Attach live tracking
    attachTracking()

    // Focus the primary CTA or dialog container
    await nextTick()
    const nextBtn = document.querySelector<HTMLElement>('[data-testid="tour-btn-next"]')
    if (nextBtn) {
      nextBtn.focus()
    }
    else {
      dialogRef.value?.focus()
    }

    // Initial measurement with scroll
    measureCurrentTarget(true)
    await nextTick()
    measureCurrentTarget(false)
    scheduleSettleMeasures()
  }
  else if (!open && wasOpen) {
    if (import.meta.client) {
      window.removeEventListener('keydown', onKeydown)
    }
    cleanupTracking()
    restoreFocus()
  }
})

// Watch step changes for live tracking
watch(currentStep, async (step) => {
  if (!isOpen.value || !step) {
    return
  }
  cleanupTracking()
  attachTracking()
  await nextTick()
  measureCurrentTarget(true)
  await nextTick()
  measureCurrentTarget(false)
  scheduleSettleMeasures()
})

// Reactive zero-step empty-state notification from every entry point
watch(emptyNoticeCount, (count, previous) => {
  if (count > previous) {
    toast.add({
      id: 'discovery-tour-empty',
      title: t('tour.empty.title'),
      description: t('tour.empty.description'),
      icon: 'lucide:info',
      color: 'neutral',
      type: 'background',
    })
  }
})

// Live EN/DE toast locale sync
watch(locale, () => {
  const hasOpenInvite = toast.toasts.value.some(
    item => item.id === TOUR_INVITE_TOAST_ID && item.open !== false,
  )
  if (hasOpenInvite) {
    toast.update(TOUR_INVITE_TOAST_ID, buildInviteToastPayload())
  }
})

// Close tour on route change
watch(() => route.fullPath, () => {
  if (isOpen.value) {
    closeTour()
  }
})

onMounted(() => {
  if (shouldShowInvite() && !window.matchMedia?.('print').matches) {
    inviteToastOpen.value = true
    toast.add({
      id: TOUR_INVITE_TOAST_ID,
      ...buildInviteToastPayload(),
    })
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
  cleanupTracking()
})
</script>

<template>
  <Teleport to="body">
    <template v-if="isOpen && currentStep">
      <div
        data-testid="tour-backdrop"
        aria-hidden="true"
        class="fixed inset-0 z-[80] overflow-hidden print:hidden"
      >
        <div
          data-testid="tour-spotlight"
          class="pointer-events-none fixed rounded-xl ring-2 ring-primary transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0"
          :style="spotlightStyle"
        />
      </div>

      <div
        ref="dialogRef"
        data-testid="tour-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="discovery-tour-title"
        aria-describedby="discovery-tour-description"
        tabindex="-1"
        class="fixed z-[85] w-[min(24rem,calc(100vw-2rem))] print:hidden"
        :style="dialogStyle"
      >
        <UCard
          variant="outline"
          class="shadow-2xl"
          :ui="{ body: 'p-4 space-y-4' }"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 space-y-1">
              <p
                data-testid="tour-step-counter"
                aria-live="polite"
                class="text-xs font-semibold leading-snug text-muted"
              >
                {{ t('tour.controls.step_counter', { current: stepIndex + 1, total: totalSteps }) }}
              </p>
              <h2
                id="discovery-tour-title"
                class="text-base font-semibold leading-tight text-highlighted"
              >
                {{ t(currentStep.titleKey) }}
              </h2>
            </div>

            <UButton
              data-testid="tour-btn-close"
              icon="lucide:x"
              color="neutral"
              variant="ghost"
              size="xs"
              square
              :aria-label="t('tour.controls.close')"
              @click="closeTour()"
            />
          </div>

          <UProgress
            :model-value="stepIndex + 1"
            :max="totalSteps"
            size="xs"
            color="primary"
          />

          <p
            id="discovery-tour-description"
            class="text-sm font-normal leading-normal text-toned"
          >
            {{ t(currentStep.descriptionKey) }}
          </p>

          <!-- Keyboard shortcut hints (desktop only) -->
          <div class="hidden sm:flex items-center gap-4 text-xs font-semibold leading-snug text-muted">
            <span class="flex items-center gap-1">
              <UKbd
                value="arrowleft"
                size="sm"
              />
              <UKbd
                value="arrowright"
                size="sm"
              />
              <span>{{ t('tour.controls.kbd_navigate') }}</span>
            </span>
            <span class="flex items-center gap-1">
              <UKbd
                value="escape"
                size="sm"
              />
              <span>{{ t('tour.controls.kbd_close') }}</span>
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <UButton
              data-testid="tour-btn-skip"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="closeTour()"
            >
              {{ t('tour.controls.skip') }}
            </UButton>

            <div class="flex flex-wrap items-center gap-2">
              <UButton
                v-if="hasPrev"
                data-testid="tour-btn-prev"
                color="neutral"
                variant="subtle"
                size="sm"
                icon="lucide:arrow-left"
                @click="prevStep()"
              >
                {{ t('tour.controls.prev') }}
              </UButton>

              <UButton
                data-testid="tour-btn-next"
                color="primary"
                variant="solid"
                size="sm"
                :trailing-icon="isLastStep ? 'lucide:check' : 'lucide:arrow-right'"
                @click="nextStep()"
              >
                {{ isLastStep ? t('tour.controls.finish') : t('tour.controls.next') }}
              </UButton>
            </div>
          </div>
        </UCard>
      </div>
    </template>
  </Teleport>
</template>
