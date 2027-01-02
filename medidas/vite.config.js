import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// The page is built on its own, after the site and into the same folder: the site keeps the files it has without it.
export default defineConfig({
  root: fileURLToPath(new URL('../', import.meta.url)),
  build: { rollupOptions: { input: 'medidas/index.html' }, emptyOutDir: false, copyPublicDir: false },
})
