/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // node_modules may be a symlink to node_modules.nosync (keeps it out of
    // iCloud Drive). Keep the symlink path so Vite still treats packages as deps.
    preserveSymlinks: true,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
