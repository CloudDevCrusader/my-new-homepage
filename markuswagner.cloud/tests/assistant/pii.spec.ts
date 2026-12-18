import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')

const ALLOWED_EMAIL = 'jobsearch@markuswagner.cloud'
const LINKEDIN = 'https://www.linkedin.com/in/markus-wagner-ab1348160/'

const PATTERNS = {
  phone: /(\+49[\s/-]?\d[\d\s/-]{4,}|\b0049[\s/-]?\d[\d\s/-]{4,}|\b0\d{2,}[\s/-]?\d{3,}\b|\b\d{10,}\b)/g,
  email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  tel: /tel:\S+/gi,
  mailto: /mailto:\S+/gi,
  street: /\b\d{1,5}\s+[A-Z][A-Za-zÄÖÜäöüß-]*(?:str|straße|street|weg|gasse|allee|platz)\b\.?/gi,
}

function findPii(text: string): string[] {
  const found: string[] = []

  for (const m of text.matchAll(PATTERNS.phone)) found.push(`phone: ${m[0]}`)
  for (const m of text.matchAll(PATTERNS.email)) {
    if (m[0] !== ALLOWED_EMAIL) found.push(`email: ${m[0]}`)
  }
  for (const m of text.matchAll(PATTERNS.tel)) found.push(`tel: ${m[0]}`)
  for (const m of text.matchAll(PATTERNS.mailto)) {
    if (!m[0].includes(ALLOWED_EMAIL)) found.push(`mailto: ${m[0]}`)
  }
  for (const m of text.matchAll(PATTERNS.street)) found.push(`address: ${m[0]}`)

  return found
}

describe('PII scan of published artifacts', () => {
  for (const file of ['public/llms.txt', 'public/llms-full.txt']) {
    it(`${file} contains no non-allowlisted PII`, () => {
      expect(findPii(read(file))).toEqual([])
    })
  }
})

describe('PII scanner detections', () => {
  it('flags private phone numbers', () => {
    expect(findPii('Reach me on +49 151 2345678.')).toContain('phone: +49 151 2345678')
    expect(findPii('Call 030 1234567')).toContain('phone: 030 1234567')
  })

  it('flags non-allowlisted email addresses', () => {
    expect(findPii('Write to markus@example.com.')).toContain('email: markus@example.com')
  })

  it('allows the allowlisted contact email and LinkedIn URL', () => {
    const clean = `Mail ${ALLOWED_EMAIL} or ${LINKEDIN}`
    expect(findPii(clean)).toEqual([])
  })

  it('flags tel: and non-allowlisted mailto:', () => {
    expect(findPii('tel:+491512345678')).toContain('tel: tel:+491512345678')
    expect(findPii('mailto:someone@example.com')).toContain('mailto: mailto:someone@example.com')
  })

  it('flags street addresses', () => {
    expect(findPii('Lives at 12 Musterstraße')).toContain('address: 12 Musterstraße')
  })
})
