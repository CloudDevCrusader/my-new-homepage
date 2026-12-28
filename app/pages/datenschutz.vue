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
    <LayoutPageBreadcrumb :items="[{ label: t('legal.datenschutz_title') }]" />
    <header class="flex flex-col gap-2">
      <p class="font-mono text-xs uppercase tracking-widest text-muted">
        {{ t('legal.datenschutz.subtitle') }}
      </p>
      <h1 class="font-newsreader text-4xl italic text-white-shadow text-highlighted">
        {{ t('legal.datenschutz_title') }}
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
          {{ t('legal.datenschutz.controller.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.controller.intro') }}
        </p>
        <address class="flex flex-col gap-1 not-italic text-sm leading-relaxed text-toned">
          <span class="font-medium text-highlighted">{{ appConfig.profile.name }}</span>
          <span class="text-warning">{{ t('legal.datenschutz.controller.street_todo') }}</span>
          <span class="text-warning">{{ t('legal.datenschutz.controller.city_todo') }}</span>
          <span>{{ t('legal.datenschutz.controller.country') }}</span>
          <span>
            {{ t('legal.datenschutz.controller.email_label') }}:
            <a
              :href="emailHref"
              class="text-highlighted underline underline-offset-4 transition-colors hover:text-primary"
            >
              {{ appConfig.profile.email }}
            </a>
          </span>
        </address>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.hosting.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.hosting.body') }}
        </p>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.hosting.logs_body') }}
        </p>
        <p class="text-sm leading-relaxed text-warning">
          {{ t('legal.datenschutz.hosting.dpa_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.cookies.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.cookies.no_tracking') }}
        </p>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.cookies.i18n_cookie') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.contact_processing.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.contact_processing.email_body') }}
        </p>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.contact_processing.form_body') }}
        </p>
        <p class="text-sm leading-relaxed text-warning">
          {{ t('legal.datenschutz.contact_processing.resend_todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.comments_auth.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.comments_auth.auth0_body') }}
        </p>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.comments_auth.redis_body') }}
        </p>
        <p class="text-sm leading-relaxed text-warning">
          {{ t('legal.datenschutz.comments_auth.todo') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.external_links.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.external_links.body') }}
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-highlighted">
          {{ t('legal.datenschutz.rights.heading') }}
        </h2>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.rights.intro') }}
        </p>
        <ul class="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-toned">
          <li
            v-for="key in rightKeys"
            :key="key"
          >
            {{ t(`legal.datenschutz.rights.items.${key}`) }}
          </li>
        </ul>
        <p class="text-sm leading-relaxed text-toned">
          {{ t('legal.datenschutz.rights.complaint_body') }}
        </p>
        <p class="text-sm leading-relaxed text-warning">
          {{ t('legal.datenschutz.rights.authority_todo') }}
        </p>
      </section>
    </div>

    <USeparator />

    <nav class="flex flex-wrap items-center justify-between gap-4">
      <UButton
        :to="$localePath('/impressum')"
        variant="link"
        color="neutral"
        trailing-icon="lucide:arrow-right"
        class="group px-0"
        :ui="{ trailingIcon: 'transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none' }"
        :label="t('legal.see_impressum')"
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
