// import:notion entry point. Usage: tsx importer/cli.ts [--input DIR] [--out DIR]
import path from 'node:path'
import fs from 'node:fs'
import { formatReport } from './report'
import { runImport } from './run'

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback
}

const out = arg('out', '.')
const result = runImport({ input: arg('input', '../notion-export'), out })
const report = formatReport(result)
for (const line of report) console.log(line)
fs.writeFileSync(path.join(out, 'import-report.md'), `${report.join('\n')}\n`)
