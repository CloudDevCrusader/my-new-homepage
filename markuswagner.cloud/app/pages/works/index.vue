<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-3xl font-semibold text-white/90">
      {{ t('navigation.works') }}
    </h1>
    <ProjectImportedList
      kind="company"
      base="/works"
    />
  </div>
</template>
