<script setup lang="ts">
// Safe renderer for assistant output: markdown links are parsed, allowlisted
// portfolio routes become internal chips, everything else is plain text.
// No v-html — model output is never treated as HTML.
const props = defineProps<{ text: string }>()

const routes = useRuntimeConfig().public.assistantRoutes as string[]
const allowed = computed(() => new Set(routes))

interface Part {
  type: 'text' | 'link'
  text?: string
  label?: string
  path?: string
}

const LINK_PATTERN = /(!?\[)([^\]]*)(\]\(\s*)([^)\s]+)(\s*(?:"[^"]*")?\s*\))/g

function normalizePath(url: string): string | null {
  if (!url) return null
  try {
    const path = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) || url.startsWith('//')
      ? new URL(url, 'https://markuswagner.cloud').pathname
      : url.split(/[?#]/, 1)[0] ?? url
    return path.startsWith('/') ? path : null
  }
  catch {
    return null
  }
}

function parse(text: string, allowed: Set<string>): Part[] {
  const out: Part[] = []
  let last = 0
  const pattern = new RegExp(LINK_PATTERN.source, 'g')
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    // Images are not citations and are dropped rather than rendered.
    if (match[1] === '!') {
      if (match.index > last) out.push({ type: 'text', text: text.slice(last, match.index) })
      last = match.index + match[0].length
      continue
    }

    const path = normalizePath(match[4])
    if (path && allowed.has(path)) {
      if (match.index > last) out.push({ type: 'text', text: text.slice(last, match.index) })
      out.push({ type: 'link', label: match[2] || path, path })
    }
    else {
      // Disallowed target downgraded to its label as plain text (URL dropped).
      if (match.index > last) out.push({ type: 'text', text: text.slice(last, match.index) })
      out.push({ type: 'text', text: match[2] || match[4] })
    }
    last = match.index + match[0].length
  }

  if (last < text.length) out.push({ type: 'text', text: text.slice(last) })
  return out
}

const parts = computed(() => parse(props.text ?? '', allowed.value))
</script>

<template>
  <span class="assistant-text">
    <template
      v-for="(part, index) in parts"
      :key="index"
    >
      <NuxtLink
        v-if="part.type === 'link' && part.path"
        :to="part.path"
        class="text-primary underline underline-offset-2"
      >
        {{ part.label }}
      </NuxtLink>
      <span v-else>{{ part.text }}</span>
    </template>
  </span>
</template>
