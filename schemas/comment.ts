// Shared Zod v4 comment request schema (client + server).
// Dependency-free except for zod, matching schemas/contact.ts conventions.
//
// Per D-06, `displayName` is NOT accepted from the untrusted POST body — it is
// sourced strictly from the verified Auth0 session server-side. The request
// schema therefore validates postSlug, body, honeypot and startedAt only.
import { z } from 'zod'

export const POST_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const COMMENT_BODY_MIN = 2
export const COMMENT_BODY_MAX = 2000

export interface CommentValidationMessages {
  body?: string
}

const hasDisallowedControlChars = (value: string, allowNewlines: boolean): boolean => {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (allowNewlines && (code === 0x09 || code === 0x0A || code === 0x0D))
      continue
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

export function createCommentSchema(messages: CommentValidationMessages = {}) {
  return z.object({
    postSlug: z.string().regex(POST_SLUG_REGEX, 'Invalid post slug').min(1).max(120),
    body: z
      .string()
      .trim()
      .min(COMMENT_BODY_MIN, messages.body)
      .max(COMMENT_BODY_MAX, messages.body)
      .refine(v => !hasDisallowedControlChars(v, true), messages.body),
    honeypot: z.string().max(200).optional().default(''),
    startedAt: z.number().int().finite().positive(),
  })
}

export const commentRequestSchema = createCommentSchema()
export type CommentRequest = z.infer<typeof commentRequestSchema>

export interface CommentRecord {
  id: string
  seq: number
  postSlug: string
  displayName: string
  picture?: string
  body: string
  createdAt: string
}

// Server-internal record: extends CommentRecord with the authenticated subject,
// never exposed to the client.
export interface StoredCommentRecord extends CommentRecord {
  authorSub: string
}
