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
    <header class="flex flex-col gap-2">
      <p class="font-mono text-xs uppercase tracking-widest text-neutral-400">
        {{ t('legal.impressum.subtitle') }}
      </p>
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-white">
        {{ t('legal.impressum_title') }}
      </h1>
    </header>

    <PrimeDivider class="portfolio-divider" />

    <div
      role="note"
      class="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed text-amber-200"
    >
      {{ t('legal.draft_notice') }}
    </div>

    <div class="flex flex-col gap-8">
      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.provider.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.impressum.provider.intro') }}
        </p>
        <address class="flex flex-col gap-1 not-italic text-sm leading-relaxed text-neutral-300">
          <span class="font-medium text-white">{{ appConfig.profile.name }}</span>
          <span class="text-amber-200">{{ t('legal.impressum.provider.street_todo') }}</span>
          <span class="text-amber-200">{{ t('legal.impressum.provider.city_todo') }}</span>
          <span>{{ t('legal.impressum.provider.country') }}</span>
        </address>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.contact.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          <span>{{ t('legal.impressum.contact.email_label') }}: </span>
          <a
            :href="emailHref"
            class="text-white underline underline-offset-4 transition-colors hover:text-neutral-200"
          >
            {{ appConfig.profile.email }}
          </a>
        </p>
        <p class="text-sm leading-relaxed text-amber-200">
          <span class="text-neutral-300">{{ t('legal.impressum.contact.second_channel_label') }}: </span>
          {{ t('legal.impressum.contact.second_channel_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.vat.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-amber-200">
          {{ t('legal.impressum.vat.body_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.editorial.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.impressum.editorial.intro') }}
        </p>
        <p class="text-sm leading-relaxed text-neutral-300">
          <span class="font-medium text-white">{{ appConfig.profile.name }}</span>
          <span> — </span>
          <span class="text-amber-200">{{ t('legal.impressum.editorial.address_todo') }}</span>
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.liability_content.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.impressum.liability_content.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.liability_links.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.impressum.liability_links.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.impressum.copyright.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.impressum.copyright.body') }}
        </p>
      </section>
    </div>

    <PrimeDivider class="portfolio-divider" />

    <nav class="flex flex-wrap items-center justify-between gap-4 text-sm text-neutral-400">
      <NuxtLinkLocale
        to="/datenschutz"
        class="underline underline-offset-4 transition-colors hover:text-white"
      >
        {{ t('legal.see_datenschutz') }}
      </NuxtLinkLocale>
      <NuxtLinkLocale
        to="/"
        class="transition-colors hover:text-white"
      >
        {{ t('legal.back_to_home') }}
      </NuxtLinkLocale>
    </nav>
  </section>
</template>
