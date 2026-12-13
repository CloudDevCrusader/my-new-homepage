import { describe, expect, it } from 'vitest'
import { formatReport } from '../../importer/report'

describe('import report', () => {
  it('sorts fallback lines after dropped lines and before integrity', () => {
    const lines = formatReport({
      pageCount: 2,
      assets: [],
      dropped: [{ kind: 'placeholder-page', name: 'Z', detail: 'placeholder' }],
      skipped: [],
      unmatchedCsvRows: [],
      fallbacks: [{ type: 'project', id: 'b' }, { type: 'experience', id: 'a' }],
      files: [],
    })
    expect(lines).toEqual([
      'import:notion wrote 2 page(s), 0 asset(s)',
      'dropped placeholder-page: Z (placeholder)',
      'fallback de: experience/a (no DE override)',
      'fallback de: project/b (no DE override)',
      'integrity: ok',
    ])
  })
})
