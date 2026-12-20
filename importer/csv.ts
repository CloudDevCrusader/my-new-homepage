// Small RFC-4180-style CSV parser (no dependency). Pure function.
export function parseCsv(input: string): Array<Record<string, string>> {
  const text = input.charCodeAt(0) === 0xFEFF ? input.slice(1) : input
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  let wasQuoted = false

  function endCell(): void {
    row.push(cell)
    cell = ''
    wasQuoted = false
  }
  function endRow(): void {
    endCell()
    if (row.some(c => c.trim() !== '')) {
      rows.push(row)
    }
    row = []
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!
    if (inQuotes) {
      if (ch !== '"') {
        cell += ch
      }
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      }
      else {
        inQuotes = false
      }
    }
    else if (ch === '"' && cell === '' && !wasQuoted) {
      inQuotes = true
      wasQuoted = true
    }
    else if (ch === ',') {
      endCell()
    }
    else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i++
      }
      endRow()
    }
    else {
      cell += ch
    }
  }
  if (inQuotes) {
    throw new Error('Unterminated quote in CSV')
  }
  if (cell !== '' || row.length > 0) {
    endRow()
  }
  const [header, ...body] = rows
  if (!header) {
    return []
  }
  const keys = header.map(h => h.trim())
  return body.map((r) => {
    const o: Record<string, string> = {}
    keys.forEach((k, i) => {
      o[k] = r[i] ?? ''
    })
    return o
  })
}
