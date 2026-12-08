import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // `@/story/store` instead of `../../story/store`. Keep in sync with tsconfig.app.json `paths`.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Videos and large images must stay separate files so the browser can stream and cache them,
    // never inlined into the JS bundle as base64.
    assetsInlineLimit: 4096,
  },
})
