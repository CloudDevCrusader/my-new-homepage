<script setup lang="ts">
const { locale, t } = useI18n()
const localePath = useLocalePath()

// Featured (discretionary, no new frontmatter field): first 3 company projects by
// `order` plus the first 2 personal projects, instead of a `featured` flag.
const { data: featured } = await useAsyncData(`home-featured-${locale.value}`, async () => {
  const [company, personal] = await Promise.all([
    queryImportedProjects(locale.value, 'company'),
    queryImportedProjects(locale.value, 'personal'),
  ])
  return [
    ...company.slice(0, 3).map(project => ({ project, base: '/works' as const })),
    ...personal.slice(0, 2).map(project => ({ project, base: '/writing' as const })),
  ]
})

function slugOf(path: string) {
  return path.split('/').filter(Boolean).pop() as string
}
</script>

<template>
  <section
    data-aos="fade-up"
    data-aos-id="projects"
    class="flex w-full flex-col gap-6"
  >
    <h2 class="font-newsreader italic text-white-shadow text-2xl">
      {{ t('navigation.works') }} &amp; {{ t('navigation.writing') }}
    </h2>

    <ul
      v-if="featured?.length"
      class="flex w-full flex-col gap-3"
    >
      <li
        v-for="item in featured"
        :key="item.project.path"
      >
        <NuxtLinkLocale
          :to="`${item.base}/${slugOf(item.project.path)}`"
          class="flex flex-col gap-1 rounded-lg px-4 py-2 transition-colors hover:bg-elevated sm:flex-row sm:items-center sm:gap-2"
        >
          <span class="font-medium text-highlighted sm:whitespace-nowrap">{{ item.project.title }}</span>
          <USeparator class="mx-2 hidden flex-1 sm:block" />
          <span
            v-if="item.project.tags?.length"
            class="text-sm text-muted sm:whitespace-nowrap"
          >{{ item.project.tags.slice(0, 3).join(' · ') }}</span>
        </NuxtLinkLocale>
      </li>
    </ul>

    <div class="flex flex-wrap gap-6">
      <UButton
        :to="localePath('/works')"
        variant="link"
        color="primary"
        trailing-icon="lucide:arrow-right"
        class="px-0 font-newsreader italic text-base"
        :label="`${t('global.see_more')} ${t('navigation.works')}`"
      />
      <UButton
        :to="localePath('/writing')"
        variant="link"
        color="primary"
        trailing-icon="lucide:arrow-right"
        class="px-0 font-newsreader italic text-base"
        :label="`${t('global.see_more')} ${t('navigation.writing')}`"
      />
    </div>
  </section>
</template>
