// Offline discovery of the Notion export. Names are matched NFC-normalised with
// `.` for the curly apostrophe; never hard-code the path (research, D-10).
import fs from 'node:fs'
import path from 'node:path'
import { nfc } from './slug'

export interface RootPage {
  file: string
  assetDir: string
  exportDir: string
}

const ROOT_RE = /^markus wagner.s portfolio [0-9a-f]{32}\.md$/i
const ROOT_DIR_RE = /^markus wagner.s portfolio$/i

export function discoverRoot(inputDir: string): RootPage {
  const exportDir = path.resolve(inputDir)
  const entries = fs.readdirSync(exportDir)
  const fileName = entries.find(e => ROOT_RE.test(nfc(e)))
  if (!fileName) throw new Error(`Root page not found in ${exportDir}`)
  const dirName = entries.find(e => ROOT_DIR_RE.test(nfc(e)) && fs.statSync(path.join(exportDir, e)).isDirectory())
  if (!dirName) throw new Error(`Root asset folder not found in ${exportDir}`)
  return { file: path.join(exportDir, fileName), assetDir: path.join(exportDir, dirName), exportDir }
}

export interface ProjectPage {
  file: string
  kind: 'personal' | 'company'
}

const PROJECT_DIRS: Array<{ re: RegExp, kind: ProjectPage['kind'] }> = [
  { re: /^personal projects and articles$/i, kind: 'personal' },
  { re: /^company projects$/i, kind: 'company' },
]

/** Notion subpages (.md directly inside the project database folders), sorted. */
export function discoverProjects(assetDir: string): ProjectPage[] {
  const out: ProjectPage[] = []
  for (const name of fs.readdirSync(assetDir).sort()) {
    const spec = PROJECT_DIRS.find(d => d.re.test(nfc(name)))
    const dir = path.join(assetDir, name)
    if (!spec || !fs.statSync(dir).isDirectory()) continue
    for (const f of fs.readdirSync(dir).sort()) {
      if (f.endsWith('.md') && fs.statSync(path.join(dir, f)).isFile()) {
        out.push({ file: path.join(dir, f), kind: spec.kind })
      }
    }
  }
  return out
}

export interface CsvDiscovery {
  all: Array<{ file: string, kind: ProjectPage['kind'] }>
  other: string[]
}

/** `*_all.csv` per project database (sorted) plus every other .csv for orphan reporting. */
export function discoverCsvs(assetDir: string): CsvDiscovery {
  const all: CsvDiscovery['all'] = []
  const other: string[] = []
  for (const name of fs.readdirSync(assetDir).sort()) {
    if (!name.endsWith('.csv')) continue
    const n = nfc(name)
    const file = path.join(assetDir, name)
    if (/_all\.csv$/i.test(n) && /^company projects/i.test(n)) all.push({ file, kind: 'company' })
    else if (/_all\.csv$/i.test(n) && /^personal projects and articles/i.test(n)) all.push({ file, kind: 'personal' })
    else other.push(file)
  }
  return { all, other }
}
