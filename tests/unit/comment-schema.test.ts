import { describe, expect, it } from 'vitest'
import {
  COMMENT_BODY_MAX,
  COMMENT_BODY_MIN,
  POST_SLUG_REGEX,
  commentRequestSchema,
  createCommentSchema,
} from '../../schemas/comment'

const validPayload = {
  postSlug: 'building-reliable-serverless-comments',
  body: 'A useful comment',
  startedAt: 1_700_000_000_000,
}

describe('Phase 12 comment request schema', () => {
  it('accepts a valid payload and defaults the honeypot', () => {
    const parsed = commentRequestSchema.safeParse(validPayload)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data).toEqual({ ...validPayload, honeypot: '' })
      expect(parsed.data.body).toBe(validPayload.body)
    }
  })

  it('enforces body min/max bounds', () => {
    const schema = createCommentSchema()
    expect(schema.safeParse({ ...validPayload, body: 'x'.repeat(COMMENT_BODY_MIN - 1) }).success).toBe(false)
    expect(schema.safeParse({ ...validPayload, body: 'x'.repeat(COMMENT_BODY_MIN) }).success).toBe(true)
    expect(schema.safeParse({ ...validPayload, body: 'x'.repeat(COMMENT_BODY_MAX) }).success).toBe(true)
    expect(schema.safeParse({ ...validPayload, body: 'x'.repeat(COMMENT_BODY_MAX + 1) }).success).toBe(false)
  })

  it('rejects control characters while allowing newlines, tabs, and carriage returns', () => {
    const schema = createCommentSchema()
    for (const body of ['bad\u0001', 'bad\u007f', 'bad\u0008'])
      expect(schema.safeParse({ ...validPayload, body }).success, JSON.stringify(body)).toBe(false)
    expect(schema.safeParse({ ...validPayload, body: 'line one\nline two\tindented\rnext' }).success).toBe(true)
  })

  it('rejects traversal, uppercase, colons, spaces, and other invalid slugs', () => {
    expect(POST_SLUG_REGEX.test('valid-slug-123')).toBe(true)
    const schema = createCommentSchema()
    for (const postSlug of [
      '../secret',
      'foo/bar',
      'foo..bar',
      'Uppercase',
      'foo:bar',
      'foo bar',
      '-leading',
      'trailing-',
      '',
    ]) {
      expect(schema.safeParse({ ...validPayload, postSlug }).success, postSlug).toBe(false)
    }
  })

  it('requires a finite positive integer startedAt', () => {
    const schema = createCommentSchema()
    for (const startedAt of [1.5, -1, 0, Number.NaN, Number.POSITIVE_INFINITY])
      expect(schema.safeParse({ ...validPayload, startedAt }).success, String(startedAt)).toBe(false)
    expect(schema.safeParse({ ...validPayload, startedAt: 1 }).success).toBe(true)
  })

  it('ignores displayName in untrusted input and excludes it from the schema shape', () => {
    const schema = createCommentSchema()
    expect(Object.keys(schema.shape)).not.toContain('displayName')
    const parsed = schema.safeParse({ ...validPayload, displayName: 'Untrusted Name' })
    expect(parsed.success).toBe(true)
    if (parsed.success)
      expect(parsed.data).not.toHaveProperty('displayName')
  })

  it('bounds the honeypot length', () => {
    const schema = createCommentSchema()
    expect(schema.safeParse({ ...validPayload, honeypot: 'x'.repeat(200) }).success).toBe(true)
    expect(schema.safeParse({ ...validPayload, honeypot: 'x'.repeat(201) }).success).toBe(false)
  })
})
