import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// SuperTracker2 website (supertracker2.veggiebook2.com).
// Screens are shared with the VeggieBook2 app through the @web alias
// (web/src). React is deduped so shared files use this app's copy.
// Images and icons come from web/public.
// Dev: /api and /images go to VB2_API (default: the live site).

const webSrc = fileURLToPath(new URL('../web/src', import.meta.url))
const webPublic = fileURLToPath(new URL('../web/public', import.meta.url))
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const apiTarget = process.env.VB2_API ?? 'https://veggiebook2.com'

export default defineConfig({
  plugins: [react()],
  publicDir: webPublic,
  resolve: {
    alias: [{ find: '@web', replacement: webSrc }],
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5175,
    fs: { allow: [repoRoot] },
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
      '/images': { target: apiTarget, changeOrigin: true },
    },
  },
})