import { defineCollection } from '@nuxt/content'
import { asSeoCollection } from '@nuxtjs/seo/content'
import { z } from 'zod'
import { collectionSchema, CONTENT_TYPES, LOCALES } from './schemas/content-frontmatter'
import { postFrontmatterSchema } from './schemas/post'

const commonContentSchema = z.object({
  title: z.string().nonempty(),
  description: z.string().nonempty(),
  date: z.string().nonempty(),
})

// Imported Notion content: one <type>_<locale> collection per type, generated
// from the single shared schema (D-03, D-08). Note: the singular `project/` dir
// is unrelated to Canvas `projects/*.json`.
const importedCollections = Object.fromEntries(
  LOCALES.flatMap(locale =>
    CONTENT_TYPES.map(type => [
      `${type}_${locale}`,
      defineCollection({
        type: 'page',
        source: {
          include: `${locale}/${type}/*.md`,
          prefix: `/${type}`,
        },
        schema: collectionSchema,
      }),
    ]),
  ),
)

// Hand-authored bilingual posts (POST-01) live outside CONTENT_TYPES so the
// Notion importer never wipes them and importer schema/fallback tests stay
// untouched. `content_en` / `content_de` exclude these dirs via importedExcludes.
const postsCollections = Object.fromEntries(
  LOCALES.map(locale => [
    `posts_${locale}`,
    defineCollection({
      type: 'page',
      source: {
        include: `${locale}/posts/*.md`,
        prefix: '/posts',
      },
      schema: postFrontmatterSchema,
    }),
  ]),
)

const importedExcludes = (locale: string) => [
  ...CONTENT_TYPES.map(type => `${locale}/${type}/**`),
  `${locale}/posts/**`,
]

export const collections = {
  ...importedCollections,
  ...postsCollections,
  content_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'en/**/*.md',
        exclude: [...importedExcludes('en')],
        prefix: '/en',
      },
      schema: commonContentSchema,
    }),
  ),
  content_de: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'de/**/*.md',
        exclude: [...importedExcludes('de')],
        prefix: '/de',
      },
      schema: commonContentSchema,
    }),
  ),
}
