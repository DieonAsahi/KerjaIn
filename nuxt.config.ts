// https://nuxt.com/docs/api/configuration/nuxt-config
const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env

export default defineNuxtConfig({
  compatibilityDate: '2025-02-01',

  future: {
    compatibilityVersion: 4,
  },

  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@vite-pwa/nuxt',
    '@nuxtjs/supabase',
  ],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'id',
      },
      title: 'KerjaIn — Kerja Harian Terdekat',
      meta: [
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover',
        },
        {
          name: 'theme-color',
          content: '#18181B',
        },
        {
          name: 'description',
          content: 'Platform pencocokan pekerja harian berbasis radius lokasi terdekat. Cari kerja atau tawarkan kerja harian dengan cepat dan aman.',
        },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap',
        },
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'apple-touch-icon', href: '/pwa-192x192.png' },
      ],
    },
  },

  supabase: {
    redirect: false,
    url: nodeEnv?.SUPABASE_URL || 'https://contoh-proyek.supabase.co',
    key: nodeEnv?.SUPABASE_KEY || 'contoh-anon-public-key',
  },

  runtimeConfig: {
    public: {
      demoMode: nodeEnv?.NUXT_PUBLIC_DEMO_MODE !== 'false',
    },
  },

  pwa: {
    strategies: 'injectManifest',
    srcDir: '../public',
    filename: 'sw.js',
    registerType: 'autoUpdate',
    manifest: {
      name: 'KerjaIn',
      short_name: 'KerjaIn',
      description: 'Platform pencocokan pekerja harian berbasis radius lokasi terdekat',
      lang: 'id',
      theme_color: '#18181B',
      background_color: '#F5F4F0',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
        {
          src: '/icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any',
        },
      ],
    },
    injectManifest: {
      globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
      suppressWarnings: true,
    },
  },
})
