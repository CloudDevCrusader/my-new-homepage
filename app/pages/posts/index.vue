<script setup lang="ts">
const { locale, t } = useI18n()
const { data: posts } = await useAsyncData(`posts-list-source-${locale.value}`, () =>
  queryPostsWithSource(locale.value),
)

useSeoMeta({
  title: () => t('navigation.posts'),
  description: () => t('posts.description'),
  robots: () => posts.value?.hasFallback ? 'noindex, follow' : 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <LayoutPageBreadcrumb :items="[{ label: t('navigation.posts') }]" />
    <header class="flex flex-wrap items-baseline gap-2">
      <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
        {{ t('navigation.posts') }}
      </h1>
      <UBadge
        v-if="posts?.rows.length"
        :label="String(posts.rows.length)"
        color="primary"
        variant="subtle"
        size="sm"
        class="font-mono"
      />
    </header>
    <USeparator />
    <PostList />
  </section>
</template>
