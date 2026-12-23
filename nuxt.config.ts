import { KNOWN_ROUTE_PATHS } from './server/assistant/corpus.generated'

const isGithubPages = process.env.NITRO_PRESET === 'github_pages' || process.env.NITRO_PRESET === 'github-pages'
const appBaseUrl = process.env.NUXT_APP_BASE_URL || '/'
const hasSubpathBase = appBaseUrl !== '/'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://markuswagner.cloud'

export default defineNuxtConfig({

  modules: [
    '@vueuse/nuxt',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/content',
    '@nuxt/image',
    ...(!isGithubPages ? ['@vercel/analytics', '@vercel/speed-insights'] : []),
    '@nuxt/eslint',
    '@nuxtjs/mdc',
    'nuxt-calendly',
    'nuxt-aos',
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

  mdc: {
    components: {
      prose: true,
    },
    headings: {
      anchorLinks: false,
    },
    highlight: {
      theme: {
        dark: 'github-dark',
        default: 'github-dark',
        light: 'github-light',
      },
      langs: ['ts', 'tsx', 'js', 'jsx', 'vue', 'json', 'bash', 'sh', 'yaml', 'yml', 'css', 'html', 'md', 'mdc', 'sql', 'dockerfile'],
    },
  },

  runtimeConfig: {
    // Override via NUXT_CONTACT_TO / NUXT_CONTACT_FROM
    contactTo: 'jobsearch@markuswagner.cloud',
    contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
    // Server-only AI credentials (override via NUXT_PRIVATE_AI_API_KEY / NUXT_PRIVATE_AI_PROVIDER / NUXT_PRIVATE_AI_MODEL)
    aiApiKey: process.env.NUXT_PRIVATE_AI_API_KEY ?? '',
    aiProvider: process.env.NUXT_PRIVATE_AI_PROVIDER ?? 'google',
    aiModel: process.env.NUXT_PRIVATE_AI_MODEL ?? 'gemini-2.5-flash',
    public: {
      resend: !!process.env.NUXT_PRIVATE_RESEND_API_KEY,
      assistantEnabled: !!process.env.NUXT_PRIVATE_AI_API_KEY,
      // Client-side citation allowlist (mirrors KNOWN_ROUTE_PATHS; public routes only).
      assistantRoutes: [...new Set(Object.values(KNOWN_ROUTE_PATHS).flat())],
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
    '/works': { redirect: '/en/experience#example-projects' },
    '/writing': { redirect: '/en/experience#example-projects' },
    '/en/works': { redirect: '/en/experience#example-projects' },
    '/en/writing': { redirect: '/en/experience#example-projects' },
    '/de/works': { redirect: '/de/experience#example-projects' },
    '/de/writing': { redirect: '/de/experience#example-projects' },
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
        '/de/works',
        '/de/writing',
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
                  name: 'mdc-parse5',
                  test: /node_modules[\\/]parse5[\\/]/,
                  priority: 20,
                },
                {
                  name: 'mdc-yaml',
                  test: /node_modules[\\/]yaml[\\/]/,
                  priority: 20,
                },
                {
                  name: 'mdc-markdown',
                  test: /node_modules[\\/](?:@nuxtjs[\\/]mdc[\\/]dist[\\/]runtime[\\/]parser|remark-|rehype-|micromark|mdast-|hast-|unist-|unified|vfile|entities)/,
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

})
