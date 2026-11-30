import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Dev proxy target. Defaults to the live site; set VB2_API to use an SSH tunnel instead.
const apiTarget = process.env.VB2_API ?? 'https://veggiebook2.com'

// Build version, compiled in as __APP_VERSION__ and written to dist/version.json.
const version = new Date().toISOString()

function versionFile(): Plugin {
  return {
    name: 'version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version }),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), versionFile()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  server: {
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/images': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
})