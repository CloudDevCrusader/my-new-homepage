<script setup lang="ts">
const { t } = useI18n()
const appConfig = useAppConfig()

const emailHref = computed(() => `mailto:${appConfig.profile.email}`)

const rightKeys = [
  'access',
  'rectification',
  'erasure',
  'restriction',
  'portability',
  'objection',
  'withdrawal',
] as const

useSeoMeta({
  title: () => t('legal.datenschutz.meta_title'),
  description: () => t('legal.datenschutz.meta_description'),
  robots: 'index, follow',
})
</script>

<template>
  <section class="portfolio-shell">
    <header class="flex flex-col gap-2">
      <p class="font-mono text-xs uppercase tracking-widest text-neutral-400">
        {{ t('legal.datenschutz.subtitle') }}
      </p>
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-white">
        {{ t('legal.datenschutz_title') }}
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
          {{ t('legal.datenschutz.controller.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.controller.intro') }}
        </p>
        <address class="flex flex-col gap-1 not-italic text-sm leading-relaxed text-neutral-300">
          <span class="font-medium text-white">{{ appConfig.profile.name }}</span>
          <span class="text-amber-200">{{ t('legal.datenschutz.controller.street_todo') }}</span>
          <span class="text-amber-200">{{ t('legal.datenschutz.controller.city_todo') }}</span>
          <span>{{ t('legal.datenschutz.controller.country') }}</span>
          <span>
            {{ t('legal.datenschutz.controller.email_label') }}:
            <a
              :href="emailHref"
              class="text-white underline underline-offset-4 transition-colors hover:text-neutral-200"
            >
              {{ appConfig.profile.email }}
            </a>
          </span>
        </address>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.datenschutz.hosting.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.hosting.body') }}
        </p>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.hosting.logs_body') }}
        </p>
        <p class="text-sm leading-relaxed text-amber-200">
          {{ t('legal.datenschutz.hosting.dpa_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.datenschutz.cookies.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.cookies.no_tracking') }}
        </p>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.cookies.i18n_cookie') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.datenschutz.contact_processing.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.contact_processing.email_body') }}
        </p>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.contact_processing.form_body') }}
        </p>
        <p class="text-sm leading-relaxed text-amber-200">
          {{ t('legal.datenschutz.contact_processing.resend_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.datenschutz.external_links.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.external_links.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-white/95">
          {{ t('legal.datenschutz.rights.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.rights.intro') }}
        </p>
        <ul class="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-neutral-300">
          <li
            v-for="key in rightKeys"
            :key="key"
          >
            {{ t(`legal.datenschutz.rights.items.${key}`) }}
          </li>
        </ul>
        <p class="text-sm leading-relaxed text-neutral-300">
          {{ t('legal.datenschutz.rights.complaint_body') }}
        </p>
        <p class="text-sm leading-relaxed text-amber-200">
          {{ t('legal.datenschutz.rights.authority_todo') }}
        </p>
      </section>
    </div>

    <PrimeDivider class="portfolio-divider" />

    <nav class="flex flex-wrap items-center justify-between gap-4 text-sm text-neutral-400">
      <NuxtLinkLocale
        to="/impressum"
        class="underline underline-offset-4 transition-colors hover:text-white"
      >
        {{ t('legal.see_impressum') }}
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
