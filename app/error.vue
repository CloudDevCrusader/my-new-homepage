<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: Partial<NuxtError>
}>()

const route = useRoute()
const router = useRouter()
const toast = useToast()

onMounted(() => {
  // The default layout can briefly mount before a page-level createError(404)
  // replaces the app with this error screen; its TourOverlay may already have
  // queued the discovery-tour invite toast in the shared toast state. Error
  // screens must never show it (09-02 design decision), so remove it here.
  toast.remove(TOUR_INVITE_TOAST_ID)
})

const isGerman = computed(() => route.path === '/de' || route.path.startsWith('/de/'))
const isNotFound = computed(() => props.error?.statusCode === 404)
const homePath = computed(() => (isGerman.value ? '/de' : '/en'))

useHead(() => ({
  htmlAttrs: {
    lang: isGerman.value ? 'de' : 'en',
  },
}))

const statusMessage = computed(() => {
  if (isNotFound.value && (!props.error?.statusMessage || props.error.statusMessage === 'Page not found'))
    return isGerman.value ? 'Seite nicht gefunden' : 'Page not found'
  if (props.error?.statusMessage)
    return props.error.statusMessage
  if (props.error?.message)
    return props.error.message
  if (isNotFound.value)
    return isGerman.value ? 'Seite nicht gefunden' : 'Page not found'
  return isGerman.value ? 'Etwas ist schiefgelaufen' : 'Something went wrong'
})

const errorDescription = computed(() => {
  if (isNotFound.value) {
    return isGerman.value
      ? 'Die gesuchte Seite konnte leider nicht gefunden werden.'
      : 'Sorry, we couldn’t find the page you’re looking for.'
  }
  return isGerman.value
    ? 'Ein unerwarteter Fehler hat das Laden dieser Seite verhindert.'
    : 'An unexpected error prevented this page from rendering properly.'
})

const reloadLabel = computed(() => (isGerman.value ? 'Seite neu laden' : 'Reload page'))
const homeLabel = computed(() => (isGerman.value ? 'Zurück zur Startseite' : 'Go back home'))
const backLabel = computed(() => (isGerman.value ? 'Zurück' : 'Go back'))

function reloadPage() {
  if (import.meta.client)
    window.location.reload()
}

function handleError() {
  clearError({ redirect: homePath.value })
}

async function goBack() {
  if (import.meta.client && window.history.length > 1) {
    await clearError()
    router.back()
    return
  }
  await clearError({ redirect: homePath.value })
}
</script>

<template>
  <UApp>
    <UError
      :error="{
        statusCode: error.statusCode ?? 500,
        statusMessage,
        message: errorDescription,
      }"
      :redirect="homePath"
      :clear="false"
      :ui="{
        root: 'bg-default px-6 py-24 sm:py-32 lg:px-8',
        statusMessage: 'font-newsreader italic font-normal',
      }"
    >
      <template #links>
        <UButton
          v-if="!isNotFound"
          type="button"
          color="primary"
          variant="solid"
          size="md"
          icon="lucide:rotate-cw"
          class="group"
          :ui="{ leadingIcon: 'transition-transform duration-300 motion-safe:group-hover:rotate-180 motion-reduce:transition-none' }"
          :label="reloadLabel"
          @click="reloadPage"
        />
        <UButton
          :to="homePath"
          :color="isNotFound ? 'primary' : 'neutral'"
          :variant="isNotFound ? 'solid' : 'outline'"
          size="md"
          icon="lucide:home"
          :label="homeLabel"
          @click.prevent="handleError"
        />
        <UButton
          type="button"
          color="neutral"
          :variant="isNotFound ? 'outline' : 'ghost'"
          size="md"
          leading-icon="lucide:arrow-left"
          class="group"
          :ui="{ leadingIcon: 'transition-transform duration-200 motion-safe:group-hover:-translate-x-1 motion-reduce:transition-none' }"
          :label="backLabel"
          @click="goBack"
        />
      </template>
    </UError>
  </UApp>
</template>
