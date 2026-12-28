import { readdirSync } from 'node:fs'
import { KNOWN_ROUTE_PATHS } from './server/assistant/corpus.generated'
import { isNuxtStudioEnabled } from './shared/featureFlags'

const isGithubPages = process.env.NITRO_PRESET === 'github_pages' || process.env.NITRO_PRESET === 'github-pages'
const appBaseUrl = process.env.NUXT_APP_BASE_URL || '/'
const hasSubpathBase = appBaseUrl !== '/'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://markuswagner.cloud'
// Feature flag: Nuxt Studio is built in on dev, completely excluded from prod (override: FEATURE_NUXT_STUDIO).
const studioEnabled = isNuxtStudioEnabled()

// Build-time post slug allowlist (POST-01/COMM-01): read .md filenames from
// content/{en,de}/posts so serverless Vercel functions never call fs.readdir
// at runtime (content/ markdown may not be bundled into function output).
function readPostSlugs(): string[] {
  const slugs = new Set<string>()
  for (const locale of ['en', 'de']) {
    try {
      for (const file of readdirSync(`content/${locale}/posts`)) {
        if (file.endsWith('.md')) {
          const slug = file.replace(/\.md$/, '')
          if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
            slugs.add(slug)
        }
      }
    }
    catch {
      // posts dir missing for this locale — skip
    }
  }
  return [...slugs].sort()
}
const postSlugs = readPostSlugs()

// Upstash Redis + Auth0 conditional configuration (D-02, D-03, D-06).
// UPSTASH_REDIS_REST_* / KV_REST_API_* and NUXT_PRIVATE_AUTH0_* must be set at
// both Build and Runtime on Vercel so hooks['nitro:config'] and
// runtimeConfig.public.* match.
const upstashRestUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || ''
const upstashRestToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
const commentsConfigured = !isGithubPages && Boolean(upstashRestUrl && upstashRestToken)
const auth0Domain = process.env.NUXT_PRIVATE_AUTH0_DOMAIN || ''
const auth0ClientId = process.env.NUXT_PRIVATE_AUTH0_CLIENT_ID || ''
const auth0ClientSecret = process.env.NUXT_PRIVATE_AUTH0_CLIENT_SECRET || ''
const auth0SessionSecret = process.env.NUXT_PRIVATE_AUTH0_SESSION_SECRET || ''
const authEnabled = !isGithubPages && Boolean(auth0Domain && auth0ClientId && auth0ClientSecret && auth0SessionSecret)

export default defineNuxtConfig({

  modules: [
    '@vueuse/nuxt',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/content',
    '@nuxt/image',
    ...(!isGithubPages ? ['@vercel/analytics', '@vercel/speed-insights'] : []),
    ...(studioEnabled ? ['nuxt-studio'] : []),
    '@nuxt/eslint',
    '@comark/vue',
    'nuxt-calendly',
    'nuxt-aos',
    'nuxt-prepare',
  ],

  devtools: {
    enabled: true,
  },
  app: {
    baseURL: appBaseUrl,
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' },
  },
  css: ['~/assets/style/main.css'],

  site: {
    name: 'Markus Wagner',
    url: siteUrl,
    defaultLocale: 'en',
    indexable: true,
  },

  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },

  runtimeConfig: {
    // Override via NUXT_CONTACT_TO / NUXT_CONTACT_FROM / NUXT_PRIVATE_RESEND_API_KEY
    contactTo: 'jobsearch@markuswagner.cloud',
    contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
    resendApiKey: process.env.NUXT_PRIVATE_RESEND_API_KEY ?? '',
    // Server-only AI credentials (override via NUXT_PRIVATE_AI_API_KEY / NUXT_PRIVATE_AI_PROVIDER / NUXT_PRIVATE_AI_MODEL)
    aiApiKey: process.env.NUXT_PRIVATE_AI_API_KEY ?? '',
    aiProvider: process.env.NUXT_PRIVATE_AI_PROVIDER ?? 'google',
    aiModel: process.env.NUXT_PRIVATE_AI_MODEL ?? 'gemini-2.5-flash',
    // Posts & comments (Phase 12): build-time slug allowlist + Upstash Redis
    // credentials (server-only — never expose tokens to the client).
    postSlugs,
    upstashRedisRestUrl: upstashRestUrl,
    upstashRedisRestToken: upstashRestToken,
    commentsIpHashSecret: process.env.COMMENTS_IP_HASH_SECRET ?? '',
    // Auth0 OIDC PKCE (D-06): server-only session signing + client secret.
    auth0Domain,
    auth0ClientId,
    auth0ClientSecret,
    auth0SessionSecret,
    siteUrl,
    public: {
      resend: !!process.env.NUXT_PRIVATE_RESEND_API_KEY,
      assistantEnabled: !!process.env.NUXT_PRIVATE_AI_API_KEY,
      studioEnabled,
      studioRoute: '/_studio',
      // Phase 12 feature gates: client skips ALL fetch/EventSource calls when
      // these are false (static GitHub Pages builds or unset env vars).
      commentsEnabled: commentsConfigured,
      authEnabled,
      // Auth0 authentication (override via NUXT_PUBLIC_AUTH0_DOMAIN / NUXT_PUBLIC_AUTH0_CLIENT_ID / NUXT_PUBLIC_AUTH0_AUDIENCE)
      auth0Domain: process.env.NUXT_PUBLIC_AUTH0_DOMAIN ?? '',
      auth0ClientId: process.env.NUXT_PUBLIC_AUTH0_CLIENT_ID ?? '',
      auth0Audience: process.env.NUXT_PUBLIC_AUTH0_AUDIENCE ?? '',
      // Client-side citation allowlist (mirrors KNOWN_ROUTE_PATHS; public routes only).
      assistantRoutes: [...new Set(Object.values(KNOWN_ROUTE_PATHS).flatMap(routes => [...routes]))],
    },
  },

  routeRules: {
    '/_nuxt/**': {
      headers: {
        'cache-control': 'public, max-age=31536000, immutable',
      },
    },
    '/fonts/**': {
      headers: {
        'cache-control': 'public, max-age=2592000, stale-while-revalidate=86400',
      },
    },
    '/css/**': {
      headers: {
        'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    },
    '/_ipx/**': {
      headers: {
        'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000',
      },
    },
    '/notion/**': {
      headers: {
        'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000',
      },
    },
    '/assets/**': {
      headers: {
        'cache-control': 'public, max-age=604800, stale-while-revalidate=2592000',
      },
    },
    '/cv/**': {
      headers: {
        'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    },
    '/api/**': {
      headers: {
        'cache-control': 'no-store',
      },
    },
  },

  compatibilityDate: '2025-01-05',

  nitro: {
    prerender: {
      autoSubfolderIndex: isGithubPages,
      crawlLinks: true,
      routes: [
        '/en',
        '/de',
        '/en/experience',
        '/en/cv',
        '/en/impressum',
        '/en/datenschutz',
        '/de/experience',
        '/de/cv',
        '/de/impressum',
        '/de/datenschutz',
        '/en/works',
        '/en/writing',
        '/en/posts',
        '/de/works',
        '/de/writing',
        '/de/posts',
      ],
    },
  },

  vite: {
    $client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              includeDependenciesRecursively: false,
              groups: [
                {
                  name: 'vue-vendor',
                  tags: ['$initial'],
                  test: /node_modules[\\/](?:@vue|vue|vue-router|unhead|@unhead)[\\/]/,
                  priority: 30,
                },
                {
                  name: 'i18n-vendor',
                  tags: ['$initial'],
                  test: /node_modules[\\/](?:vue-i18n|@intlify|@nuxtjs[\\/]i18n)[\\/]/,
                  priority: 25,
                },
                {
                  name: 'ui-vendor',
                  tags: ['$initial'],
                  test: /node_modules[\\/](?:@nuxt[\\/]ui|reka-ui|tailwind-merge|tailwind-variants|@floating-ui|@iconify|@nuxt[\\/]icon)[\\/]/,
                  priority: 25,
                },
                {
                  name: 'comark-markdown',
                  test: /node_modules[\\/](?:comark|@comark[\\/]vue|markdown-exit|linkify-it|mdurl|uc\.micro|entities)/,
                  priority: 20,
                },
                {
                  name: 'comark-shiki',
                  test: /node_modules[\\/](?:@comark[\\/]plugin-shiki|shiki|@shikijs)[\\/]/,
                  priority: 20,
                },
                {
                  name: 'ai-vendor',
                  test: /node_modules[\\/](?:@ai-sdk|ai)[\\/]/,
                  priority: 20,
                },
              ],
            },
          },
        },
      },
    },
  },

  hooks: {
    // Workaround for @nuxt/vite-builder@4.7.x setting deprecated css.devSourcemap with Vite 8.4+
    // (upstream nuxt/nuxt#37334). Remove once Nuxt migrates to dev.sourcemap.css.
    'vite:extendConfig': (config) => {
      if (config.css?.devSourcemap !== undefined) {
        const cssSourcemap = config.css.devSourcemap
        delete config.css.devSourcemap
        config.dev ??= {}
        if (config.dev.sourcemap === undefined) {
          config.dev.sourcemap = { css: cssSourcemap }
        }
        else if (typeof config.dev.sourcemap === 'object') {
          config.dev.sourcemap.css ??= cssSourcemap
        }
      }
    },
    'nitro:config': (config) => {
      if (process.env.NUXT_PRIVATE_RESEND_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/emails/send',
          handler: '~~/server/emails/send.ts',
        })
      }
      if (process.env.NUXT_PRIVATE_AI_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/assistant',
          handler: '~~/server/assistant/chat.ts',
        })
      }
      // Phase 12: conditional comments/auth handlers (D-03). Registered only
      // when !isGithubPages and the required env vars are present. Handler
      // files live under server/comments/ and server/auth/ (NOT server/api/)
      // so GitHub Pages static builds never auto-register them.
      if (commentsConfigured) {
        config.handlers?.push(
          {
            method: 'get',
            route: '/api/comments',
            handler: '~~/server/comments/index.get.ts',
          },
          {
            method: 'post',
            route: '/api/comments',
            handler: '~~/server/comments/index.post.ts',
          },
          {
            method: 'get',
            route: '/api/comments/stream',
            handler: '~~/server/comments/stream.get.ts',
          },
        )
      }
      if (authEnabled) {
        config.handlers?.push(
          {
            method: 'get',
            route: '/api/auth/login',
            handler: '~~/server/auth/login.get.ts',
          },
          {
            method: 'get',
            route: '/api/auth/callback',
            handler: '~~/server/auth/callback.get.ts',
          },
          {
            method: 'post',
            route: '/api/auth/logout',
            handler: '~~/server/auth/logout.post.ts',
          },
          {
            method: 'get',
            route: '/api/auth/me',
            handler: '~~/server/auth/me.get.ts',
          },
        )
      }
    },
  },

  aos: {
    once: true,
    duration: 600,
    offset: 50,
    easing: 'ease-out-cubic',
  },

  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin', 'latin-ext'],
    },
    families: [
      { name: 'Geist', provider: 'google', weights: [400, 500, 600, 700], preload: true },
      { name: 'Newsreader', provider: 'google', weights: [400, 500, 600, 700], styles: ['normal', 'italic'], preload: true },
    ],
  },

  i18n: {
    baseUrl: siteUrl,
    locales: [
      { code: 'en', name: 'English', language: 'en-US' },
      { code: 'de', name: 'Deutsch', language: 'de-DE' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
    },
    strategy: 'prefix',
    defaultLocale: 'en',
  },

  icon: {
    customCollections: [
      {
        prefix: 'custom',
        dir: './app/assets/icons',
      },
    ],
    clientBundle: {
      scan: true,
      includeCustomCollections: true,
    },
    provider: 'iconify',
  },

  ogImage: {
    zeroRuntime: true,
  },

  robots: hasSubpathBase ? { robotsTxt: false } : undefined,

  schemaOrg: {
    enabled: false,
  },

  ...(studioEnabled
    ? {
        studio: {
          route: '/_studio',
          repository: {
            provider: 'github' as const,
            owner: 'CloudDevCrusader',
            repo: 'my-new-homepage',
            branch: 'main',
          },
          git: {
            commit: {
              messagePrefix: 'content: ',
            },
          },
        },
      }
    : {}),

})
