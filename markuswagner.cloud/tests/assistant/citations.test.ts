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

  it('rejects malformed URLs', () => {
    expect(isAllowedCitationPath('not a url', EN)).toBe(false)
    expect(isAllowedCitationPath('', EN)).toBe(false)
  })
})
