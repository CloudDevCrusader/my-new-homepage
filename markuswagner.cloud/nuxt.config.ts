import Aura from '@primeuix/themes/aura'

export default defineNuxtConfig({
  modules: [
    '@vueuse/nuxt',
    '@nuxt/ui',
    '@primevue/nuxt-module',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/scripts',
  ],

  devtools: {
    enabled: true,
  },

  css: ['~/assets/style/main.css', '~/assets/style/scss/app.scss'],

  site: {
    name: 'Markus Wagner',
    url: 'https://markuswagner.cloud',
    defaultLocale: 'en',
    indexable: true,
  },

  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },

  mdc: {
    highlight: {
      theme: {
        dark: 'github-dark',
        default: 'github-dark',
        light: 'github-light',
      },
    },
  },

  runtimeConfig: {
    // Override via NUXT_CONTACT_TO / NUXT_CONTACT_FROM
    contactTo: 'jobsearch@markuswagner.cloud',
    contactFrom: 'Markus Wagner <jobsearch@markuswagner.cloud>',
    public: {
      resend: !!process.env.NUXT_PRIVATE_RESEND_API_KEY,
    },
  },

  experimental: {
    viewTransition: true,
  },

  compatibilityDate: '2025-01-05',

  nitro: {
    prerender: {
      autoSubfolderIndex: false,
      crawlLinks: true,
      routes: [
        '/en',
        '/de',
        '/en/works',
        '/en/writing',
        '/en/cv',
        '/en/impressum',
        '/en/datenschutz',
        '/de/works',
        '/de/writing',
        '/de/cv',
        '/de/impressum',
        '/de/datenschutz',
      ],
    },
  },

  hooks: {
    'nitro:config': (config) => {
      if (process.env.NUXT_PRIVATE_RESEND_API_KEY) {
        config.handlers?.push({
          method: 'post',
          route: '/api/emails/send',
          handler: '~~/server/emails/send.ts',
        })
      }
    },
  },

  i18n: {
    baseUrl: 'https://markuswagner.cloud',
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

  primevue: {
    components: {
      prefix: 'Prime',
    },
    composables: {
      exclude: ['useToast'],
    },
    options: {
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.dark',
          cssLayer: {
            name: 'primevue',
            order: 'theme, base, primevue, utilities',
          },
        },
      },
    },
  },
})
