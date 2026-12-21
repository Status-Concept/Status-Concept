import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    // Many tests render the whole app with lazy pages. With every core busy, a
    // full run can take longer than the 5 s default without anything being wrong.
    testTimeout: 20000,
  },
})
