<script setup lang="ts">
import type { ContentDeCollectionItem, ContentEnCollectionItem } from '@nuxt/content'

const { page, isWriting, noindex } = defineProps<{
  page: ContentEnCollectionItem | ContentDeCollectionItem | ImportedPage
  isWriting: boolean
  noindex?: boolean
}>()

const route = useRoute()
const { link, seo, profile } = useAppConfig()

const pageSEO = computed(() => ({
  title: isWriting ? page?.title : page?.title || seo.title,
  description: isWriting ? page?.description : page?.description || seo.description,
}))

const getTitleTemplate = (title: string | undefined) => {
  if (route.path === '/' || route.path === '/en' || route.path === '/de') return seo.title
  if (!title || title === seo.title) return seo.title
  if (isWriting) return `${title} | ${profile.name}`
  return `${title} | ${profile.name}`
}

useSeoMeta({
  ogSiteName: seo.title,
  ogTitle: pageSEO.value.title,
  ogDescription: pageSEO.value.description,
  ogType: isWriting ? 'article' : 'website',
  ogUrl: seo.url,
  author: profile.name,
  title: pageSEO.value.title,
  description: pageSEO.value.description,
  twitterTitle: pageSEO.value.title,
  twitterDescription: pageSEO.value.description,
  twitterCard: 'summary_large_image',
})

useHead({
  title: pageSEO.value.title,
  titleTemplate: getTitleTemplate,
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
    { name: 'charset', content: 'utf-8' },
    { name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow' },
    { name: 'color-scheme', content: 'light dark' },
  ],
  link,
})

defineOgImage({ url: 'https://markuswagner.cloud/og.png', width: 1200, height: 630, alt: 'Home image' })
</script>

<template>
  <slot />
</template>
