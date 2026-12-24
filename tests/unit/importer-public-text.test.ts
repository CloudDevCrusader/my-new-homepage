import { describe, expect, it } from 'vitest'

import { screenForPublic } from '../../importer/public-text'

describe('importer screenForPublic phone scrubbing and markdown preservation', () => {
  it('strips international, German trunk, and 10-digit phone numbers', () => {
    const input = [
      'International: +49 151 2345678',
      'ZeroZero: 0049 30 12345678',
      'National: 030 1234567',
      'Plain digits: 0123456789',
      'Tel link: tel:+491512345678',
    ].join('\n')

    const screened = screenForPublic(input)
    expect(screened).not.toContain('2345678')
    expect(screened).not.toContain('12345678')
    expect(screened).not.toContain('1234567')
    expect(screened).not.toContain('0123456789')
    expect(screened).not.toContain('tel:')
  })

  it('preserves 8-space indented Markdown sub-bullets and date strings', () => {
    const input = [
      '- **(6y+)** Testing (TDD/BDD)',
      '    - E2E Tests',
      '        - Cypress',
      '        - Selenium',
      '        - Nightwatch.JS',
      '- Dates: 2023-11 - 2025-06',
      '- DIGITAL COMMERCE 360 07.01.20',
    ].join('\n')

    const screened = screenForPublic(input)
    expect(screened).toContain('        - Cypress')
    expect(screened).toContain('        - Selenium')
    expect(screened).toContain('2023-11 - 2025-06')
    expect(screened).toContain('DIGITAL COMMERCE 360 07.01.20')
  })

  it('keeps allowlisted email while stripping non-allowlisted mailto links', () => {
    const input = 'Contact mailto:jobsearch@markuswagner.cloud or mailto:private@example.com'
    const screened = screenForPublic(input)
    expect(screened).toContain('mailto:jobsearch@markuswagner.cloud')
    expect(screened).not.toContain('private@example.com')
  })
})
