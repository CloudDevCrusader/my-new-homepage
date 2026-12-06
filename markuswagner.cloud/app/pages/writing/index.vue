<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-3xl font-semibold text-white/90">
      {{ t('navigation.writing') }}
    </h1>
    <ProjectImportedList
      kind="personal"
      base="/writing"
    />
  </div>
</template>
