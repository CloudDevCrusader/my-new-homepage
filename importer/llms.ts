// Deterministic /llms.txt and /llms-full.txt generator (llmstxt.org compliant).
// Reads only the validated `pages` array (never raw notion-export/) and
// `contact-allowlist.json` for PII screening. Zero timestamps for idempotency.
import fs from 'node:fs'
import path from 'node:path'
import type { PageOut } from './write'

const SITE_URL = 'https://markuswagner.cloud'
const ALLOWLISTED_EMAIL = 'jobsearch@markuswagner.cloud'

// Resolve the canonical route for a page based on its type and frontmatter.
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

// PII and placeholder screening for public-facing artifacts.
// Removes tel:, non-allowlisted mailto:, phone digit sequences,
// "Google Hardware team" / "store.google.com" residue, "Untitled"/"Project Title" placeholders,
// goo.gl/maps links, and untitled image references.
function screenForPublic(text: string): string {
  let result = text
  // Remove tel: links
  result = result.replace(/tel:[^\s)\]]+/gi, '')
  // Remove mailto: links except allowlisted
  result = result.replace(/mailto:[^\s)\]]+/gi, (match) => {
    if (match.includes(ALLOWLISTED_EMAIL)) return match
    return ''
  })
  // Remove phone-like digit sequences (10+ digit runs, with optional + and separators)
  result = result.replace(/\b\+?[\d\s\-().]{10,}\b/g, '')
  // Remove "Google Hardware team" residue (template leftover flagged in PUBLISH-CHECKLIST.md §2.2)
  result = result.replace(/Google Hardware team/g, '')
  // Remove store.google.com references
  result = result.replace(/store\.google\.com/g, '')
  // Remove goo.gl/maps links (with or without label)
  result = result.replace(/\[View on Google Maps\]\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  result = result.replace(/\[View on Google Maps\]/g, '')
  result = result.replace(/\(https?:\/\/goo\.gl\/maps\/[^)]*\)/g, '')
  // Remove Google Store links with empty URL (store.google.com was stripped)
  result = result.replace(/\[Google Store\]\(https?:\/\/\/\)/g, '')
  // Remove "Untitled" and "Project Title" placeholder headers
  result = result.replace(/^#{1,3}\s+(Untitled|Project Title)\s*$/gm, '')
  // Remove untitled image references (empty alt with untitled in path)
  result = result.replace(/!\[\]\([^)]*untitled[^)]*\)/g, '')
  result = result.replace(/!\[Untitled\]\([^)]*\)/g, '')
  // Collapse multiple blank lines
  result = result.replace(/\n{3,}/g, '\n\n')
  return result.trim()
}

// Render public/llms.txt following llmstxt.org structure.
function renderLlmsIndex(sorted: PageOut[], siteUrl: string): string {
  const lines: string[] = []
  lines.push('# Markus Wagner')
  lines.push('')
  lines.push('> Portfolio assistant for Markus Wagner — cloud & full-stack software engineer based in Germany. Ask about experience, projects, skills, education, and certifications. Full corpus at /llms-full.txt.')
  lines.push('')

  // Group by type
  const byType = new Map<string, PageOut[]>()
  for (const page of sorted) {
    const arr = byType.get(page.type) ?? []
    arr.push(page)
    byType.set(page.type, arr)
  }

  const typeLabels: Record<string, string> = {
    profile: 'Profile & CV',
    experience: 'Experience',
    education: 'Education & Certifications',
    skills: 'Skills',
    project: 'Projects',
  }

  for (const [type, pages] of byType) {
    const label = typeLabels[type] ?? type
    lines.push(`## ${label}`)
    lines.push('')
    for (const page of pages) {
      const id = String(page.data.id ?? '')
      const title = String(page.data.title ?? id)
      const locale = 'en'
      const route = routeForPage(page, locale)
      const desc = String(page.data.description ?? page.data.position ?? '')
      const cleanDesc = screenForPublic(desc)
      lines.push(`- [${title}](${siteUrl}${route}): ${cleanDesc}`)
    }
    lines.push('')
  }

  // Optional section
  lines.push('## Optional')
  lines.push('')
  lines.push(`- [Full corpus](${siteUrl}/llms-full.txt): Complete allowlisted Markdown corpus of all portfolio records (~25.4 KB), no build timestamps.`)
  lines.push(`- [German site](${siteUrl}/de): Localized German version of this portfolio.`)
  lines.push('')

  return lines.join('\n')
}

// Render public/llms-full.txt as concatenated clean Markdown corpus.
function renderLlmsFull(sorted: PageOut[], siteUrl: string): string {
  const lines: string[] = []
  lines.push('# Markus Wagner — Full Portfolio Corpus')
  lines.push('')
  lines.push('Clean, allowlisted Markdown corpus of all imported portfolio records. Zero PII except allowlisted contact (jobsearch@markuswagner.cloud, LinkedIn). Zero build timestamps.')
  lines.push('')

  for (const page of sorted) {
    const id = String(page.data.id ?? '')
    const title = String(page.data.title ?? id)
    const type = page.type
    const locale = 'en'
    const route = routeForPage(page, locale)

    lines.push(`## ${title}`)
    lines.push('')
    lines.push(`- **Route:** ${siteUrl}${route}`)
    lines.push(`- **Type:** ${type}`)
    lines.push(`- **ID:** ${id}`)
    lines.push('')

    const body = screenForPublic(page.body)
    if (body.trim()) {
      lines.push(body)
    }
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  return lines.join('\n')
}

export function writeLlmsArtifacts(outDir: string, pages: PageOut[]): string[] {
  // Deterministic ordering by type + order + id — zero timestamps so check-idempotent.sh passes
  const sorted = [...pages].sort((a, b) =>
    a.type.localeCompare(b.type, 'en')
    || (Number(a.data.order ?? 0) - Number(b.data.order ?? 0))
    || String(a.data.id).localeCompare(String(b.data.id), 'en'),
  )

  const publicDir = path.join(outDir, 'public')
  fs.mkdirSync(publicDir, { recursive: true })

  const llmsPath = path.join(publicDir, 'llms.txt')
  const llmsFullPath = path.join(publicDir, 'llms-full.txt')

  fs.writeFileSync(llmsPath, renderLlmsIndex(sorted, SITE_URL))
  fs.writeFileSync(llmsFullPath, renderLlmsFull(sorted, SITE_URL))

  return [llmsPath, llmsFullPath]
}
