<script setup lang="ts">
const { locale, t } = useI18n()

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
          class="flex flex-col gap-1 rounded-lg px-4 py-2 hover:bg-neutral-900 sm:flex-row sm:items-center sm:gap-2"
        >
          <span class="font-medium sm:whitespace-nowrap">{{ item.project.title }}</span>
          <div class="mx-2 hidden h-[0.1px] w-full bg-muted sm:block" />
          <span
            v-if="item.project.tags?.length"
            class="text-sm text-neutral-400 sm:whitespace-nowrap"
          >{{ item.project.tags.slice(0, 3).join(' · ') }}</span>
        </NuxtLinkLocale>
      </li>
    </ul>

    <div class="flex flex-wrap gap-6">
      <NuxtLinkLocale
        to="/works"
        class="font-newsreader italic text-white-shadow cursor-pointer"
      >
        {{ t('global.see_more') }} {{ t('navigation.works') }}
      </NuxtLinkLocale>
      <NuxtLinkLocale
        to="/writing"
        class="font-newsreader italic text-white-shadow cursor-pointer"
      >
        {{ t('global.see_more') }} {{ t('navigation.writing') }}
      </NuxtLinkLocale>
    </div>
  </section>
</template>
