// Build-time corpus manifest emitter.
// Produces server/assistant/corpus.generated.ts with PORTFOLIO_CORPUS_MD
// (EN/DE corpus strings) and KNOWN_ROUTES (locale-keyed route allowlist).
// Enforces the < 40 KB green budget growth guardrail from AI-SPEC Section 4b.
// PII-screened: no tel:, no non-allowlisted mailto:, no phone digit sequences,
// no "Google Hardware team"/"store.google.com" residue, no placeholder headers.
import fs from 'node:fs'
import path from 'node:path'
import type { PageOut } from './write'

const GREEN_BUDGET_KB = 40
const WARN_BUDGET_KB = 100
const ALLOWLISTED_EMAIL = 'jobsearch@markuswagner.cloud'

function routeForPage(page: PageOut, locale: 'en' | 'de' = 'en'): string {
  const id = String(page.data.id ?? '')
  const kind = String(page.data.kind ?? '')
  const type = page.type

  if (type === 'project') {
    return kind === 'personal' ? `/${locale}/writing/${id}` : `/${locale}/works/${id}`
  }
  if (type === 'experience') return `/${locale}/experience`
  return `/${locale}/cv`
}

// PII and placeholder screening for public-facing corpus.
function screenForPublic(text: string): string {
  let result = text
  result = result.replace(/tel:[^\s)\]]+/gi, '')
  result = result.replace(/mailto:[^\s)\]]+/gi, (match) => {
    if (match.includes(ALLOWLISTED_EMAIL)) return match
    return ''
  })
  result = result.replace(/\b\+?[\d\s\-().]{10,}\b/g, '')
  result = result.replace(/Google Hardware team/g, '')
  result = result.replace(/store\.google\.com/g, '')
  // Remove goo.gl/maps links (with or without label)
  result = result.replace(/\[View on Google Maps\]\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  result = result.replace(/\[View on Google Maps\]/g, '')
  result = result.replace(/\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  // Remove Google Store links with empty URL (store.google.com was stripped)
  result = result.replace(/\[Google Store\]\(https?:\/\/\/\)/g, '')
  result = result.replace(/^#{1,3}\s+(Untitled|Project Title)\s*$/gm, '')
  result = result.replace(/!\[\]\([^)]*untitled[^)]*\)/g, '')
  result = result.replace(/!\[Untitled\]\([^)]*\)/g, '')
  result = result.replace(/\n{3,}/g, '\n\n')
  return result.trim()
}

function renderCorpusSection(locale: 'en' | 'de', pages: PageOut[]): string {
  const lines: string[] = []
  lines.push(`## ${locale === 'en' ? 'English' : 'Deutsch'} — Portfolio Corpus`)
  lines.push('')

  const sorted = [...pages].sort((a, b) =>
    a.type.localeCompare(b.type, 'en')
    || (Number(a.data.order ?? 0) - Number(b.data.order ?? 0))
    || String(a.data.id).localeCompare(String(b.data.id), 'en'),
  )

  for (const page of sorted) {
    const id = String(page.data.id ?? '')
    const title = String(page.data.title ?? id)
    const type = page.type
    const route = routeForPage(page, locale)

    lines.push(`### ${title}`)
    lines.push('')
    lines.push(`- Route: ${route}`)
    lines.push(`- Type: ${type}`)
    lines.push(`- ID: ${id}`)
    if (type === 'experience' && (page.data.from || page.data.to)) {
      // Date ranges live in the experience frontmatter; surface them so the
      // assistant can answer timeline/overlap questions without guessing.
      lines.push(`- Dates: ${String(page.data.from ?? '?')} - ${page.data.to ? String(page.data.to) : 'ongoing'}`)
      lines.push('')
    }
    lines.push('')

    const body = screenForPublic(page.body).trim()
    if (body) {
      lines.push(body)
    }
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  return lines.join('\n')
}

export interface KnownRoute {
  path: string
  title: string
}

export function writeCorpusManifest(
  outDir: string,
  enPages: PageOut[],
  dePages: PageOut[],
): void {
  // Build EN/DE corpus strings (PII-screened)
  const enCorpus = renderCorpusSection('en', enPages)
  const deCorpus = renderCorpusSection('de', dePages)

  const PORTFOLIO_CORPUS_MD = `${enCorpus}\n---\n\n${deCorpus}`

  // Build KNOWN_ROUTES (locale-keyed)
  const knownRoutes: Record<'en' | 'de', KnownRoute[]> = { en: [], de: [] }

  for (const page of enPages) {
    const id = String(page.data.id ?? '')
    const title = String(page.data.title ?? id)
    knownRoutes.en.push({ path: routeForPage(page, 'en'), title })
  }
  for (const page of dePages) {
    const id = String(page.data.id ?? '')
    const title = String(page.data.title ?? id)
    knownRoutes.de.push({ path: routeForPage(page, 'de'), title })
  }

  // Corpus byte size
  const corpusBytes = Buffer.byteLength(PORTFOLIO_CORPUS_MD, 'utf8')
  const corpusKB = (corpusBytes / 1024).toFixed(2)

  if (corpusBytes > WARN_BUDGET_KB * 1024) {
    console.error(`[importer/corpus] ERROR: corpus size ${corpusKB} KB exceeds ${WARN_BUDGET_KB} KB budget — architectural revisit required`)
    process.exit(1)
  }
  else if (corpusBytes > GREEN_BUDGET_KB * 1024) {
    console.warn(`[importer/corpus] WARNING: corpus size ${corpusKB} KB exceeds ${GREEN_BUDGET_KB} KB green budget — review corpus verbosity`)
  }
  else {
    console.log(`[importer/corpus] corpus size ${corpusKB} KB (within ${GREEN_BUDGET_KB} KB green budget)`)
  }

  // Emit corpus.generated.ts
  const generatedDir = path.join(outDir, 'server', 'assistant')
  fs.mkdirSync(generatedDir, { recursive: true })

  const knownRoutesJson = JSON.stringify(knownRoutes, null, 2)
  const corpusMdJson = JSON.stringify(PORTFOLIO_CORPUS_MD)

  const content = `// GENERATED by pnpm import:notion via importer/corpus.ts. Do not edit; changes are overwritten.
// Corpus size: ${corpusKB} KB (green budget: < ${GREEN_BUDGET_KB} KB)
/* eslint-disable */

export const PORTFOLIO_CORPUS_MD = ${corpusMdJson}

export interface KnownRoute {
  path: string
  title: string
}

export const KNOWN_ROUTES: Record<'en' | 'de', KnownRoute[]> = ${knownRoutesJson}

export const KNOWN_ROUTE_PATHS: Record<'en' | 'de', Set<string>> = {
  en: new Set(KNOWN_ROUTES.en.map(r => r.path)),
  de: new Set(KNOWN_ROUTES.de.map(r => r.path)),
}

export const CORPUS_SIZE_BYTES = ${corpusBytes}
export const CORPUS_SIZE_KB = ${corpusKB}
`

  fs.writeFileSync(path.join(generatedDir, 'corpus.generated.ts'), content)
}
