<script setup lang="ts">
const { locale } = useI18n()

const { data: profile } = await useAsyncData(`about-profile-${locale.value}`, async () => {
  const rows = await queryImportedList('profile', locale.value)
  return rows[0] ?? null
})
</script>

<template>
  <section class="portfolio-shell text-toned">
    <header class="flex flex-col gap-2 text-center">
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted">
        <slot
          name="title"
          mdc-unwrap="p"
        />
      </h1>
      <p class="text-base italic text-muted sm:text-lg">
        <slot
          name="subtitle"
          mdc-unwrap="p"
        />
      </p>
    </header>
    <USeparator />

    <div class="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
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
