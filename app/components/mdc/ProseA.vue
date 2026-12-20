<script setup lang="ts">
const props = defineProps<{
  href?: string
  target?: string
  rel?: string | string[]
}>()

const linkClass = 'break-words text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary/80 hover:decoration-primary'

const externalRel = computed(() => {
  const incoming = Array.isArray(props.rel)
    ? props.rel.flatMap(item => item.split(/\s+/))
    : (props.rel ?? '').split(/\s+/)
  return [...new Set([...incoming.filter(Boolean), 'noopener', 'noreferrer'])].join(' ')
})

const classified = computed<{ kind: 'external' | 'internal' | 'unsafe', href: string }>(() => {
  const raw = props.href?.trim() ?? ''
  if (!raw)
    return { kind: 'unsafe', href: '' }

  const normalized = stripControlAndSpace(raw)
  if (/^(?:javascript|vbscript|data|file):/i.test(normalized) || raw.startsWith('//'))
    return { kind: 'unsafe', href: '' }

  if (/^https?:\/\//i.test(raw))
    return { kind: 'external', href: raw }

  if (/^mailto:/i.test(raw) || raw.startsWith('/') || raw.startsWith('#') || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized))
    return { kind: 'internal', href: raw }

  return { kind: 'unsafe', href: '' }
})
</script>

<template>
  <a
    v-if="classified.kind === 'external'"
    :href="classified.href"
    target="_blank"
    :rel="externalRel"
    :class="linkClass"
  >
    <slot />
  </a>
  <NuxtLink
    v-else-if="classified.kind === 'internal'"
    :to="classified.href"
    :class="linkClass"
  >
    <slot />
  </NuxtLink>
  <span v-else>
    <slot />
  </span>
</template>
