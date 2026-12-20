<script setup lang="ts">
defineProps({
  error: {
    type: Object,
    required: true,
  },
})

const route = useRoute()

const homePath = computed(() => (route.path === '/de' || route.path.startsWith('/de/') ? '/de' : '/en'))

function handleError() {
  clearError({ redirect: homePath.value })
}

function goBack() {
  clearError()
  useRouter().back()
}
</script>

<template>
  <UApp>
    <UError
      :error="{
        statusCode: error.statusCode,
        statusMessage: error.message,
        message: 'Sorry, we couldn’t find the page you’re looking for.',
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
          :to="homePath"
          color="primary"
          variant="solid"
          size="md"
          label="Go back home"
          @click.prevent="handleError"
        />
        <UButton
          type="button"
          color="neutral"
          variant="outline"
          size="md"
          label="Go back"
          @click="goBack"
        />
      </template>
    </UError>
  </UApp>
</template>
