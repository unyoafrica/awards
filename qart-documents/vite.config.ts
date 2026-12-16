import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Standalone preview of the Qart document system. Built on its own,
// separate from any host app, so the templates can move into the Qart codebase as-is.
export default defineConfig({
  plugins: [react()],
  base: './',
})
