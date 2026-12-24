// Shared Zod v4 contact form schema used by Contact.vue and POST /api/emails/send.
import { z } from 'zod'

export interface ContactValidationMessages {
  fullname?: string
  email?: string
  subject?: string
  message?: string
}

const noHeaderNewlines = (value: string) => !/[\r\n]/.test(value)

export function createContactSchema(messages: ContactValidationMessages = {}) {
  return z.object({
    fullname: z
      .string()
      .trim()
      .min(3, messages.fullname)
      .max(120)
      .refine(noHeaderNewlines, 'Invalid characters'),
    email: z
      .email(messages.email)
      .max(254)
      .refine(noHeaderNewlines, 'Invalid characters'),
    phone: z
      .string()
      .trim()
      .max(40)
      .refine(noHeaderNewlines, 'Invalid characters')
      .optional()
      .or(z.literal('')),
    subject: z
      .string()
      .trim()
      .min(5, messages.subject)
      .max(200)
      .refine(noHeaderNewlines, 'Invalid characters'),
    message: z
      .string()
      .trim()
      .min(10, messages.message)
      .max(5000),
  })
}

export const contactRequestSchema = createContactSchema()

export type ContactRequest = z.infer<typeof contactRequestSchema>
