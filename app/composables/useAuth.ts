import { computed, getCurrentInstance, onMounted } from 'vue'
import type { PublicAuthUser } from '../../server/utils/authSession'

interface AuthResponse {
  authenticated: boolean
  user: PublicAuthUser | null
}

interface LogoutOptions {
  returnTo?: string
  federated?: boolean
  federatedLogout?: boolean
}

function hasControlCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    if (code < 0x20 || code === 0x7F)
      return true
  }
  return false
}

function safeRelativePath(raw: unknown): string {
  if (typeof raw !== 'string' || !raw || raw.length > 512)
    return '/en/posts'
  if (
    !raw.startsWith('/')
    || raw.startsWith('//')
    || raw.includes('\\')
    || hasControlCharacters(raw)
    || raw.includes('://')
  ) {
    return '/en/posts'
  }

  const fragmentIndex = raw.indexOf('#')
  const base = fragmentIndex >= 0 ? raw.slice(0, fragmentIndex) : raw
  if (!base.startsWith('/') || base.startsWith('//'))
    return '/en/posts'

  const queryIndex = base.indexOf('?')
  const path = queryIndex >= 0 ? base.slice(0, queryIndex) : base
  if (path.length > 1 && (/^%2f/i.test(path.slice(1)) || /%5c/i.test(path)))
    return '/en/posts'

  return base || '/'
}

export function useAuth() {
  const runtimeConfig = useRuntimeConfig()
  const route = useRoute()
  const authEnabled = computed(() => Boolean(runtimeConfig.public.authEnabled) && String(runtimeConfig.public.authEnabled) !== 'false')

  const user = useState<PublicAuthUser | null>('auth-user', () => null)
  const loaded = useState<boolean>('auth-loaded', () => false)
  const loading = useState<boolean>('auth-loading', () => false)
  const refreshPromise = useState<Promise<void> | null>('auth-refresh-promise', () => null)
  const isAuthenticated = computed(() => authEnabled.value && user.value !== null)

  async function refresh(force = false): Promise<void> {
    if (!authEnabled.value) {
      user.value = null
      loaded.value = true
      loading.value = false
      return
    }

    if (loaded.value && !force)
      return
    if (refreshPromise.value)
      return refreshPromise.value

    loading.value = true
    // Defer the fetch so the shared promise is installed before a synchronous
    // mock or transport failure can complete the operation.
    const promise = Promise.resolve().then(async () => {
      try {
        const response = await $fetch<AuthResponse>('/api/auth/me')
        if (!authEnabled.value) {
          user.value = null
          loaded.value = true
          return
        }
        user.value = response.authenticated ? response.user : null
        loaded.value = true
      }
      catch {
        user.value = null
        loaded.value = true
      }
      finally {
        loading.value = false
        refreshPromise.value = null
      }
    })
    refreshPromise.value = promise
    return promise
  }

  function loginUrl(returnTo?: string): string | null {
    if (!authEnabled.value)
      return null

    const safePath = safeRelativePath(returnTo ?? route.fullPath)
    return `/api/auth/login?returnTo=${encodeURIComponent(safePath)}`
  }

  function trustedLogoutUrl(raw: unknown): string | null {
    if (typeof raw !== 'string')
      return null

    try {
      const url = new URL(raw)
      if (url.protocol !== 'https:' || url.username || url.password)
        return null

      const configuredDomain = String(runtimeConfig.public.auth0Domain ?? '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .split('/')[0]
        .replace(/\/$/, '')
      const hostname = url.hostname.toLowerCase()
      const trusted = configuredDomain
        ? hostname === configuredDomain
        : hostname.endsWith('.auth0.com')
      return trusted ? url.toString() : null
    }
    catch {
      return null
    }
  }

  async function logout(
    returnToOrOptions?: string | LogoutOptions,
    federated = false,
  ): Promise<void> {
    if (!authEnabled.value)
      return

    const options = typeof returnToOrOptions === 'object' && returnToOrOptions !== null
      ? returnToOrOptions
      : null
    const requestedReturnTo = typeof returnToOrOptions === 'string'
      ? returnToOrOptions
      : options?.returnTo
    const shouldFederate = options
      ? options.federated === true || options.federatedLogout === true
      : federated
    const returnTo = safeRelativePath(requestedReturnTo ?? route.fullPath)

    let logoutUrl: string | null = null
    try {
      const response = await $fetch<{ ok: boolean, logoutUrl: string | null }>('/api/auth/logout', {
        method: 'POST',
        body: { returnTo },
      })
      logoutUrl = typeof response.logoutUrl === 'string' ? response.logoutUrl : null
    }
    catch {
      // Local logout still clears shared state when the request fails.
    }

    user.value = null
    loaded.value = true
    loading.value = false

    if (shouldFederate && logoutUrl && typeof window !== 'undefined') {
      const trustedUrl = trustedLogoutUrl(logoutUrl)
      if (trustedUrl)
        window.location.assign(trustedUrl)
    }
  }

  if (import.meta.client && getCurrentInstance()) {
    onMounted(() => {
      void refresh()
    })
  }

  return {
    authEnabled,
    user,
    isAuthenticated,
    loading,
    loaded,
    refresh,
    loginUrl,
    logout,
  }
}
