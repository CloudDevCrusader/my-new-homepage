export function useDiscoveryTour() {
  const isOpen = useState<boolean>('discovery-tour-open', () => false)
  const activeSteps = useState<TourStepDefinition[]>('discovery-tour-steps', () => [])
  const stepIndex = useState<number>('discovery-tour-index', () => 0)
  const emptyNoticeCount = useState<number>('discovery-tour-empty-count', () => 0)
  const memoryStatus = useState<TourPersistedStatus | null>('discovery-tour-memory-status', () => null)

  const totalSteps = computed(() => activeSteps.value.length)
  const currentStep = computed<TourStepDefinition | null>(() => activeSteps.value[stepIndex.value] ?? null)
  const hasPrev = computed(() => stepIndex.value > 0)
  const isLastStep = computed(() => totalSteps.value > 0 && stepIndex.value >= totalSteps.value - 1)

  function readRawState(): string | null {
    if (!import.meta.client) {
      return null
    }
    try {
      return localStorage.getItem(TOUR_STORAGE_KEY)
    }
    catch {
      // Degrade cleanly to in-memory state when storage is restricted.
      return null
    }
  }

  function persistStatus(status: TourPersistedStatus): void {
    memoryStatus.value = status
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, serializeTourState(status))
    }
    catch {
      // Ignore storage write errors (e.g. private browsing restrictions).
    }
  }

  function isPersisted(): boolean {
    if (memoryStatus.value !== null) {
      return true
    }
    return parseTourState(readRawState()) !== null
  }

  function shouldShowInvite(): boolean {
    if (!import.meta.client) {
      return false
    }
    if (memoryStatus.value !== null) {
      return false
    }
    return shouldShowTourInvite(readRawState())
  }

  function markDismissed(): void {
    persistStatus('dismissed')
  }

  function resolveDomSteps(): TourStepDefinition[] {
    if (!import.meta.client) {
      return []
    }
    return resolveMountedSteps(DISCOVERY_TOUR_STEPS, (selector) => {
      const el = document.querySelector(selector)
      if (!el) {
        return null
      }
      const style = window.getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') {
        return null
      }
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        return null
      }
      return {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      }
    })
  }

  function startTour(): boolean {
    const steps = resolveDomSteps()
    if (steps.length === 0) {
      emptyNoticeCount.value += 1
      isOpen.value = false
      return false
    }
    activeSteps.value = steps
    stepIndex.value = 0
    isOpen.value = true
    return true
  }

  function completeTour(): void {
    isOpen.value = false
    persistStatus('completed')
  }

  function closeTour(): void {
    isOpen.value = false
    if (!isPersisted()) {
      persistStatus('dismissed')
    }
  }

  function nextStep(): void {
    if (!isOpen.value) {
      return
    }
    if (stepIndex.value >= activeSteps.value.length - 1) {
      completeTour()
      return
    }
    stepIndex.value += 1
  }

  function prevStep(): void {
    if (!isOpen.value) {
      return
    }
    stepIndex.value = Math.max(0, stepIndex.value - 1)
  }

  return {
    isOpen: readonly(isOpen),
    activeSteps: readonly(activeSteps),
    stepIndex: readonly(stepIndex),
    currentStep,
    totalSteps,
    hasPrev,
    isLastStep,
    emptyNoticeCount: readonly(emptyNoticeCount),
    startTour,
    nextStep,
    prevStep,
    closeTour,
    completeTour,
    markDismissed,
    shouldShowInvite,
  }
}
