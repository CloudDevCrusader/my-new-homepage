import { defineCollection } from '@nuxt/content'
import { asSeoCollection } from '@nuxtjs/seo/content'
import { z } from 'zod'
import { collectionSchema, CONTENT_TYPES, LOCALES } from './schemas/content-frontmatter'

const commonContentSchema = z.object({
  title: z.string().nonempty(),
  description: z.string().nonempty(),
  date: z.string().nonempty(),
})

const commonArticleSchema = z.object({
  title: z.string().nonempty(),
  description: z.string().nonempty(),
  date: z.string().nonempty(),
  image: z.string().url(),
  readingTime: z.string().nonempty(),
  tags: z.array(z.string().nonempty()),
})

const commonProjectSchema = z.object({
  name: z.string().nonempty(),
  image: z.string().url(),
  link: z.string().url(),
  release: z.string().nonempty(),
  date: z.string().nonempty(),
  featured: z.boolean().optional(),
})

const commonFaqSchema = z.object({
  title: z.string().nonempty(),
  subtitle: z.string().nonempty(),
  faqQuestions: z.array(
    z.object({
      title: z.string().nonempty(),
      questions: z.array(
        z.object({
          label: z.string().nonempty(),
          content: z.string().nonempty(),
        }),
      ),
    }),
  ),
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
          prefix: `/imported/${type}`,
        },
        schema: collectionSchema,
      }),
    ]),
  ),
)

const importedExcludes = (locale: string) => CONTENT_TYPES.map(type => `${locale}/${type}/**`)

export const collections = {
  ...importedCollections,
  content_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'en/**/*.md',
        exclude: ['en/articles/*.md', ...importedExcludes('en')],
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
        exclude: ['de/articles/*.md', ...importedExcludes('de')],
        prefix: '/de',
      },
      schema: commonContentSchema,
    }),
  ),
  articles_en: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'en/articles/*.md',
        prefix: '/en/articles',
      },
      schema: commonArticleSchema,
    }),
  ),
  articles_de: defineCollection(
    asSeoCollection({
      type: 'page',
      source: {
        include: 'de/articles/*.md',
        prefix: '/de/articles',
      },
      schema: commonArticleSchema,
    }),
  ),
  projects_en: defineCollection(
    asSeoCollection({
      type: 'data',
      source: 'en/projects/*.json',
      schema: commonProjectSchema,
    }),
  ),
  projects_de: defineCollection(
    asSeoCollection({
      type: 'data',
      source: 'de/projects/*.json',
      schema: commonProjectSchema,
    }),
  ),
  stack: defineCollection({
    type: 'data',
    source: 'stack.json',
    schema: z.object({
      items: z.array(
        z.object({
          name: z.string().nonempty(),
          link: z.string().url(),
          icon: z.string().nonempty(),
        }),
      ),
    }),
  }),
  faq_en: defineCollection({
    type: 'data',
    source: 'en/faq.json',
    schema: commonFaqSchema,
  }),
  faq_de: defineCollection({
    type: 'data',
    source: 'de/faq.json',
    schema: commonFaqSchema,
  }),
}
