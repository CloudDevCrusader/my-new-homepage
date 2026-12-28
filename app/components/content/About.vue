<script setup lang="ts">
const { locale, t } = useI18n()
const routeLoading = useState<boolean>('route-loading', () => false)
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

const { data: profile, status } = await useAsyncData(`about-profile-${locale.value}`, async () => {
  const rows = await queryImportedList('profile', locale.value)
  return rows[0] ?? null
})

const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))
</script>

<template>
  <section class="portfolio-shell text-toned">
    <LayoutPageBreadcrumb :items="[{ label: t('navigation.about') }]" />
    <header class="flex flex-col gap-2 text-center">
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted">
        <slot
          name="title"
          unwrap="p"
        />
      </h1>
      <p class="text-base italic text-muted sm:text-lg">
        <slot
          name="subtitle"
          unwrap="p"
        />
      </p>
    </header>
    <USeparator />

    <div
      v-if="showSkeleton"
      data-testid="section-skeleton-about"
      aria-busy="true"
      class="flex flex-col items-center gap-8 sm:flex-row sm:items-start print:hidden"
    >
      <span
        role="status"
        aria-live="polite"
        class="sr-only"
      >{{ t('global.section_loading') }}</span>
      <USkeleton
        as="span"
        role="presentation"
        aria-hidden="true"
        class="block size-32 shrink-0 animate-pulse rounded-full bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex w-full flex-1 flex-col gap-4">
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-11/12 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-full animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-4 w-4/5 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
    </div>

    <div
      v-show="!showSkeleton"
      class="flex flex-col items-center gap-8 sm:flex-row sm:items-start"
    >
      <AboutProfilePicture class="shrink-0" />
      <div
        v-if="profile"
        class="portfolio-prose flex-1"
      >
        <ContentRenderer :value="profile" />
      </div>
    </div>

    <USeparator />

    <AboutCertifications />
  </section>
</template>
