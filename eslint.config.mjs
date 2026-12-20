import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

export default createConfigForNuxt({
  features: {
    stylistic: true,
  },
})
  .override('nuxt/vue/rules', {
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  })
  .append({
    ignores: [
      'my-canvas/**',
      'notion-export/**',
      '.planning/**',
      '.gsd/**',
      '.vercel/**',
      '.turbo/**',
      '.venv/**',
      'coverage/**',
      'test-results/**',
    ],
  })
