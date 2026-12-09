import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        nominate: resolve(import.meta.dirname, 'nominate.html'),
        wrapped: resolve(import.meta.dirname, 'wrapped.html'),
      },
    },
  },
})
