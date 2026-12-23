import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  isOptimizableRasterImage,
  sanitizeLocalImageSrc,
} from '../../app/utils/imageOptimization'

const ROOT = path.resolve(import.meta.dirname, '../..')

describe('sanitizeLocalImageSrc', () => {
  it('accepts clean local asset paths and trims surrounding whitespace', () => {
    expect(sanitizeLocalImageSrc('/notion/office.jpg')).toBe('/notion/office.jpg')
    expect(sanitizeLocalImageSrc('  /assets/profile_picture_mw.png  ')).toBe('/assets/profile_picture_mw.png')
    expect(sanitizeLocalImageSrc('/notion/image.png?v=1#hash')).toBe('/notion/image.png?v=1#hash')
    expect(sanitizeLocalImageSrc('relative/image.png')).toBe('relative/image.png')
  })

  it('rejects empty, external, protocol-relative, and dangerous URI schemes', () => {
    expect(sanitizeLocalImageSrc(undefined)).toBeUndefined()
    expect(sanitizeLocalImageSrc('')).toBeUndefined()
    expect(sanitizeLocalImageSrc('   ')).toBeUndefined()
    expect(sanitizeLocalImageSrc('http://example.com/a.jpg')).toBeUndefined()
    expect(sanitizeLocalImageSrc('https://example.com/a.jpg')).toBeUndefined()
    expect(sanitizeLocalImageSrc('HTTPS://example.com/a.jpg')).toBeUndefined()
    expect(sanitizeLocalImageSrc('//example.com/a.jpg')).toBeUndefined()
    expect(sanitizeLocalImageSrc('javascript:alert(1)')).toBeUndefined()
    expect(sanitizeLocalImageSrc('vbscript:msgbox(1)')).toBeUndefined()
    expect(sanitizeLocalImageSrc('data:image/png;base64,AAAA')).toBeUndefined()
    expect(sanitizeLocalImageSrc('file:///etc/passwd')).toBeUndefined()
    expect(sanitizeLocalImageSrc('ftp://example.com/a.jpg')).toBeUndefined()
  })

  it('rejects control-character and whitespace obfuscated schemes', () => {
    expect(sanitizeLocalImageSrc('java\tscript:alert(1)')).toBeUndefined()
    expect(sanitizeLocalImageSrc('java\nscript:alert(1)')).toBeUndefined()
    expect(sanitizeLocalImageSrc('\x00https://evil.test/img.png')).toBeUndefined()
    expect(sanitizeLocalImageSrc('  d a t a :image/svg+xml,<svg/>')).toBeUndefined()
    expect(sanitizeLocalImageSrc('  //evil.test/img.png')).toBeUndefined()
  })
})

describe('isOptimizableRasterImage', () => {
  it('returns true for root-relative raster image extensions (case-insensitive, ignoring query/hash)', () => {
    expect(isOptimizableRasterImage('/notion/photo.jpg')).toBe(true)
    expect(isOptimizableRasterImage('/notion/portrait.jpeg')).toBe(true)
    expect(isOptimizableRasterImage('/assets/profile_picture_mw.png')).toBe(true)
    expect(isOptimizableRasterImage('/notion/screen.PNG')).toBe(true)
    expect(isOptimizableRasterImage('/notion/shot.webp?v=2')).toBe(true)
    expect(isOptimizableRasterImage('/notion/hero.AVIF#top')).toBe(true)
  })

  it('returns false for SVGs, animated GIFs, relative paths, and external URLs', () => {
    expect(isOptimizableRasterImage('/assets/signature.svg')).toBe(false)
    expect(isOptimizableRasterImage('/notion/diagram.SVG?v=1')).toBe(false)
    expect(isOptimizableRasterImage('/notion/kuk-is.gif')).toBe(false)
    expect(isOptimizableRasterImage('/notion/demo.GIF#play')).toBe(false)
    expect(isOptimizableRasterImage('notion/photo.jpg')).toBe(false)
    expect(isOptimizableRasterImage('//cdn.example.com/photo.jpg')).toBe(false)
    expect(isOptimizableRasterImage('https://example.com/photo.jpg')).toBe(false)
    expect(isOptimizableRasterImage('')).toBe(false)
  })
})

describe('lightbox i18n parity', () => {
  const REQUIRED_KEYS = [
    'lightbox_open',
    'lightbox_open_with_alt',
    'lightbox_close',
    'lightbox_title',
    'lightbox_description',
  ] as const

  it('defines all lightbox keys with non-empty strings in both EN and DE global.json', () => {
    for (const locale of ['en', 'de'] as const) {
      const json = JSON.parse(
        fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/global.json`), 'utf8'),
      ) as Record<string, unknown>

      for (const key of REQUIRED_KEYS) {
        expect(typeof json[key], `${locale}.global.${key} should be a string`).toBe('string')
        expect((json[key] as string).trim().length, `${locale}.global.${key} should be non-empty`).toBeGreaterThan(0)
      }
      expect(json.lightbox_open_with_alt).toContain('{alt}')
    }
  })
})
