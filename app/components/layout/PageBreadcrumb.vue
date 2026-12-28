<script setup lang="ts">
const props = withDefaults(defineProps<{
  items: Array<{ label: string, to?: string, icon?: string }>
  hideOnPrint?: boolean
}>(), {
  hideOnPrint: false,
})

const { t } = useI18n()
const localePath = useLocalePath()

const fullItems = computed(() => [
  {
    label: t('navigation.home'),
    to: localePath('/'),
    icon: 'lucide:home',
  },
  ...props.items,
])
</script>

<template>
  <UBreadcrumb
    :items="fullItems"
    class="min-w-0 flex-wrap"
    :class="hideOnPrint ? 'print:hidden' : undefined"
  />
</template>
