// import:notion entry point. Usage: tsx importer/cli.ts [--input DIR] [--out DIR]
import { formatReport } from './report'
import { runImport } from './run'

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback
}

const result = runImport({ input: arg('input', '../notion-export'), out: arg('out', '.') })
for (const line of formatReport(result)) console.log(line)
