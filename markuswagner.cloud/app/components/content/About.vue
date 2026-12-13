<script setup lang="ts">
const { locale } = useI18n()

const { data: profile } = await useAsyncData(`about-profile-${locale.value}`, async () => {
  const rows = await queryImportedList('profile', locale.value)
  return rows[0] ?? null
})
</script>

<template>
  <section class="mx-auto mt-4 flex max-w-4xl flex-col p-7 sm:mt-20 text-[var(--ui-text-toned)]">
    <h1 class="font-newsreader italic text-white-shadow text-center text-4xl">
      <slot
        name="title"
        mdc-unwrap="p"
      />
    </h1>
    <h2 class="text-center text-lg font-extralight italic text-muted">
      <slot
        name="subtitle"
        mdc-unwrap="p"
      />
    </h2>
    <Divider class="mb-8 mt-2" />

    <div
      v-if="profile"
      class="text-sm leading-relaxed text-neutral-300 [&_a]:break-words [&_a]:text-white/80 [&_a]:underline [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white/85 [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-white/85 [&_hr]:my-6 [&_hr]:border-white/10 [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-2 [&_strong]:text-white/90 [&_ul]:mt-2"
    >
      <ContentRenderer :value="profile" />
    </div>

    <Divider class="my-8" />

    <AboutCertifications />
  </section>
</template>
