<script setup lang="ts">
import type { Frontmatter } from '~~/schemas/content-frontmatter'
import { audioProviderLabel, resolveSafeAudioEmbed } from '~/utils/audioEmbeds'

type AudioEmbedEntry = NonNullable<Frontmatter['audioEmbeds']>[number]
type EmbedState = 'idle' | 'loading' | 'loaded' | 'error'

const { locale, t } = useI18n()

const { data: profile, status } = await useAsyncData(`home-sound-${locale.value}`, async () => {
  const rows = await queryImportedList('profile', locale.value)
  return rows[0] ?? null
})

const embeds = computed(() =>
  (profile.value?.audioEmbeds ?? []).flatMap((entry) => {
    const safe = resolveSafeAudioEmbed(entry)
    return safe ? [safe] : []
  }),
)

const embedStates = ref<Record<string, EmbedState>>({})

function stateOf(id: string): EmbedState {
  return embedStates.value[id] ?? 'idle'
}

function loadEmbed(id: string) {
  embedStates.value = {
    ...embedStates.value,
    [id]: 'loading',
  }
}

function onEmbedLoaded(id: string) {
  if (stateOf(id) !== 'idle') {
    embedStates.value = {
      ...embedStates.value,
      [id]: 'loaded',
    }
  }
}

function onEmbedError(id: string) {
  if (stateOf(id) !== 'idle') {
    embedStates.value = {
      ...embedStates.value,
      [id]: 'error',
    }
  }
}

function unloadEmbed(id: string) {
  embedStates.value = {
    ...embedStates.value,
    [id]: 'idle',
  }
}

function displayTitle(entry: AudioEmbedEntry): string {
  return entry.title?.trim() || audioProviderLabel(entry.provider)
}

function providerIcon(provider: AudioEmbedEntry['provider']): string {
  return provider === 'soundcloud' ? 'lucide:audio-lines' : 'lucide:disc-3'
}

function slotClass(provider: AudioEmbedEntry['provider']): string {
  return provider === 'soundcloud' ? 'h-[300px] w-full' : 'h-[180px] sm:h-[120px] w-full'
}

function printDisplayUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl)
    const nested = url.searchParams.get('url')
    if (url.hostname.toLowerCase() === 'w.soundcloud.com' && nested) {
      const target = new URL(nested)
      return `${target.hostname}${target.pathname}`
    }
    return `${url.hostname}${url.pathname}`
  }
  catch {
    return rawUrl
  }
}

const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

const routeLoading = useState<boolean>('route-loading', () => false)
const showSkeleton = computed(() => status.value === 'pending' || (hydrated.value && routeLoading.value))
</script>

<template>
  <div
    v-if="showSkeleton || embeds.length"
    class="w-full"
  >
    <div
      v-if="showSkeleton"
      aria-busy="true"
      data-testid="section-skeleton-sound"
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
        class="block h-8 w-36 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:hidden"
      />
      <div class="flex w-full flex-col gap-4 rounded-xl border border-default p-4">
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-12 w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-[300px] w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
        />
      </div>
      <div class="flex w-full flex-col gap-4 rounded-xl border border-default p-4">
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-12 w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
        />
        <USkeleton
          as="span"
          role="presentation"
          aria-hidden="true"
          class="block h-[180px] w-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none sm:h-[120px] print:hidden"
        />
      </div>
    </div>

    <section
      v-if="embeds.length"
      v-show="!showSkeleton"
      data-aos="fade-up"
      data-aos-id="live-sets"
      class="flex w-full flex-col gap-4"
    >
      <h2 class="font-newsreader italic text-white-shadow text-2xl">
        {{ t('global.sound.heading') }}
      </h2>
      <ul class="flex flex-col gap-4">
        <li
          v-for="embed in embeds"
          :key="embed.id"
        >
          <UCard
            variant="subtle"
            :data-testid="`audio-embed-card-${embed.provider}`"
          >
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex min-w-0 items-center gap-2">
                  <UIcon
                    :name="providerIcon(embed.provider)"
                    aria-hidden="true"
                    class="size-4 shrink-0 text-muted"
                  />
                  <span class="text-base font-semibold text-highlighted">
                    {{ displayTitle(embed) }}
                  </span>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <UButton
                    v-if="stateOf(embed.id) !== 'idle'"
                    type="button"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    icon="lucide:x"
                    class="print:hidden"
                    :data-testid="`audio-embed-unload-${embed.provider}`"
                    :label="t('global.sound.unload_player')"
                    @click="unloadEmbed(embed.id)"
                  />
                  <UButton
                    :to="embed.externalUrl"
                    external
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="link"
                    color="neutral"
                    size="xs"
                    trailing-icon="lucide:external-link"
                    class="print:hidden"
                    :label="t('global.sound.open_external', { provider: audioProviderLabel(embed.provider) })"
                  />
                </div>
              </div>
            </template>

            <div :class="[slotClass(embed.provider), 'print:hidden']">
              <div
                v-if="stateOf(embed.id) === 'idle'"
                class="flex size-full flex-col items-center justify-center gap-4 rounded-lg border border-default bg-muted/40 px-4 text-center print:hidden"
              >
                <p class="max-w-lg text-sm leading-normal text-toned">
                  {{ t('global.sound.privacy_notice', { provider: audioProviderLabel(embed.provider) }) }}
                </p>
                <UButton
                  type="button"
                  color="primary"
                  variant="solid"
                  size="sm"
                  icon="lucide:play"
                  :data-testid="`audio-embed-load-${embed.provider}`"
                  :label="t('global.sound.load_player', { provider: audioProviderLabel(embed.provider) })"
                  @click="loadEmbed(embed.id)"
                />
              </div>

              <div
                v-else-if="stateOf(embed.id) === 'error'"
                class="flex size-full items-center justify-center print:hidden"
              >
                <UAlert
                  role="alert"
                  color="error"
                  variant="subtle"
                  :description="t('global.sound.load_error', { provider: audioProviderLabel(embed.provider) })"
                  :ui="{
                    root: 'w-full px-4 py-2',
                    wrapper: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2',
                    actions: 'mt-0 shrink-0',
                  }"
                  class="print:hidden"
                >
                  <template #actions>
                    <UButton
                      :to="embed.externalUrl"
                      external
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      color="neutral"
                      size="xs"
                      trailing-icon="lucide:external-link"
                      class="shrink-0 self-start sm:self-center"
                      :label="t('global.sound.open_external', { provider: audioProviderLabel(embed.provider) })"
                    />
                  </template>
                </UAlert>
              </div>

              <div
                v-else-if="stateOf(embed.id) === 'loading' || stateOf(embed.id) === 'loaded'"
                :aria-busy="stateOf(embed.id) === 'loading' ? 'true' : undefined"
                class="grid size-full print:hidden"
              >
                <USkeleton
                  v-if="stateOf(embed.id) === 'loading'"
                  as="span"
                  role="presentation"
                  aria-hidden="true"
                  class="col-start-1 row-start-1 block size-full animate-pulse rounded-lg bg-accented motion-reduce:animate-none print:hidden"
                />
                <span
                  v-if="stateOf(embed.id) === 'loading'"
                  role="status"
                  aria-live="polite"
                  class="sr-only"
                >{{ t('global.section_loading') }}</span>
                <iframe
                  :src="embed.embedUrl"
                  :title="displayTitle(embed)"
                  class="col-start-1 row-start-1 size-full rounded-lg border-0"
                  allow="autoplay; encrypted-media"
                  loading="lazy"
                  referrerpolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                  @load="onEmbedLoaded(embed.id)"
                  @error="onEmbedError(embed.id)"
                />
              </div>
            </div>

            <div class="hidden print:flex print:flex-col print:gap-1 print:text-xs print:leading-normal print:text-toned">
              <p class="font-semibold text-highlighted">
                {{ displayTitle(embed) }} — {{ t('global.sound.print_fallback', { provider: audioProviderLabel(embed.provider) }) }}
              </p>
              <a
                :href="embed.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="break-all underline decoration-default underline-offset-2"
              >
                {{ printDisplayUrl(embed.externalUrl) }}
              </a>
            </div>
          </UCard>
        </li>
      </ul>
    </section>
  </div>
</template>
