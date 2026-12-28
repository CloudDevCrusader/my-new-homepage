<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const slug = computed(() => String(route.params.slug ?? ''))

const { data: result } = await useAsyncData(
  () => `post-${locale.value}-${slug.value}`,
  () => queryPostWithSource(locale.value, slug.value),
  { watch: [locale, slug] },
)

if (!result.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const page = computed(() => result.value?.page)
const sourceLocale = computed(() => result.value?.sourceLocale)
const isFallback = computed(() => locale.value !== 'en' && sourceLocale.value === 'en')
</script>

<template>
  <div>
    <FolioMeta
      v-if="page"
      :page
      :is-writing="true"
      :noindex="isFallback"
    />
    <article
      v-if="page"
      class="portfolio-shell"
    >
      <div class="flex flex-col gap-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <LayoutPageBreadcrumb :items="[{ label: t('navigation.posts'), to: localePath('/posts') }, { label: page.title }]" />
          <UButton
            :to="localePath('/posts')"
            variant="link"
            color="neutral"
            leading-icon="lucide:arrow-left"
            class="group w-fit px-0"
            :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:-translate-x-1 motion-reduce:transition-none' }"
            :label="t('posts.back_to_posts')"
          />
        </div>

        <UAlert
          v-if="isFallback"
          color="info"
          variant="subtle"
          icon="lucide:info"
          :description="t('posts.fallback_notice')"
        />

        <header class="flex flex-col gap-4">
          <h1 class="font-newsreader italic text-white-shadow text-4xl text-highlighted">
            {{ page.title }}
          </h1>
          <p
            v-if="page.description"
            class="text-sm leading-relaxed text-toned"
          >
            {{ page.description }}
          </p>
          <p
            v-if="page.date"
            class="font-mono text-xs uppercase tracking-wider text-muted"
          >
            {{ t('posts.published_on', { date: page.date }) }}
          </p>
          <ul
            v-if="page.tags?.length"
            class="flex flex-wrap gap-2"
          >
            <li
              v-for="tag in page.tags"
              :key="tag"
            >
              <UBadge
                :label="tag"
                color="neutral"
                variant="subtle"
                size="sm"
              />
            </li>
          </ul>
        </header>

        <USeparator />

        <div class="portfolio-prose">
          <ContentRenderer :value="page" />
        </div>

        <USeparator class="print:hidden" />
        <CommentsSection :post-slug="slug" />
      </div>
    </article>
  </div>
</template>
