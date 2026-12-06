<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import { CONTENT_TYPES } from '~~/schemas/content-frontmatter'

const route = useRoute()
const { locale } = useI18n()

const type = String(route.params.type)
const slug = String(route.params.slug)

// T-02-07: only allow-listed types may select a collection name.
if (!(CONTENT_TYPES as readonly string[]).includes(type))
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const path = `/imported/${type}/${slug}`

const { data: page } = await useAsyncData(`imported-${locale.value}-${type}-${slug}`, async () => {
  const localized = await queryCollection(`${type}_${locale.value}` as keyof Collections).path(path).first()
  if (localized)
    return localized
  return await queryCollection(`${type}_en` as keyof Collections).path(path).first()
})

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
</script>

<template>
  <div v-if="page">
    <ContentRenderer :value="page" />
  </div>
</template>
