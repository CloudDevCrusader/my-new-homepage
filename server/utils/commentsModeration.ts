import type { H3Event } from 'h3'

import { POST_SLUG_REGEX } from '../../schemas/comment'

interface ModerationSuccess {
  ok: true
}

interface ModerationFailure {
  ok: false
  code: 'moderation_links' | 'moderation_scheme' | 'moderation_profanity'
}

export type ModerationResult = ModerationSuccess | ModerationFailure

type RuntimeConfigRecord = Record<string, unknown>

const DANGEROUS_SCHEME_REGEX = /(?:javascript|data|vbscript)\s*:/i
const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF]/g
const URL_REGEX = /(?:https?:\/\/|www\.)\S+/gi

// Keep this list deliberately conservative. Tokenization, rather than a
// substring search, is what prevents Scunthorpe-style false positives such as
// "class", "assessment", "document", "assignment", and "scrap".
const PROFANITY_WORDS = new Set([
  'ass',
  'asses',
  'fuck',
  'fucked',
  'fucker',
  'shit',
  'shitty',
  'bitch',
  'bitches',
  'asshole',
  'assholes',
  'cunt',
  'cunts',
  'dick',
  'pussy',
  'whore',
  'slut',
  'nigger',
  'faggot',
  'kike',
  'arsch',
  'arschloch',
  'fotze',
  'hure',
  'hurensohn',
  'scheisse',
  'scheiße',
  'verarsche',
  'verarscht',
])

function normalizeCommentText(text: string): string {
  return text.normalize('NFKC').replace(ZERO_WIDTH_REGEX, '')
}

function containsProfanity(normalizedText: string): boolean {
  // Unicode letters/numbers/underscore form words; punctuation and whitespace
  // form boundaries. This is equivalent to Unicode-safe word-boundary matching
  // without relying on JavaScript's ASCII-only \b behavior.
  const words = normalizedText.toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? []
  return words.some(word => PROFANITY_WORDS.has(word))
}

export function isAllowedPostSlug(event: H3Event, slug: string): boolean {
  if (typeof slug !== 'string' || !POST_SLUG_REGEX.test(slug))
    return false

  let config: RuntimeConfigRecord
  try {
    config = useRuntimeConfig(event) as RuntimeConfigRecord
  }
  catch {
    // Fail closed when the build-time allowlist is unavailable.
    return false
  }

  const allowedSlugs = config.postSlugs
  return Array.isArray(allowedSlugs)
    && allowedSlugs.some(candidate => candidate === slug)
}

export function isTooFastSubmission(
  startedAtMs: number,
  nowMs = Date.now(),
  minMs = 1500,
): boolean {
  return nowMs - startedAtMs < minMs
}

export function moderateCommentText(text: string): ModerationResult {
  const normalized = normalizeCommentText(text)

  if (DANGEROUS_SCHEME_REGEX.test(normalized))
    return { ok: false, code: 'moderation_scheme' }

  URL_REGEX.lastIndex = 0
  const urlCount = normalized.match(URL_REGEX)?.length ?? 0
  if (urlCount > 2)
    return { ok: false, code: 'moderation_links' }

  if (containsProfanity(normalized))
    return { ok: false, code: 'moderation_profanity' }

  return { ok: true }
}
