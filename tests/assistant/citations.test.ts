import { describe, expect, it } from 'vitest'

import { allowedRoutesFor, createCitationFilter, filterCitations, isAllowedCitationPath } from '../../server/assistant/citations'

const EN = allowedRoutesFor('en')

describe('citation allowlist filtering', () => {
  it('allows allowlisted portfolio routes', () => {
    expect(filterCitations('See [Apollo](/en/works/apollo-kpi-dashboard).', EN)).toBe('See [Apollo](/en/works/apollo-kpi-dashboard).')
  })

  it('allows absolute URLs to allowlisted routes', () => {
    expect(filterCitations('See [Apollo](https://markuswagner.cloud/en/works/apollo-kpi-dashboard?ref=chat).', EN))
      .toBe('See [Apollo](https://markuswagner.cloud/en/works/apollo-kpi-dashboard?ref=chat).')
  })

  it('downgrades external links to their label', () => {
    expect(filterCitations('Read more [Example](https://example.com/evil) now.', EN)).toBe('Read more Example now.')
  })

  it('downgrades allowlisted-path links on other hosts', () => {
    expect(filterCitations('See [Apollo](https://evil.example/en/works/apollo-kpi-dashboard).', EN))
      .toBe('See Apollo.')
  })

  it('drops images', () => {
    expect(filterCitations('![logo](/notion/logo.png) done', EN)).toBe(' done')
  })

  it('handles links split across deltas', () => {
    const filter = createCitationFilter(EN)
    const out = [
      filter.push('m1', 'Read [Apollo](/en/works/'),
      filter.push('m1', 'apollo-kpi-dashboard) and [bad](https://evil.test/x).'),
    ].join('')
    expect(out).toBe('Read [Apollo](/en/works/apollo-kpi-dashboard) and bad.')
  })

  it('holds back split disallowed links without leaking URL fragments or corrupting trailing text', () => {
    const filter = createCitationFilter(EN)
    const first = filter.push('m2', 'Read [Evil](https://evil.test/')
    expect(first).toBe('Read ')
    expect(first).not.toContain('evil.test')

    const second = filter.push('m2', 'steal) and keep reading after.')
    expect(second).toBe('Evil and keep reading after.')
    expect(filter.flush('m2')).toBe('')
  })

  it('downgrades truncated unclosed links on flush and preserves literal bracket tails', () => {
    const filter = createCitationFilter(EN)
    expect(filter.push('m3', 'Check [Evil](https://evil.test/steal')).toBe('Check ')
    expect(filter.flush('m3')).toBe('Evil')

    expect(filter.push('m4', 'Note [unclosed')).toBe('Note ')
    expect(filter.flush('m4')).toBe('[unclosed')
  })

  it('allows localized contact routes in both EN and DE allowlists', () => {
    expect(isAllowedCitationPath('/en/contact', allowedRoutesFor('en'))).toBe(true)
    expect(isAllowedCitationPath('/de/contact', allowedRoutesFor('de'))).toBe(true)
  })

  it('rejects non-HTTP schemes even when matching the portfolio hostname', () => {
    expect(isAllowedCitationPath('ftp://markuswagner.cloud/en/cv', EN)).toBe(false)
    expect(isAllowedCitationPath('javascript://markuswagner.cloud/en/cv', EN)).toBe(false)
  })

  it('rejects malformed URLs', () => {
    expect(isAllowedCitationPath('not a url', EN)).toBe(false)
    expect(isAllowedCitationPath('', EN)).toBe(false)
  })
})
