import type { MaybeRefOrGetter, Ref } from 'vue'
import { computed, onBeforeUnmount, onMounted, ref, toValue, watch } from 'vue'
import type { CommentRecord } from '~~/schemas/comment'

export type StreamStatus = 'idle' | 'live' | 'paused' | 'reconnecting' | 'disabled'

export type CommentErrorCode
  = | 'unauthorized'
    | 'rate_limited'
    | 'moderation_profanity'
    | 'moderation_links'
    | 'moderation_scheme'
    | 'too_fast'
    | 'service_unavailable'
    | 'network'
    | 'generic'

// Deduplicates by comment.id (the incoming/latest entry wins) and sorts
// ascending by the monotonic seq cursor. Pure: never mutates its inputs, so
// it is safe to unit-test in plan 12-07 without a component or network.
export function mergeComments(existing: CommentRecord[], incoming: CommentRecord[]): CommentRecord[] {
  const byId = new Map<string, CommentRecord>()
  for (const comment of existing)
    byId.set(comment.id, comment)
  for (const comment of incoming)
    byId.set(comment.id, comment)
  return [...byId.values()].sort((a, b) => a.seq - b.seq)
}

export function latestSequence(comments: CommentRecord[]): number {
  let latest = 0
  for (const comment of comments) {
    if (comment.seq > latest)
      latest = comment.seq
  }
  return latest
}

// Free-tier guardrails: a visible-but-failing stream gets a bounded number of
// manual reconnects; a hidden or scrolled-away section is paused entirely so
// forgotten tabs never burn Upstash/Fluid Compute quota.
const MAX_STREAM_RECONNECTS = 5
const RECONNECT_DELAY_MS = 5_000

interface SubmitResponse {
  ok: boolean
  accepted: boolean
  comment: CommentRecord | null
}

interface ListResponse {
  comments: CommentRecord[]
  latestSeq: number
}

interface FetchErrorLike {
  statusCode?: number
  status?: number
  data?: { data?: { code?: string, retryAfter?: number } }
  response?: { status?: number, headers?: { get: (name: string) => string | null } }
}

export function useComments(slug: MaybeRefOrGetter<string>) {
  const runtimeConfig = useRuntimeConfig()
  const commentsEnabled = computed(() => {
    const value = runtimeConfig.public.commentsEnabled
    return Boolean(value) && String(value) !== 'false'
  })
  const postSlug = computed(() => toValue(slug))

  const comments = ref<CommentRecord[]>([])
  // Starts false and is only set during an active client-side load() fetch, so
  // SSR and no-js renders never show a stuck skeleton.
  const loading = ref(false)
  const submitting = ref(false)
  const streamStatus = ref<StreamStatus>(commentsEnabled.value ? 'idle' : 'disabled')
  const errorCode = ref<CommentErrorCode | null>(null)
  const retryAfterSeconds = ref<number | null>(null)
  const lastSeq = ref(0)

  let eventSource: EventSource | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let reconnectCount = 0
  let observer: IntersectionObserver | null = null
  let onVisibilityChange: (() => void) | null = null
  let stopElementWatch: (() => void) | null = null
  let attachedElement: Ref<HTMLElement | null> | null = null
  let isVisible = true
  let isIntersecting = false

  function closeStream(): void {
    if (eventSource) {
      eventSource.close()
      eventSource = null
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  function openStream(): void {
    if (!import.meta.client || !commentsEnabled.value || eventSource)
      return
    if (!isVisible || !isIntersecting)
      return

    const url = `/api/comments/stream?post=${encodeURIComponent(postSlug.value)}&after=${lastSeq.value}`
    const source = new EventSource(url)
    eventSource = source
    streamStatus.value = 'reconnecting'

    source.addEventListener('comment', (event) => {
      try {
        const incoming = JSON.parse((event as MessageEvent<string>).data) as CommentRecord
        if (!incoming || typeof incoming.id !== 'string' || typeof incoming.seq !== 'number')
          return
        // Dedupe against the poster's immediate POST response and any prior
        // events; advance the cursor only forward.
        comments.value = mergeComments(comments.value, [incoming])
        if (incoming.seq > lastSeq.value)
          lastSeq.value = incoming.seq
        reconnectCount = 0
        streamStatus.value = 'live'
      }
      catch {
        // Ignore malformed events; the next poll or reconnect recovers.
      }
    })

    source.addEventListener('ping', () => {
      reconnectCount = 0
      streamStatus.value = 'live'
    })

    source.onerror = () => {
      if (eventSource !== source)
        return
      closeStream()
      if (!commentsEnabled.value) {
        streamStatus.value = 'disabled'
        return
      }
      if (!isVisible || !isIntersecting) {
        streamStatus.value = 'paused'
        return
      }
      if (reconnectCount >= MAX_STREAM_RECONNECTS) {
        // Cap reached: stay paused instead of burning quota on a failing stream.
        streamStatus.value = 'paused'
        return
      }
      reconnectCount += 1
      streamStatus.value = 'reconnecting'
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null
        if (!commentsEnabled.value) {
          streamStatus.value = 'disabled'
          return
        }
        if (!isVisible || !isIntersecting) {
          streamStatus.value = 'paused'
          return
        }
        // Manual reconnect keeps the reconnectCount so the cap still applies.
        openStream()
      }, RECONNECT_DELAY_MS)
    }
  }

  function updateStreamState(): void {
    if (!import.meta.client)
      return
    if (!commentsEnabled.value) {
      closeStream()
      streamStatus.value = 'disabled'
      return
    }
    if (!isVisible || !isIntersecting) {
      closeStream()
      if (streamStatus.value === 'live' || streamStatus.value === 'reconnecting')
        streamStatus.value = 'paused'
      return
    }
    // Visible and intersecting again (or first observation): resume with a
    // fresh reconnect budget and catch up via the after=lastSeq cursor.
    if (!eventSource && !reconnectTimer) {
      reconnectCount = 0
      openStream()
    }
  }

  function setupObserver(element: HTMLElement | null): void {
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (!element || !import.meta.client) {
      isIntersecting = false
      return
    }
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        isIntersecting = entry.isIntersecting
      updateStreamState()
    }, { rootMargin: '120px' })
    observer.observe(element)
  }

  function teardown(): void {
    closeStream()
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (onVisibilityChange) {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      onVisibilityChange = null
    }
    if (stopElementWatch) {
      stopElementWatch()
      stopElementWatch = null
    }
    isIntersecting = false
  }

  function attachVisibilityAndViewport(element: Ref<HTMLElement | null>): void {
    if (!import.meta.client)
      return
    attachedElement = element
    if (!onVisibilityChange) {
      isVisible = document.visibilityState === 'visible'
      onVisibilityChange = () => {
        isVisible = document.visibilityState === 'visible'
        updateStreamState()
      }
      document.addEventListener('visibilitychange', onVisibilityChange)
    }
    if (!stopElementWatch)
      stopElementWatch = watch(element, value => setupObserver(value))
    setupObserver(element.value)
    updateStreamState()
  }

  async function load(): Promise<void> {
    if (!import.meta.client || !commentsEnabled.value)
      return
    loading.value = true
    try {
      const response = await $fetch<ListResponse>('/api/comments', {
        query: { post: postSlug.value },
      })
      comments.value = mergeComments(comments.value, response.comments ?? [])
      const latest = response.latestSeq ?? latestSequence(comments.value)
      if (latest > lastSeq.value)
        lastSeq.value = latest
    }
    catch {
      // Graceful degradation: keep the current list; the empty state or the
      // SSE stream still covers the section without a console error storm.
    }
    finally {
      loading.value = false
    }
  }

  function mapSubmitError(error: unknown): void {
    const err = error as FetchErrorLike
    const status = err?.statusCode ?? err?.status ?? err?.response?.status
    const code = err?.data?.data?.code

    if (status === 401) {
      errorCode.value = 'unauthorized'
      return
    }
    if (status === 429) {
      errorCode.value = 'rate_limited'
      const headerSeconds = Number(err?.response?.headers?.get('retry-after'))
      const bodySeconds = err?.data?.data?.retryAfter
      const seconds = Number.isFinite(headerSeconds) && headerSeconds > 0
        ? headerSeconds
        : bodySeconds
      retryAfterSeconds.value = typeof seconds === 'number' && seconds > 0 ? seconds : null
      return
    }
    if (status === 400) {
      if (code === 'moderation_profanity' || code === 'moderation_links' || code === 'moderation_scheme' || code === 'too_fast')
        errorCode.value = code
      else
        errorCode.value = 'generic'
      return
    }
    if (status === 503) {
      errorCode.value = 'service_unavailable'
      return
    }
    if (status === undefined || status === 0) {
      errorCode.value = 'network'
      return
    }
    errorCode.value = 'generic'
  }

  async function submit(body: string, honeypot: string, startedAt: number): Promise<boolean> {
    if (!commentsEnabled.value)
      return false
    submitting.value = true
    errorCode.value = null
    retryAfterSeconds.value = null
    try {
      const response = await $fetch<SubmitResponse>('/api/comments', {
        method: 'POST',
        retry: 0,
        body: { postSlug: postSlug.value, body, honeypot, startedAt },
      })
      if (response.accepted && response.comment) {
        // Immediately show the author's own comment instead of waiting for
        // the next SSE poll; mergeComments dedupes the later SSE copy.
        comments.value = mergeComments(comments.value, [response.comment])
        if (response.comment.seq > lastSeq.value)
          lastSeq.value = response.comment.seq
      }
      // A 202 honeypot silent drop (accepted: false) returns success without
      // surfacing an error, so bots never learn they tripped the trap.
      return true
    }
    catch (error) {
      mapSubmitError(error)
      return false
    }
    finally {
      submitting.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  onBeforeUnmount(() => {
    teardown()
  })

  watch(postSlug, () => {
    // Slug changed without a remount: clean up stream, observer, and
    // listeners, reset state, then re-attach for the new post.
    teardown()
    comments.value = []
    lastSeq.value = 0
    reconnectCount = 0
    errorCode.value = null
    retryAfterSeconds.value = null
    streamStatus.value = commentsEnabled.value ? 'idle' : 'disabled'
    if (attachedElement)
      attachVisibilityAndViewport(attachedElement)
    void load()
  })

  return {
    comments,
    loading,
    submitting,
    streamStatus,
    errorCode,
    retryAfterSeconds,
    commentsEnabled,
    load,
    submit,
    attachVisibilityAndViewport,
  }
}
