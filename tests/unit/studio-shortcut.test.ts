import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  detectMacPlatform,
  isEditableElement,
  isStudioOverlayOpen,
  isStudioToggleShortcut,
  toggleNuxtStudio,
} from '../../app/utils/studioShortcut'

describe('studioShortcut', () => {
  describe('isStudioToggleShortcut', () => {
    it('matches Ctrl+E and Ctrl+e only', () => {
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, key: 'e' })).toBe(true)
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, key: 'E' })).toBe(true)
    })

    it('rejects Cmd+E, modified variants, Ctrl+K, and plain e', () => {
      expect(isStudioToggleShortcut({ ctrlKey: false, metaKey: true, altKey: false, shiftKey: false, key: 'e' })).toBe(false)
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: true, altKey: false, shiftKey: false, key: 'e' })).toBe(false)
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: false, altKey: true, shiftKey: false, key: 'e' })).toBe(false)
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: true, key: 'e' })).toBe(false)
      expect(isStudioToggleShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, key: 'k' })).toBe(false)
      expect(isStudioToggleShortcut({ ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, key: 'e' })).toBe(false)
    })
  })

  describe('isEditableElement', () => {
    it('returns true for form inputs and contenteditable targets', () => {
      expect(isEditableElement({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true)
      expect(isEditableElement({ tagName: 'textarea' } as unknown as EventTarget)).toBe(true)
      expect(isEditableElement({ tagName: 'SELECT' } as unknown as EventTarget)).toBe(true)
      expect(isEditableElement({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget)).toBe(true)
    })

    it('returns false for non-editable targets and null', () => {
      expect(isEditableElement({ tagName: 'DIV', isContentEditable: false } as unknown as EventTarget)).toBe(false)
      expect(isEditableElement({ tagName: 'BODY' } as unknown as EventTarget)).toBe(false)
      expect(isEditableElement(null)).toBe(false)
    })
  })

  describe('isStudioOverlayOpen', () => {
    it('detects data-studio-active on document body', () => {
      const openDoc = { body: { hasAttribute: (attr: string) => attr === 'data-studio-active' } } as unknown as Document
      const closedDoc = { body: { hasAttribute: () => false } } as unknown as Document
      expect(isStudioOverlayOpen(openDoc)).toBe(true)
      expect(isStudioOverlayOpen(closedDoc)).toBe(false)
    })
  })

  describe('detectMacPlatform', () => {
    it('detects macOS user agents', () => {
      expect(detectMacPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe(true)
      expect(detectMacPlatform('Mozilla/5.0 (X11; Linux x86_64)')).toBe(false)
      expect(detectMacPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe(false)
    })
  })

  describe('toggleNuxtStudio', () => {
    beforeEach(() => {
      vi.stubGlobal('KeyboardEvent', class MockKeyboardEvent {
        type: string
        key: string
        code: string
        metaKey: boolean
        ctrlKey: boolean
        bubbles: boolean
        cancelable: boolean

        constructor(type: string, init: KeyboardEventInit = {}) {
          this.type = type
          this.key = init.key ?? ''
          this.code = init.code ?? ''
          this.metaKey = Boolean(init.metaKey)
          this.ctrlKey = Boolean(init.ctrlKey)
          this.bubbles = Boolean(init.bubbles)
          this.cancelable = Boolean(init.cancelable)
        }
      })
    })

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('dispatches Studio native meta_. shortcut when <nuxt-studio> is mounted on macOS', () => {
      const dispatch = vi.fn(() => true)
      const doc = {
        querySelector: (selector: string) => (selector === 'nuxt-studio' ? {} : null),
        body: { dispatchEvent: dispatch },
      } as unknown as Document

      const result = toggleNuxtStudio({
        studioRoute: '/_studio',
        currentPath: '/en',
        isMac: true,
        doc,
        dispatch,
      })

      expect(result).toBe('toggled-overlay')
      expect(dispatch).toHaveBeenCalledTimes(1)
      const dispatchedEvent = dispatch.mock.calls[0]?.[0] as KeyboardEvent
      expect(dispatchedEvent.type).toBe('keydown')
      expect(dispatchedEvent.key).toBe('.')
      expect(dispatchedEvent.code).toBe('Period')
      expect(dispatchedEvent.metaKey).toBe(true)
      expect(dispatchedEvent.ctrlKey).toBe(false)
      expect(dispatchedEvent.bubbles).toBe(true)
    })

    it('dispatches Ctrl+. when <nuxt-studio> is mounted on non-macOS platforms', () => {
      const dispatch = vi.fn(() => true)
      const doc = {
        querySelector: (selector: string) => (selector === 'nuxt-studio' ? {} : null),
        body: { dispatchEvent: dispatch },
      } as unknown as Document

      const result = toggleNuxtStudio({
        studioRoute: '/_studio',
        currentPath: '/de/about',
        isMac: false,
        doc,
        dispatch,
      })

      expect(result).toBe('toggled-overlay')
      const dispatchedEvent = dispatch.mock.calls[0]?.[0] as KeyboardEvent
      expect(dispatchedEvent.metaKey).toBe(false)
      expect(dispatchedEvent.ctrlKey).toBe(true)
    })

    it('navigates to /_studio with redirect query when overlay is not mounted', () => {
      const navigateToUrl = vi.fn()
      const doc = {
        querySelector: () => null,
        body: {},
      } as unknown as Document

      const result = toggleNuxtStudio({
        studioRoute: '/_studio',
        currentPath: '/en/experience',
        doc,
        navigateToUrl,
      })

      expect(result).toBe('opened-route')
      expect(navigateToUrl).toHaveBeenCalledWith('/_studio?redirect=%2Fen%2Fexperience')
    })

    it('navigates back when already on studioRoute and overlay is not mounted', () => {
      const navigateBack = vi.fn()
      const doc = {
        querySelector: () => null,
        body: {},
      } as unknown as Document

      const result = toggleNuxtStudio({
        studioRoute: '/_studio',
        currentPath: '/_studio/',
        doc,
        navigateBack,
      })

      expect(result).toBe('closed-route')
      expect(navigateBack).toHaveBeenCalledTimes(1)
    })
  })
})
