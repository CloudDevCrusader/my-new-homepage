<script setup lang="ts">
const { profile } = useAppConfig()
</script>

<template>
  <div class="mt-8 pb-24 sm:pb-6">
    <USeparator />
    <footer class="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6">
      <Logo />
      <nav
        :aria-label="$t('legal.footer_nav_label')"
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted"
      >
        <NuxtLinkLocale
          to="/cv"
          class="transition-colors duration-200 hover:text-primary"
        >
          {{ $t('navigation.cv') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          to="/posts"
          class="transition-colors duration-200 hover:text-primary"
        >
          {{ $t('navigation.posts') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          to="/impressum"
          class="transition-colors duration-200 hover:text-primary"
        >
          {{ $t('legal.impressum_title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          to="/datenschutz"
          class="transition-colors duration-200 hover:text-primary"
        >
          {{ $t('legal.datenschutz_title') }}
        </NuxtLinkLocale>
      </nav>
      <span class="text-center text-sm text-muted">
        © {{ new Date().getFullYear() }}, {{ profile.name }} - {{ $t("global.all_rights_reserved") }}.
      </span>
    </footer>
  </div>
</template>
