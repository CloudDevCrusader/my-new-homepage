export const TOUR_STORAGE_KEY = 'portfolio-discovery-tour'
export const TOUR_INVITE_TOAST_ID = 'discovery-tour-invite'
export const TOUR_VERSION = 1
export const TOUR_SPOTLIGHT_PADDING = 8
export const TOUR_CARD_GAP = 16
export const TOUR_VIEWPORT_MARGIN = 16
export const TOUR_SCROLL_MIN_DURATION_MS = 500
export const TOUR_SCROLL_MAX_DURATION_MS = 1000
export const TOUR_SCROLL_MS_PER_PX = 0.8
export const TOUR_SCROLL_TALL_TOP_OFFSET = 96

export type TourPersistedStatus = 'dismissed' | 'completed'

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export type TourStepId
  = | 'navigation'
    | 'theme'
    | 'language'
    | 'projects'
    | 'calendly'
    | 'assistant'

export interface TourPersistedState {
  version: typeof TOUR_VERSION
  status: TourPersistedStatus
  updatedAt: string
}

export interface TourStepDefinition {
  id: TourStepId
  selector: string
  titleKey: string
  descriptionKey: string
  placement: TourPlacement
}

export interface TourRect {
  top: number
  left: number
  width: number
  height: number
}

export interface TourSize {
  width: number
  height: number
}

export interface TourViewport {
  width: number
  height: number
}

export interface TourCardPosition {
  top: number
  left: number
  placement: TourPlacement
}

export const DISCOVERY_TOUR_STEPS: readonly TourStepDefinition[] = [
  {
    id: 'navigation',
    selector: 'nav[aria-label="Primary"]',
    titleKey: 'tour.steps.navigation.title',
    descriptionKey: 'tour.steps.navigation.description',
    placement: 'bottom',
  },
  {
    id: 'theme',
    selector: '[data-testid="theme-picker-trigger"]',
    titleKey: 'tour.steps.theme.title',
    descriptionKey: 'tour.steps.theme.description',
    placement: 'bottom',
  },
  {
    id: 'language',
    selector: '[data-testid="language-toggle"]',
    titleKey: 'tour.steps.language.title',
    descriptionKey: 'tour.steps.language.description',
    placement: 'bottom',
  },
  {
    id: 'projects',
    selector: '[data-aos-id="projects"]',
    titleKey: 'tour.steps.projects.title',
    descriptionKey: 'tour.steps.projects.description',
    placement: 'top',
  },
  {
    id: 'calendly',
    selector: '[data-testid="calendly-fab"]',
    titleKey: 'tour.steps.calendly.title',
    descriptionKey: 'tour.steps.calendly.description',
    placement: 'top',
  },
  {
    id: 'assistant',
    selector: '[data-testid="assistant-trigger"]',
    titleKey: 'tour.steps.assistant.title',
    descriptionKey: 'tour.steps.assistant.description',
    placement: 'top',
  },
] as const

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key)
}

export function parseTourState(raw: string | null): TourPersistedState | null {
  if (!raw) {
    return null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  }
  catch {
    return null
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null
  }

  const record = parsed as Record<string, unknown>
  if (!hasOwn(record, 'version') || record.version !== TOUR_VERSION) {
    return null
  }

  const status = hasOwn(record, 'status') ? record.status : undefined
  if (status !== 'dismissed' && status !== 'completed') {
    return null
  }

  const updatedAt = hasOwn(record, 'updatedAt') ? record.updatedAt : undefined
  if (typeof updatedAt !== 'string' || updatedAt.length === 0) {
    return null
  }

  return {
    version: TOUR_VERSION,
    status,
    updatedAt,
  }
}

export function serializeTourState(status: TourPersistedStatus, now: Date = new Date()): string {
  const payload: TourPersistedState = {
    version: TOUR_VERSION,
    status,
    updatedAt: now.toISOString(),
  }
  return JSON.stringify(payload)
}

export function shouldShowTourInvite(raw: string | null): boolean {
  return parseTourState(raw) === null
}

export function resolveMountedSteps(
  steps: readonly TourStepDefinition[],
  lookup: (selector: string) => TourRect | null,
): TourStepDefinition[] {
  return steps.filter((step) => {
    const rect = lookup(step.selector)
    return rect !== null && rect.width > 0 && rect.height > 0
  })
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

export function easeInOutCubic(t: number): number {
  const clamped = clamp(t, 0, 1)
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - ((-2 * clamped + 2) ** 3) / 2
}

export function computeTourScrollDuration(distancePx: number): number {
  const absDistance = Math.abs(distancePx)
  if (absDistance < 2) {
    return 0
  }
  return Math.round(clamp(
    absDistance * TOUR_SCROLL_MS_PER_PX,
    TOUR_SCROLL_MIN_DURATION_MS,
    TOUR_SCROLL_MAX_DURATION_MS,
  ))
}

export function computeTourScrollTargetY(
  rect: Pick<TourRect, 'top' | 'height'>,
  currentScrollY: number,
  viewportHeight: number,
  documentHeight: number,
): number {
  const desired = rect.height >= viewportHeight - 128
    ? currentScrollY + rect.top - TOUR_SCROLL_TALL_TOP_OFFSET
    : currentScrollY + rect.top - (viewportHeight - rect.height) / 2
  const maxScrollY = Math.max(0, documentHeight - viewportHeight)
  return clamp(desired, 0, maxScrollY)
}

export function computeTourCardPosition(
  targetRect: TourRect,
  cardSize: TourSize,
  viewport: TourViewport,
  preferredPlacement: TourPlacement,
  options?: { gap?: number, margin?: number },
): TourCardPosition {
  const gap = options?.gap ?? TOUR_CARD_GAP
  const margin = options?.margin ?? TOUR_VIEWPORT_MARGIN

  const maxLeft = Math.max(margin, viewport.width - cardSize.width - margin)
  const maxTop = Math.max(margin, viewport.height - cardSize.height - margin)

  const targetBottom = targetRect.top + targetRect.height
  const targetRight = targetRect.left + targetRect.width
  const targetCenterX = targetRect.left + targetRect.width / 2
  const targetCenterY = targetRect.top + targetRect.height / 2

  const centeredLeft = clamp(targetCenterX - cardSize.width / 2, margin, maxLeft)
  const centeredTop = clamp(targetCenterY - cardSize.height / 2, margin, maxTop)

  const bottomTop = targetBottom + gap
  const bottomFits = bottomTop >= margin && bottomTop + cardSize.height <= viewport.height - margin

  const topTop = targetRect.top - cardSize.height - gap
  const topFits = topTop >= margin && topTop + cardSize.height <= viewport.height - margin

  const rightLeft = targetRight + gap
  const rightFits = rightLeft >= margin && rightLeft + cardSize.width <= viewport.width - margin

  const leftLeft = targetRect.left - cardSize.width - gap
  const leftFits = leftLeft >= margin && leftLeft + cardSize.width <= viewport.width - margin

  const candidates: Record<TourPlacement, Array<{ placement: TourPlacement, fits: boolean, top: number, left: number }>> = {
    bottom: [
      { placement: 'bottom', fits: bottomFits, top: bottomTop, left: centeredLeft },
      { placement: 'top', fits: topFits, top: topTop, left: centeredLeft },
    ],
    top: [
      { placement: 'top', fits: topFits, top: topTop, left: centeredLeft },
      { placement: 'bottom', fits: bottomFits, top: bottomTop, left: centeredLeft },
    ],
    right: [
      { placement: 'right', fits: rightFits, top: centeredTop, left: rightLeft },
      { placement: 'left', fits: leftFits, top: centeredTop, left: leftLeft },
      { placement: 'bottom', fits: bottomFits, top: bottomTop, left: centeredLeft },
      { placement: 'top', fits: topFits, top: topTop, left: centeredLeft },
    ],
    left: [
      { placement: 'left', fits: leftFits, top: centeredTop, left: leftLeft },
      { placement: 'right', fits: rightFits, top: centeredTop, left: rightLeft },
      { placement: 'bottom', fits: bottomFits, top: bottomTop, left: centeredLeft },
      { placement: 'top', fits: topFits, top: topTop, left: centeredLeft },
    ],
  }

  for (const candidate of candidates[preferredPlacement]) {
    if (candidate.fits) {
      return {
        top: clamp(candidate.top, margin, maxTop),
        left: clamp(candidate.left, margin, maxLeft),
        placement: candidate.placement,
      }
    }
  }

  return {
    top: clamp((viewport.height - cardSize.height) / 2, margin, maxTop),
    left: centeredLeft,
    placement: preferredPlacement,
  }
}
