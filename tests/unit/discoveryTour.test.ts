import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  computeTourCardPosition,
  computeTourScrollDuration,
  computeTourScrollTargetY,
  DISCOVERY_TOUR_STEPS,
  easeInOutCubic,
  parseTourState,
  resolveMountedSteps,
  serializeTourState,
  shouldShowTourInvite,
  TOUR_CARD_GAP,
  TOUR_INVITE_TOAST_ID,
  TOUR_SCROLL_MAX_DURATION_MS,
  TOUR_SCROLL_MIN_DURATION_MS,
  TOUR_SCROLL_MS_PER_PX,
  TOUR_SCROLL_TALL_TOP_OFFSET,
  TOUR_SPOTLIGHT_PADDING,
  TOUR_STORAGE_KEY,
  TOUR_VERSION,
  TOUR_VIEWPORT_MARGIN,
} from '../../app/utils/discoveryTour'
import type { TourRect } from '../../app/utils/discoveryTour'
import messages from '../../i18n/locales/messages'

const ROOT = path.resolve(import.meta.dirname, '../..')

function collectLeafPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const paths: string[] = []
  for (const [key, value] of Object.entries(obj)) {
    const nextPath = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      paths.push(...collectLeafPaths(value as Record<string, unknown>, nextPath))
    }
    else {
      paths.push(nextPath)
    }
  }
  return paths.sort()
}

function getByDotPath(obj: Record<string, unknown>, dotPath: string): unknown {
  return dotPath.split('.').reduce<unknown>((acc, segment) => {
    if (acc !== null && typeof acc === 'object' && Object.prototype.hasOwnProperty.call(acc, segment)) {
      return (acc as Record<string, unknown>)[segment]
    }
    return undefined
  }, obj)
}

describe('discovery tour constants and step registry', () => {
  it('exports the expected storage, toast, and geometry constants', () => {
    expect(TOUR_STORAGE_KEY).toBe('portfolio-discovery-tour')
    expect(TOUR_INVITE_TOAST_ID).toBe('discovery-tour-invite')
    expect(TOUR_VERSION).toBe(1)
    expect(TOUR_SPOTLIGHT_PADDING).toBe(8)
    expect(TOUR_CARD_GAP).toBe(16)
    expect(TOUR_VIEWPORT_MARGIN).toBe(16)
  })

  it('registers the 6 verified portfolio targets in order', () => {
    expect(DISCOVERY_TOUR_STEPS.map(step => step.id)).toEqual([
      'navigation',
      'theme',
      'language',
      'projects',
      'calendly',
      'assistant',
    ])
    expect(DISCOVERY_TOUR_STEPS.map(step => step.selector)).toEqual([
      'nav[aria-label="Primary"]',
      '[data-testid="theme-picker-trigger"]',
      '[data-testid="language-toggle"]',
      '[data-aos-id="projects"]',
      '[data-testid="calendly-fab"]',
      '[data-testid="assistant-trigger"]',
    ])
  })
})

describe('discovery tour persistence and security', () => {
  it('round-trips valid dismissed and completed states', () => {
    const fixedDate = new Date('2026-12-23T12:00:00.000Z')

    const dismissedRaw = serializeTourState('dismissed', fixedDate)
    expect(parseTourState(dismissedRaw)).toEqual({
      version: 1,
      status: 'dismissed',
      updatedAt: '2026-12-23T12:00:00.000Z',
    })
    expect(shouldShowTourInvite(dismissedRaw)).toBe(false)

    const completedRaw = serializeTourState('completed', fixedDate)
    expect(parseTourState(completedRaw)).toEqual({
      version: 1,
      status: 'completed',
      updatedAt: '2026-12-23T12:00:00.000Z',
    })
    expect(shouldShowTourInvite(completedRaw)).toBe(false)
  })

  it('rejects null, empty, malformed, primitive, array, wrong-version, and unknown-status payloads', () => {
    const invalidInputs: Array<string | null> = [
      null,
      '',
      '   ',
      '{bad json',
      'null',
      '[]',
      'true',
      '42',
      '"dismissed"',
      JSON.stringify({ version: 2, status: 'dismissed', updatedAt: '2026-12-23T00:00:00.000Z' }),
      JSON.stringify({ version: 0, status: 'completed', updatedAt: '2026-12-23T00:00:00.000Z' }),
      JSON.stringify({ version: 1, status: 'invalid', updatedAt: '2026-12-23T00:00:00.000Z' }),
      JSON.stringify({ version: 1, status: 'seen', updatedAt: '2026-12-23T00:00:00.000Z' }),
      JSON.stringify({ version: 1, status: 'dismissed', updatedAt: 12345 }),
      JSON.stringify({ version: 1, status: 'dismissed' }),
      '__proto__',
      'constructor',
      'toString',
      'valueOf',
    ]

    for (const input of invalidInputs) {
      expect(parseTourState(input), `expected null for ${String(input)}`).toBeNull()
      expect(shouldShowTourInvite(input), `expected invite=true for ${String(input)}`).toBe(true)
    }
  })

  it('prevents prototype pollution and strictly allowlists keys when parsing untrusted JSON', () => {
    const hostilePayload = '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"extra":"drop-me","version":1,"status":"dismissed","updatedAt":"2026-12-23T00:00:00.000Z"}'

    const parsed = parseTourState(hostilePayload)

    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(parsed).toEqual({
      version: 1,
      status: 'dismissed',
      updatedAt: '2026-12-23T00:00:00.000Z',
    })
    expect(Object.keys(parsed!)).toEqual(['version', 'status', 'updatedAt'])
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false)
    expect(Object.prototype.hasOwnProperty.call(parsed, 'extra')).toBe(false)

    const protoOnlyPayload = '{"__proto__":{"polluted":true}}'
    expect(parseTourState(protoOnlyPayload)).toBeNull()
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
})

describe('resolveMountedSteps', () => {
  const visibleRect: TourRect = { top: 20, left: 20, width: 120, height: 40 }

  it('retains all 6 steps when every selector resolves to a visible rect', () => {
    const resolved = resolveMountedSteps(DISCOVERY_TOUR_STEPS, () => visibleRect)
    expect(resolved.map(step => step.id)).toEqual([
      'navigation',
      'theme',
      'language',
      'projects',
      'calendly',
      'assistant',
    ])
  })

  it('yields 5 steps on home by default when assistant-trigger is absent', () => {
    const resolved = resolveMountedSteps(DISCOVERY_TOUR_STEPS, (selector) => {
      if (selector === '[data-testid="assistant-trigger"]') {
        return null
      }
      return visibleRect
    })
    expect(resolved.map(step => step.id)).toEqual([
      'navigation',
      'theme',
      'language',
      'projects',
      'calendly',
    ])
  })

  it('yields 4 steps on non-home routes when projects and assistant targets are absent', () => {
    const resolved = resolveMountedSteps(DISCOVERY_TOUR_STEPS, (selector) => {
      if (selector === '[data-aos-id="projects"]' || selector === '[data-testid="assistant-trigger"]') {
        return null
      }
      return visibleRect
    })
    expect(resolved.map(step => step.id)).toEqual([
      'navigation',
      'theme',
      'language',
      'calendly',
    ])
  })

  it('handles 1-step and 0-step pages and skips zero-width or zero-height rects without mutating the registry', () => {
    const originalIds = DISCOVERY_TOUR_STEPS.map(step => step.id)

    const single = resolveMountedSteps(DISCOVERY_TOUR_STEPS, (selector) => {
      return selector === 'nav[aria-label="Primary"]' ? visibleRect : null
    })
    expect(single.map(step => step.id)).toEqual(['navigation'])

    const none = resolveMountedSteps(DISCOVERY_TOUR_STEPS, () => null)
    expect(none).toEqual([])

    const zeroSized = resolveMountedSteps(DISCOVERY_TOUR_STEPS, (selector) => {
      if (selector === 'nav[aria-label="Primary"]') {
        return { top: 10, left: 10, width: 0, height: 40 }
      }
      if (selector === '[data-testid="theme-picker-trigger"]') {
        return { top: 10, left: 10, width: 100, height: 0 }
      }
      return null
    })
    expect(zeroSized).toEqual([])
    expect(DISCOVERY_TOUR_STEPS.map(step => step.id)).toEqual(originalIds)
  })
})

describe('computeTourCardPosition', () => {
  const desktop = { width: 1280, height: 800 }
  const mobile = { width: 375, height: 812 }
  const desktopCard = { width: 384, height: 200 }
  const mobileCard = { width: 343, height: 220 }

  it('places below a top target with a 16px gap when bottom placement fits', () => {
    const target: TourRect = { top: 12, left: 400, width: 480, height: 44 }
    const pos = computeTourCardPosition(target, desktopCard, desktop, 'bottom')

    expect(pos.placement).toBe('bottom')
    expect(pos.top).toBe(12 + 44 + 16)
    expect(pos.left).toBe(400 + 240 - 192)
  })

  it('flips from top to bottom when a target near the top edge would clip above', () => {
    const target: TourRect = { top: 10, left: 12, width: 140, height: 32 }
    const pos = computeTourCardPosition(target, desktopCard, desktop, 'top')

    expect(pos.placement).toBe('bottom')
    expect(pos.top).toBe(10 + 32 + 16)
    expect(pos.left).toBe(16)
  })

  it('flips from bottom to top and clamps left for bottom-right targets on desktop', () => {
    const target: TourRect = { top: 730, left: 1200, width: 48, height: 48 }
    const pos = computeTourCardPosition(target, desktopCard, desktop, 'bottom')

    expect(pos.placement).toBe('top')
    expect(pos.top).toBe(730 - desktopCard.height - 16)
    expect(pos.left).toBeGreaterThanOrEqual(16)
    expect(pos.left + desktopCard.width).toBeLessThanOrEqual(desktop.width - 16)
  })

  it('flips from right to left when preferred right placement overflows the viewport', () => {
    const target: TourRect = { top: 320, left: 1180, width: 80, height: 48 }
    const pos = computeTourCardPosition(target, desktopCard, desktop, 'right')

    expect(pos.placement).toBe('left')
    expect(pos.left).toBe(1180 - desktopCard.width - 16)
    expect(pos.top).toBeGreaterThanOrEqual(16)
    expect(pos.top + desktopCard.height).toBeLessThanOrEqual(desktop.height - 16)
  })

  it('clamps inside 16px margins on 375x812 mobile viewports', () => {
    const target: TourRect = { top: 700, left: 310, width: 48, height: 48 }
    const pos = computeTourCardPosition(target, mobileCard, mobile, 'bottom')

    expect(pos.placement).toBe('top')
    expect(pos.left).toBeGreaterThanOrEqual(16)
    expect(pos.left + mobileCard.width).toBeLessThanOrEqual(mobile.width - 16)
    expect(pos.top).toBeGreaterThanOrEqual(16)
    expect(pos.top + mobileCard.height).toBeLessThanOrEqual(mobile.height - 16)
  })

  it('clamps cleanly inside the viewport for tall targets exceeding viewport height on desktop and mobile', () => {
    const tallDesktopTarget: TourRect = { top: -120, left: 100, width: 1080, height: 1200 }
    const desktopPos = computeTourCardPosition(tallDesktopTarget, desktopCard, desktop, 'top')

    expect(desktopPos.top).toBeGreaterThanOrEqual(16)
    expect(desktopPos.top + desktopCard.height).toBeLessThanOrEqual(desktop.height - 16)
    expect(desktopPos.left).toBeGreaterThanOrEqual(16)
    expect(desktopPos.left + desktopCard.width).toBeLessThanOrEqual(desktop.width - 16)

    const tallMobileTarget: TourRect = { top: -200, left: 0, width: 375, height: 1400 }
    const mobilePos = computeTourCardPosition(tallMobileTarget, mobileCard, mobile, 'top')

    expect(mobilePos.top).toBeGreaterThanOrEqual(16)
    expect(mobilePos.top + mobileCard.height).toBeLessThanOrEqual(mobile.height - 16)
    expect(mobilePos.left).toBeGreaterThanOrEqual(16)
    expect(mobilePos.left + mobileCard.width).toBeLessThanOrEqual(mobile.width - 16)
  })
})

describe('discovery tour i18n EN/DE parity', () => {
  it('keeps 100% key parity with non-empty strings across EN and DE tour bundles', () => {
    const enTour = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/locales/en/tour.json'), 'utf8')) as Record<string, unknown>
    const deTour = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/locales/de/tour.json'), 'utf8')) as Record<string, unknown>

    const enPaths = collectLeafPaths(enTour)
    const dePaths = collectLeafPaths(deTour)

    expect(enPaths.length).toBeGreaterThan(0)
    expect(enPaths).toEqual(dePaths)

    for (const keyPath of enPaths) {
      const enVal = getByDotPath(enTour, keyPath)
      const deVal = getByDotPath(deTour, keyPath)
      expect(typeof enVal, `en tour.${keyPath} should be string`).toBe('string')
      expect(typeof deVal, `de tour.${keyPath} should be string`).toBe('string')
      expect((enVal as string).trim().length, `en tour.${keyPath} should be non-empty`).toBeGreaterThan(0)
      expect((deVal as string).trim().length, `de tour.${keyPath} should be non-empty`).toBeGreaterThan(0)
    }

    for (const [locale, bundle] of [['en', enTour], ['de', deTour]] as const) {
      const counter = getByDotPath(bundle, 'controls.step_counter')
      expect(counter, `${locale} controls.step_counter`).toContain('{current}')
      expect(counter, `${locale} controls.step_counter`).toContain('{total}')
    }
  })

  it('resolves every titleKey and descriptionKey in DISCOVERY_TOUR_STEPS in both EN and DE', () => {
    const enTour = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/locales/en/tour.json'), 'utf8')) as Record<string, unknown>
    const deTour = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/locales/de/tour.json'), 'utf8')) as Record<string, unknown>

    for (const [locale, bundle] of [['en', { tour: enTour }], ['de', { tour: deTour }]] as const) {
      for (const step of DISCOVERY_TOUR_STEPS) {
        const title = getByDotPath(bundle, step.titleKey)
        const description = getByDotPath(bundle, step.descriptionKey)
        expect(typeof title, `${locale} ${step.titleKey}`).toBe('string')
        expect((title as string).trim().length, `${locale} ${step.titleKey}`).toBeGreaterThan(0)
        expect(typeof description, `${locale} ${step.descriptionKey}`).toBe('string')
        expect((description as string).trim().length, `${locale} ${step.descriptionKey}`).toBeGreaterThan(0)
      }
    }
  })

  it('registers the tour namespace in i18n/locales/messages.ts for en and de', () => {
    expect((messages.en as Record<string, unknown>).tour).toBeDefined()
    expect((messages.de as Record<string, unknown>).tour).toBeDefined()
  })
})

describe('discovery tour smooth scroll helpers', () => {
  it('computes symmetric clamped easeInOutCubic values', () => {
    expect(easeInOutCubic(-0.5)).toBe(0)
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(0.5)).toBe(0.5)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(1.5)).toBe(1)
    expect(easeInOutCubic(0.25) + easeInOutCubic(0.75)).toBeCloseTo(1, 10)
    expect(easeInOutCubic(0.25)).toBeLessThan(0.25)
    expect(easeInOutCubic(0.75)).toBeGreaterThan(0.75)
  })

  it('scales scroll duration proportionally and clamps within min/max bounds', () => {
    expect(computeTourScrollDuration(0)).toBe(0)
    expect(computeTourScrollDuration(1.5)).toBe(0)
    expect(computeTourScrollDuration(-1.9)).toBe(0)
    expect(computeTourScrollDuration(100)).toBe(TOUR_SCROLL_MIN_DURATION_MS)
    expect(computeTourScrollDuration(-100)).toBe(TOUR_SCROLL_MIN_DURATION_MS)
    expect(computeTourScrollDuration(800)).toBe(Math.round(800 * TOUR_SCROLL_MS_PER_PX))
    expect(computeTourScrollDuration(5000)).toBe(TOUR_SCROLL_MAX_DURATION_MS)
    expect(computeTourScrollDuration(-5000)).toBe(TOUR_SCROLL_MAX_DURATION_MS)
  })

  it('centers normal targets, top-aligns tall targets, and clamps to document bounds', () => {
    // Normal target centered in viewport
    expect(computeTourScrollTargetY({ top: 1000, height: 200 }, 0, 800, 3000)).toBe(700)
    // Tall target (>= viewportHeight - 128) top-aligned with offset
    expect(computeTourScrollTargetY({ top: 1000, height: 700 }, 0, 800, 3000)).toBe(1000 - TOUR_SCROLL_TALL_TOP_OFFSET)
    // Clamp at top bound (0)
    expect(computeTourScrollTargetY({ top: 20, height: 100 }, 0, 800, 3000)).toBe(0)
    // Clamp at bottom bound (documentHeight - viewportHeight)
    expect(computeTourScrollTargetY({ top: 2600, height: 100 }, 200, 800, 2000)).toBe(1200)
    // Document shorter than viewport clamps to 0
    expect(computeTourScrollTargetY({ top: 300, height: 100 }, 0, 800, 600)).toBe(0)
  })
})
