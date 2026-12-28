import { describe, expect, it } from 'vitest'
import type { CommentRecord } from '../../schemas/comment'
import { latestSequence, mergeComments } from '../../app/composables/useComments'

function comment(overrides: Partial<CommentRecord> = {}): CommentRecord {
  return {
    id: 'comment-1',
    seq: 1,
    postSlug: 'building-reliable-serverless-comments',
    displayName: 'Ada',
    body: 'Hello',
    createdAt: '2026-12-28T00:00:00.000Z',
    ...overrides,
  }
}

describe('Phase 12 pure comments client helpers', () => {
  it('deduplicates by id with the incoming value winning and sorts by seq ascending', () => {
    const existing = [
      comment({ id: 'b', seq: 2, body: 'old b' }),
      comment({ id: 'a', seq: 1, body: 'old a' }),
    ]
    const incoming = [
      comment({ id: 'c', seq: 3, body: 'new c' }),
      comment({ id: 'b', seq: 2, body: 'new b' }),
    ]
    const merged = mergeComments(existing, incoming)
    expect(merged.map(item => item.id)).toEqual(['a', 'b', 'c'])
    expect(merged.map(item => item.seq)).toEqual([1, 2, 3])
    expect(merged.find(item => item.id === 'b')?.body).toBe('new b')
    expect(existing[0]?.body).toBe('old b')
  })

  it('preserves one immediate POST item when SSE echoes the same id', () => {
    const posted = comment({ id: 'posted-id', seq: 7, body: 'My own comment' })
    const sseEcho = comment({ id: 'posted-id', seq: 7, body: 'My own comment' })
    const merged = mergeComments([posted], [sseEcho])
    expect(merged).toHaveLength(1)
    expect(merged[0]).toEqual(posted)
  })

  it('returns the latest monotonic sequence and zero for an empty list', () => {
    expect(latestSequence([])).toBe(0)
    expect(latestSequence([
      comment({ id: 'a', seq: 4 }),
      comment({ id: 'b', seq: 11 }),
      comment({ id: 'c', seq: 7 }),
    ])).toBe(11)
  })
})
