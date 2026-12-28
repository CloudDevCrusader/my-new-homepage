import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '../..')

type JsonObject = Record<string, unknown>

function readJson(locale: string, file: string): JsonObject {
  return JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/locales/${locale}/${file}`), 'utf8')) as JsonObject
}

function flatten(value: unknown, prefix = '', output = new Map<string, unknown>()): Map<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value))
      flatten(child, prefix ? `${prefix}.${key}` : key, output)
  }
  else {
    output.set(prefix, value)
  }
  return output
}

function tokens(value: unknown): string[] {
  if (typeof value !== 'string')
    return []
  return [...value.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(match => match[1]!).sort()
}

function expectParity(en: JsonObject, de: JsonObject, label: string): void {
  const enFlat = flatten(en)
  const deFlat = flatten(de)
  expect([...deFlat.keys()].sort(), `${label} DE keys`).toEqual([...enFlat.keys()].sort())
  for (const [key, enValue] of enFlat) {
    const deValue = deFlat.get(key)
    expect(typeof enValue, `${label} EN ${key} type`).toBe('string')
    expect(typeof deValue, `${label} DE ${key} type`).toBe('string')
    expect((enValue as string).trim().length, `${label} EN ${key} non-empty`).toBeGreaterThan(0)
    expect((deValue as string).trim().length, `${label} DE ${key} non-empty`).toBeGreaterThan(0)
    expect(tokens(deValue), `${label} ${key} interpolation tokens`).toEqual(tokens(enValue))
  }
}

describe('Phase 12 EN/DE i18n parity', () => {
  for (const file of ['posts.json', 'comments.json', 'navigation.json']) {
    it(`has 1:1 key and interpolation-token parity for ${file}`, () => {
      expectParity(readJson('en', file), readJson('de', file), file)
    })
  }

  it('confirms navigation.posts and legal comments_auth disclosures in both locales', () => {
    const enNavigation = readJson('en', 'navigation.json')
    const deNavigation = readJson('de', 'navigation.json')
    expect(enNavigation.posts).toBe('Posts')
    expect(deNavigation.posts).toBe('Beiträge')

    for (const locale of ['en', 'de'] as const) {
      const legal = readJson(locale, 'legal.json')
      const datenschutz = legal.datenschutz as JsonObject
      const commentsAuth = datenschutz.comments_auth as JsonObject
      expectParity(commentsAuth, commentsAuth, `${locale} comments_auth self-check`)
      const auth0Body = String(commentsAuth.auth0_body)
      const redisBody = String(commentsAuth.redis_body)
      const todo = String(commentsAuth.todo)
      expect(auth0Body).toContain('Auth0')
      expect(redisBody).toContain('Upstash Redis')
      expect(todo).toContain('[OWNER TODO')
      const externalLinks = (datenschutz.external_links as JsonObject).body as string
      expect(externalLinks).toContain('SoundCloud')
      expect(externalLinks).toContain('Mixcloud')
    }
  })

  it('checks legal comments_auth key and token parity across locales', () => {
    const enLegal = readJson('en', 'legal.json')
    const deLegal = readJson('de', 'legal.json')
    const enCommentsAuth = (enLegal.datenschutz as JsonObject).comments_auth as JsonObject
    const deCommentsAuth = (deLegal.datenschutz as JsonObject).comments_auth as JsonObject
    expectParity(enCommentsAuth, deCommentsAuth, 'legal.datenschutz.comments_auth')
  })
})
