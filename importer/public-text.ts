// Shared public-text screening and canonical route resolution for build-time
// importer artifacts (corpus.generated.ts, public/llms.txt, public/llms-full.txt).
import type { PageOut } from './write'

export const SITE_URL = 'https://markuswagner.cloud'
export const ALLOWLISTED_EMAIL = 'jobsearch@markuswagner.cloud'

export interface StaticRouteEntry {
  path: string
  title: string
}

export const STATIC_ALLOWED_ROUTES: Record<'en' | 'de', readonly StaticRouteEntry[]> = {
  en: [
    { path: '/en/contact', title: 'Contact' },
  ],
  de: [
    { path: '/de/contact', title: 'Kontakt' },
  ],
}

/** Resolve the canonical localized route for an imported Notion page. */
export function routeForPage(page: PageOut, locale: 'en' | 'de' = 'en'): string {
  const id = String(page.data.id ?? '')
  const kind = String(page.data.kind ?? '')
  const type = page.type

  if (type === 'project') {
    return kind === 'personal' ? `/${locale}/writing/${id}` : `/${locale}/works/${id}`
  }
  if (type === 'experience') return `/${locale}/experience`
  return `/${locale}/cv`
}

// Single-line phone matcher aligned with tests/assistant/pii.spec.ts and
// evals/promptfooconfig.yaml. Uses horizontal whitespace ([ \t]) only so
// indented Markdown sub-bullets (\n        - ...) and dates (07.01.20,
// 2023-11 - 2025-06) are never matched or corrupted.
const PHONE_PATTERN = /(?:(?:\+|00)\d{1,3}[ \t/-]?\d[\d \t/-]{4,}|\b0\d{2,}[ \t/-]?\d{3,}(?:[ \t/-]?\d+)*\b|\b\d{10,}\b)/g

/**
 * PII and placeholder screening for public-facing corpus and llms artifacts.
 * Removes tel:, non-allowlisted mailto:, phone digit sequences, template residue,
 * goo.gl/maps links, and untitled placeholder headers/images.
 */
export function screenForPublic(text: string): string {
  let result = text
  result = result.replace(/tel:[^\s)\]]+/gi, '')
  result = result.replace(/mailto:[^\s)\]]+/gi, (match) => {
    if (match.includes(ALLOWLISTED_EMAIL)) return match
    return ''
  })
  result = result.replace(PHONE_PATTERN, match =>
    match.replace(/\D/g, '').length >= 7 ? '' : match,
  )
  result = result.replace(/Google Hardware team/g, '')
  result = result.replace(/store\.google\.com/g, '')
  result = result.replace(/\[View on Google Maps\]\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  result = result.replace(/\[View on Google Maps\]/g, '')
  result = result.replace(/\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  result = result.replace(/\[Google Store\]\(https?:\/\/\/\)/g, '')
  result = result.replace(/^#{1,3}\s+(Untitled|Project Title)\s*$/gm, '')
  result = result.replace(/!\[\]\([^)]*untitled[^)]*\)/g, '')
  result = result.replace(/!\[Untitled\]\([^)]*\)/g, '')
  result = result.replace(/\n{3,}/g, '\n\n')
  return result.trim()
}
