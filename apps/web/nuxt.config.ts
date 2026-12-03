const clerkEnabled = Boolean(
  process.env.NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY || process.env.CLERK_PUBLISHABLE_KEY
)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    ...(clerkEnabled ? ['@clerk/nuxt'] : [])
  ],
  ssr: false,
  devtools: {
    enabled: false
  },
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'karsa-color-mode',
    disableTransition: false
  },
  ui: {
    eslint: {
      rules: {
        'no-palette-colors': 'off'
      }
    }
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:3001',
      clerkEnabled,
      demoUserId: process.env.NUXT_PUBLIC_DEMO_USER_ID ?? 'demo_user'
    }
  },
  routeRules: {
    '/': { prerender: true }
  },
  compatibilityDate: '2026-06-30',
  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
