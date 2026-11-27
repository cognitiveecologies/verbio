/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * The service worker is what makes the installed app a real app rather than a
 * bookmark.
 *
 * Without it, "Install as app" produces a window pointed at localhost — and the
 * moment the dev server is not running (a reboot, a closed terminal) it shows
 * "server failed to connect". Verbio has no backend at all: the language packs are
 * bundled and progress lives in localStorage, so once the build is precached the
 * app runs with nothing listening on any port.
 *
 * `devOptions` is left off deliberately. A service worker during `npm run dev`
 * fights HMR and serves stale modules; the SW ships only in production builds.
 */
export default defineConfig({
  // Served from a sub-path on GitHub Pages (https://<user>.github.io/<repo>/).
  // The Pages workflow sets BASE_PATH; locally the app lives at the root.
  base: process.env.BASE_PATH ?? '/',
  // Pinned so a clash with another dev server fails loudly instead of
  // drifting onto a random port.
  server: { port: 5183, strictPort: true },
  preview: { port: 4183, strictPort: true },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // public/manifest.webmanifest is hand-maintained and already linked from
      // index.html — don't emit a second, competing one.
      manifest: false,
      injectRegister: 'auto',
      workbox: {
        // jpg is here for the launch screen (public/splash.jpg): without it the
        // installed app, running offline, would open with no picture.
        globPatterns: ['**/*.{js,css,html,png,jpg,svg,webmanifest}'],
        // Any navigation falls back to the cached shell, so deep links keep
        // working with no server to route them.
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
