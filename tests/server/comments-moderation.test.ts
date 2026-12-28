import { mockEvent } from 'h3'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  isAllowedPostSlug,
  isTooFastSubmission,
  moderateCommentText,
} from '../../server/utils/commentsModeration'

const g = globalThis as Record<string, unknown>
let previousUseRuntimeConfig: unknown

beforeEach(() => {
  previousUseRuntimeConfig = g.useRuntimeConfig
  g.useRuntimeConfig = () => ({ postSlugs: ['valid-slug', 'another-valid-slug'] })
})

afterEach(() => {
  if (previousUseRuntimeConfig === undefined)
    Reflect.deleteProperty(g, 'useRuntimeConfig')
  else
    g.useRuntimeConfig = previousUseRuntimeConfig
})

describe('Phase 12 comment moderation guardrails', () => {
  it('allows only build-time allowlisted slugs', () => {
    const event = mockEvent('https://site.example.com/api/comments')
    expect(isAllowedPostSlug(event, 'valid-slug')).toBe(true)
    for (const slug of ['unknown-slug', '../valid-slug', 'Valid-Slug', 'valid/slug', 'valid slug'])
      expect(isAllowedPostSlug(event, slug), slug).toBe(false)
  })

  it('rejects submissions faster than 1500ms and accepts the boundary', () => {
    expect(isTooFastSubmission(1_000, 2_000)).toBe(true)
    expect(isTooFastSubmission(1_000, 2_499)).toBe(true)
    expect(isTooFastSubmission(1_000, 2_500)).toBe(false)
    expect(isTooFastSubmission(1_000, 3_000)).toBe(false)
  })

  it('blocks excessive URLs and dangerous schemes', () => {
    expect(moderateCommentText('https://a.example https://b.example www.c.example')).toEqual({
      ok: false,
      code: 'moderation_links',
    })
    expect(moderateCommentText('https://a.example and https://b.example')).toEqual({ ok: true })
    for (const text of ['javascript:alert(1)', 'data:text/html,hello', 'vbscript:msgbox(1)'])
      expect(moderateCommentText(text)).toEqual({ ok: false, code: 'moderation_scheme' })
  })

  it('blocks EN/DE profanity on word boundaries without Scunthorpe false positives', () => {
    for (const text of ['fuck', 'arsch', 'scheiße', 'a bitch!'])
      expect(moderateCommentText(text)).toEqual({ ok: false, code: 'moderation_profanity' })
    for (const text of ['class', 'assessment', 'document', 'assignment', 'scrap'])
      expect(moderateCommentText(text), text).toEqual({ ok: true })
  })

  it('normalizes zero-width bypass attempts before checking', () => {
    expect(moderateCommentText('f\u200Buck')).toEqual({ ok: false, code: 'moderation_profanity' })
    expect(moderateCommentText('ar\u200Dsch')).toEqual({ ok: false, code: 'moderation_profanity' })
    expect(moderateCommentText('safe\uFEFFtext')).toEqual({ ok: true })
  })
})
