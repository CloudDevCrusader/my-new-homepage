<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const slug = String(route.params.slug)

const { data: page } = await useAsyncData(`writing-${locale.value}-${slug}`, () =>
  queryImportedProject(locale.value, slug, 'personal'),
)

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
</script>

<template>
  <ProjectDetail
    v-if="page"
    :page
  />
</template>
