<template>
  <div class="mt-6 pb-20">
    <Divider />
    <footer class="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6">
      <Logo />
      <nav
        :aria-label="$t('legal.footer_nav_label')"
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted"
      >
        <NuxtLinkLocale
          to="/cv"
          class="transition-colors hover:text-highlighted"
        >
          {{ $t('navigation.cv') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          to="/impressum"
          class="transition-colors hover:text-highlighted"
        >
          {{ $t('legal.impressum_title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale
          to="/datenschutz"
          class="transition-colors hover:text-highlighted"
        >
          {{ $t('legal.datenschutz_title') }}
        </NuxtLinkLocale>
      </nav>
      <span class="text-center text-sm text-muted">
        © {{ new Date().getFullYear() }}, Markus Wagner - {{ $t("global.all_rights_reserved") }}.
      </span>
    </footer>
  </div>
</template>
