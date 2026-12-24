// Nitro handler for POST /api/emails/send.
// Enforces rate limiting, Zod v4 input validation, HTML escaping, replyTo
// forwarding, lazy Resend initialization, and proper HTTP error responses.
import type { H3Event } from 'h3'
import { createError, defineEventHandler, readBody } from 'h3'
import { Resend } from 'resend'

import { contactRequestSchema } from '../../schemas/contact'
import { createRateLimiter } from '../utils/rateLimit'

const contactRateLimiter = createRateLimiter({
  namespace: 'contact-email-v1',
  windowMax: 5,
  windowMs: 10 * 60 * 1000,
  burstMax: 2,
  burstMs: 60 * 1000,
})

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  '\'': '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch] ?? ch)
}

function isHttpError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'statusCode' in err
}

export default defineEventHandler(async (event: H3Event) => {
  // 1. Per-IP sliding-window rate limit
  contactRateLimiter.enforce(event)

  // 2. Verify email service configuration
  const config = useRuntimeConfig(event)
  const apiKey = (config.resendApiKey as string | undefined) || process.env.NUXT_PRIVATE_RESEND_API_KEY || ''
  if (!apiKey) {
    throw createError({ statusCode: 503, statusMessage: 'Contact service not configured' })
  }

  // 3. Parse and validate request body
  let body: unknown
  try {
    body = await readBody(event)
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact request' })
  }

  const parsed = contactRequestSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact request' })
  }

  const { email, subject, message, phone, fullname } = parsed.data
  const safeName = escapeHtml(fullname)
  const safeEmail = escapeHtml(email)
  const safePhone = escapeHtml(phone || '—')
  const safeSubject = escapeHtml(subject)
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br>')

  try {
    const resend = new Resend(apiKey)
    const { data, error } = await resend.emails.send({
      from: config.contactFrom,
      to: [config.contactTo],
      replyTo: email,
      subject: 'New message from markuswagner.cloud',
      text: [
        'A new message was sent via the contact form on markuswagner.cloud.',
        '',
        `Name: ${fullname}`,
        `Email: ${email}`,
        `Phone: ${phone || '—'}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message,
      ].join('\n'),
      html: [
        '<p>A new message was sent via the contact form on markuswagner.cloud.</p>',
        '<p>Details:</p>',
        '<ul>',
        `  <li>Name: ${safeName}</li>`,
        `  <li>Email: ${safeEmail}</li>`,
        `  <li>Phone: ${safePhone}</li>`,
        `  <li>Subject: ${safeSubject}</li>`,
        `  <li>Message: ${safeMessageHtml}</li>`,
        '</ul>',
      ].join('\n'),
    })

    if (error || !data) {
      console.error('[emails/send] Resend API error:', error?.name ?? 'unknown')
      throw createError({ statusCode: 502, statusMessage: 'Failed to send message' })
    }

    return { id: data.id }
  }
  catch (err) {
    if (isHttpError(err))
      throw err
    console.error('[emails/send] Unexpected error sending contact email')
    throw createError({ statusCode: 500, statusMessage: 'Failed to send message' })
  }
})
