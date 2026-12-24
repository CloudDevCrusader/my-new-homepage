<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const slug = computed(() => String(route.params.slug ?? ''))

const { data: result } = await useAsyncData(
  () => `works-${locale.value}-${slug.value}`,
  () => queryImportedProjectWithSource(locale.value, slug.value, 'company'),
  { watch: [locale, slug] },
)

if (!result.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const page = computed(() => result.value?.page)
const sourceLocale = computed(() => result.value?.sourceLocale)
</script>

<template>
  <div>
    <FolioMeta
      v-if="page"
      :page
      :is-writing="false"
      :noindex="locale !== 'en' && sourceLocale === 'en'"
    />
    <ProjectDetail
      v-if="page"
      :page
      back-to="/works"
    />
  </div>
</template>
