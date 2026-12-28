// Shared frontmatter schema for the Notion importer and content.config.ts.
// Keep this module dependency-free except for zod so it loads under tsx,
// vitest and Nuxt's jiti.
import { z } from 'zod'

export const LOCALES = ['en', 'de'] as const
export const CONTENT_TYPES = ['experience', 'education', 'skills', 'certifications', 'project', 'profile'] as const

// Only id and title are required (MODEL-02). Loose: unknown keys pass through.
export const frontmatterSchema = z.looseObject({
  id: z.string().nonempty(),
  title: z.string().nonempty(),
  type: z.string().optional(),
  order: z.number().optional(),
  // Optional merged CSV columns (D-06).
  kind: z.string().optional(),
  date: z.string().optional(),
  milestone: z.string().optional(),
  participation: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  url: z.string().optional(),
  link: z.string().optional(),
  images: z.array(z.string()).optional(),
  // Experience role fields (Phase 4, D-02); `kind` is reused for freelance/part-time.
  from: z.string().optional(),
  to: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
  logo: z.string().optional(),
  // Allowlisted contact entries (profile page only, D-02).
  contact: z.array(z.object({
    type: z.enum(['email', 'linkedin', 'phone']),
    label: z.string(),
    value: z.string(),
    href: z.string(),
  })).optional(),
  // Key Client logos extracted from the root Notion export (CLNT-01).
  clients: z.array(z.object({
    id: z.string().nonempty(),
    name: z.string().nonempty(),
    logo: z.string().nonempty(),
  })).optional(),
  // Allowlisted audio embeds extracted from My Sound (SOUND-01).
  audioEmbeds: z.array(z.object({
    id: z.string().nonempty(),
    provider: z.enum(['soundcloud', 'mixcloud']),
    title: z.string().nonempty().optional(),
    embedUrl: z.string().nonempty(),
    externalUrl: z.string().nonempty(),
  })).optional(),
})

export type Frontmatter = z.infer<typeof frontmatterSchema>

// `id` experiment (Phase 2, plan 01, research Pitfall 2): a collection using this
// schema with an `id` frontmatter key builds fine under `nuxt prepare` and
// `nuxt generate`. Nuxt Content does NOT conflict, but it keeps its own
// path-derived row id and the frontmatter `id` value is NOT stored (not in
// columns, not in meta). So `id` is safe to emit; use it importer-side only,
// do not rely on querying it from Nuxt Content.
export const collectionSchema = frontmatterSchema
