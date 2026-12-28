<script setup lang="ts">
const { t } = useI18n()
const appConfig = useAppConfig()

const emailHref = computed(() => `mailto:${appConfig.profile.email}`)

useSeoMeta({
  title: () => t('legal.impressum.meta_title'),
  description: () => t('legal.impressum.meta_description'),
  robots: 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <LayoutPageBreadcrumb :items="[{ label: t('legal.impressum_title') }]" />
    <header class="flex flex-col gap-2">
      <p class="font-mono text-xs uppercase tracking-widest text-muted">
        {{ t('legal.impressum.subtitle') }}
      </p>
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted">
        {{ t('legal.impressum_title') }}
      </h1>
    </header>

    <USeparator />

    <UAlert
      role="note"
      color="warning"
      variant="subtle"
      icon="lucide:triangle-alert"
      :description="t('legal.draft_notice')"
    />

    <div class="flex flex-col gap-8">
      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.provider.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.impressum.provider.intro') }}
        </p>
        <address class="flex flex-col gap-1 not-italic text-sm leading-relaxed text-toned">
          <span class="font-medium text-highlighted">{{ appConfig.profile.name }}</span>
          <span class="text-warning">{{ t('legal.impressum.provider.street_todo') }}</span>
          <span class="text-warning">{{ t('legal.impressum.provider.city_todo') }}</span>
          <span>{{ t('legal.impressum.provider.country') }}</span>
        </address>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.contact.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          <span>{{ t('legal.impressum.contact.email_label') }}: </span>
          <a
            :href="emailHref"
            class="text-highlighted underline underline-offset-4 transition-colors hover:text-primary"
          >
            {{ appConfig.profile.email }}
          </a>
        </p>
        <p class="text-sm leading-relaxed text-warning">
          <span class="text-toned">{{ t('legal.impressum.contact.second_channel_label') }}: </span>
          {{ t('legal.impressum.contact.second_channel_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.vat.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-warning">
          {{ t('legal.impressum.vat.body_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.editorial.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.impressum.editorial.intro') }}
        </p>
        <p class="text-sm leading-relaxed text-toned">
          <span class="font-medium text-highlighted">{{ appConfig.profile.name }}</span>
          <span> — </span>
          <span class="text-warning">{{ t('legal.impressum.editorial.address_todo') }}</span>
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.liability_content.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.impressum.liability_content.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.liability_links.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.impressum.liability_links.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.impressum.copyright.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.impressum.copyright.body') }}
        </p>
      </section>
    </div>

    <USeparator />

    <nav class="flex flex-wrap items-center justify-between gap-4">
      <UButton
        :to="$localePath('/datenschutz')"
        variant="link"
        color="neutral"
        trailing-icon="lucide:arrow-right"
        class="group px-0"
        :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
        :label="t('legal.see_datenschutz')"
      />
      <UButton
        :to="$localePath('/')"
        variant="link"
        color="neutral"
        leading-icon="lucide:arrow-left"
        class="group px-0"
        :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:-translate-x-1 motion-reduce:transition-none' }"
        :label="t('legal.back_to_home')"
      />
    </nav>
  </section>
</template>
