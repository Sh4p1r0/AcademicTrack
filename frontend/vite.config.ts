import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webp}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
      manifest: {
        lang: 'es',
        name: 'AcademicTrack',
        short_name: 'AcademicTrack',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        theme_color: '#10131b',
        background_color: '#10131b',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
