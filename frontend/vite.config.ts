import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.invoker\.app\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: { maxEntries: 100, maxAgeSeconds: 86400 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      },
      manifest: {
        name: 'Invoker',
        short_name: 'Invoker',
        description: 'AI-Powered Invoice, Reports & Certificates Maker',
        theme_color: '#8B5CF6',
        background_color: '#F5EDE4',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ],
        shortcuts: [
          { name: 'New Invoice', short_name: 'Invoice', description: 'Create a new invoice', url: '/invoice/new', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'New Certificate', short_name: 'Certificate', description: 'Issue a certificate', url: '/certificate/new', icons: [{ src: '/icon-192.png', sizes: '192x192' }] }
        ],
        categories: ['business', 'productivity', 'finance']
      }
    })
  ],
  resolve: { alias: { '@': '/src' } }
})
