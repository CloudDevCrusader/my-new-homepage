<script setup lang="ts">
import type { ContentDeCollectionItem, ContentEnCollectionItem } from '@nuxt/content'
import type { PostPage } from '~~/app/composables/usePosts'
import { joinURL } from 'ufo'

const { page, isWriting, noindex } = defineProps<{
  page: ContentEnCollectionItem | ContentDeCollectionItem | ImportedPage | PostPage
  isWriting: boolean
  noindex?: boolean
}>()

const route = useRoute()
const { link, seo, profile, socials } = useAppConfig()

const pageSEO = computed(() => ({
  title: isWriting ? page?.title : page?.title || seo.title,
  description: isWriting ? page?.description : page?.description || seo.description,
}))

const pageUrl = computed(() => joinURL(seo.url, route.path))
const ogImageUrl = joinURL(seo.url, '/og.png')

const getTitleTemplate = (title: string | undefined) => {
  if (route.path === '/' || route.path === '/en' || route.path === '/de') return seo.title
  if (!title || title === seo.title) return seo.title
  return `${title} | ${profile.name}`
}

useSeoMeta({
  ogSiteName: seo.title,
  ogTitle: () => pageSEO.value.title,
  ogDescription: () => pageSEO.value.description,
  ogType: () => (isWriting ? 'article' : 'website'),
  ogUrl: () => pageUrl.value,
  ogImage: ogImageUrl,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: 'image/png',
  ogImageAlt: () => pageSEO.value.title || seo.title,
  author: profile.name,
  title: () => pageSEO.value.title,
  description: () => pageSEO.value.description,
  twitterTitle: () => pageSEO.value.title,
  twitterDescription: () => pageSEO.value.description,
  twitterCard: 'summary_large_image',
  twitterImage: ogImageUrl,
  twitterImageAlt: () => pageSEO.value.title || seo.title,
})

const personSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  'name': profile.name,
  'jobTitle': profile.job,
  'url': seo.url,
  'image': joinURL(seo.url, profile.picture),
  'email': profile.email,
  'sameAs': socials.linkedin ? [socials.linkedin] : [],
}))

useHead(() => ({
  title: pageSEO.value.title,
  titleTemplate: getTitleTemplate,
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
    { name: 'charset', content: 'utf-8' },
    { name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow' },
    { name: 'color-scheme', content: 'light dark' },
  ],
  link,
  script: [
    {
      key: 'person-jsonld',
      type: 'application/ld+json',
      innerHTML: JSON.stringify(personSchema.value),
    },
  ],
}))
</script>

<template>
  <slot />
</template>
