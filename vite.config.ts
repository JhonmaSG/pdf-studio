import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const applicationAssetPatterns = ['**/*.{html,css,js,mjs,svg,webmanifest,woff,woff2}'];

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [],
      manifest: {
        name: 'PDF Studio',
        short_name: 'PDF Studio',
        description: 'Procesa PDF e imágenes de forma privada y local en tu navegador.',
        lang: 'es',
        start_url: './',
        display: 'standalone',
        theme_color: '#0f172a',
        background_color: '#f8fafc',
        icons: [
          { src: 'icon.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: 'icon.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      // Only application outputs are precached. There is deliberately no runtime
      // cache: File, Blob, data:, and user document requests never enter a cache.
      workbox: {
        globPatterns: applicationAssetPatterns,
        globIgnores: ['**/*.{pdf,jpg,jpeg,png,zip,bin}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/blob:/, /^\/data:/, /\.(?:pdf|jpe?g|png|zip|bin)$/i],
      },
    }),
  ],
  base: process.env.BASE_PATH ?? '/',
});
