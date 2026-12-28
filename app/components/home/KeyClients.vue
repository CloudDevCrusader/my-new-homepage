<script setup lang="ts">
const { locale, t } = useI18n()

const { data: profile, status } = await useAsyncData(`home-clients-${locale.value}`, async () => {
  const rows = await queryImportedList('profile', locale.value)
  return rows[0] ?? null
})

const clients = computed(() =>
  (profile.value?.clients ?? []).filter(client =>
    Boolean(client?.id?.trim())
    && Boolean(client?.name?.trim())
    && typeof client?.logo === 'string'
    && client.logo.startsWith('/notion/'),
  ),
)

const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

const routeLoading = useState<boolean>('route-loading', () => false)
const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))
</script>

<template>
  <div
    v-if="showSkeleton || clients.length"
    class="w-full"
  >
    <div
      v-if="showSkeleton"
      aria-busy="true"
      data-testid="section-skeleton-clients"
      class="flex w-full flex-col gap-4 print:hidden"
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
        class="block h-8 w-40 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <USkeleton
          v-for="n in 8"
          :key="n"
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-24 w-full animate-pulse rounded-xl bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
    </div>

    <section
      v-if="clients.length"
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="key-clients"
      class="flex w-full flex-col gap-4"
    >
      <h2 class="font-newsreader italic text-white-shadow text-2xl">
        {{ t('global.clients.heading') }}
      </h2>
      <p class="text-sm leading-normal text-toned">
        {{ t('global.clients.subtitle') }}
      </p>
      <ul class="grid grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4 print:gap-2">
        <li
          v-for="client in clients"
          :key="client.id"
          data-testid="client-logo-plate"
          class="flex h-24 items-center justify-center rounded-xl border border-default bg-white p-4 ring-1 ring-black/5 print:break-inside-avoid print:border-neutral-300 print:bg-white print:shadow-none print:ring-0"
        >
          <ZoomableImage
            :src="client.logo"
            :alt="client.name"
            :thumb-width="240"
            :quality="85"
            loading="lazy"
            :zoomable="false"
            img-class="max-h-14 w-auto max-w-full object-contain"
          />
        </li>
      </ul>
    </section>
  </div>
</template>
