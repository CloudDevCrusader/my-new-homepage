<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import { withLeadingSlash, joinURL } from 'ufo'

const route = useRoute()
const { locale, localeProperties, t } = useI18n()

const slug = computed(() => Array.isArray(route.params.slug) ? route.params.slug as string[] : [route.params.slug as string])
const path = computed(() => withLeadingSlash(joinURL(locale.value, ...slug.value)))
const collection = computed(() => `content_${locale.value}` as keyof Collections)

const { data: page } = await useAsyncData(
  () => path.value,
  async () =>
    await queryCollection(collection.value).path(path.value).first() as Collections['content_en'] | Collections['content_de'],
  { watch: [collection, path] },
)

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const { profile } = useAppConfig()

const { copy } = useClipboard()
const toast = useToast()

defineShortcuts({
  meta_o: {
    usingInput: false,
    handler: async () => {
      try {
        await copy(profile.email!)
        toast.add({ title: t('global.email_copied'), color: 'success' })
      }
      catch {
        toast.add({ title: t('global.errors.copy_failed'), color: 'error', icon: 'lucide:alert-circle' })
      }
    },
  },
})
</script>

<template>
  <div>
    <template v-if="page">
      <FolioMeta
        :page
        :is-writing="route.path.includes('/writing/')"
      />
      <ContentRenderer
        :dir="localeProperties?.dir ?? 'ltr'"
        :value="page"
      />
    </template>
  </div>
</template>
