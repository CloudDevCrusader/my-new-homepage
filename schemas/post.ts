// Shared Zod v4 post frontmatter schema for hand-authored bilingual posts.
// Dependency-free except for zod so it loads under tsx, vitest and Nuxt's jiti.
// Posts live in content/{en,de}/posts/ as `posts_en` / `posts_de` collections
// (kept OUT of CONTENT_TYPES so the Notion importer never wipes them).
import { z } from 'zod'

export const postFrontmatterSchema = z.looseObject({
  id: z.string().nonempty(),
  title: z.string().nonempty(),
  description: z.string().optional(),
  date: z.string().optional(),
  updated: z.string().optional(),
  tags: z.array(z.string()).optional(),
  draft: z.boolean().optional(),
  images: z.array(z.string()).optional(),
  order: z.number().optional(),
})

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>
