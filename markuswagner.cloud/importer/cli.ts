// import:notion entry point. Usage: tsx importer/cli.ts [--input DIR] [--out DIR]
import { runImport } from './run'

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback
}

const result = runImport({ input: arg('input', '../notion-export'), out: arg('out', '.') })
console.log(`import:notion wrote ${result.files.length} page(s), ${result.assets.length} asset(s)`)
for (const s of result.skipped) console.log(`skipped: ${s}`)
for (const u of result.unmatchedCsvRows) console.log(`unmatched CSV row: ${u}`)
