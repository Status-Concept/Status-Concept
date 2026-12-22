import { pagesAssets } from './scripts/pages-assets.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import draftCatalogDevPlugin from './scripts/catalog-draft/vite-plugin-draft-catalog.mjs'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: '/',
  // scripts/build-route-pages.mjs reads it to preload the code of each page, then deletes it.
  build: { manifest: true },
  plugins: [
    react(),
    pagesAssets(),
    ...(command === 'serve' ? [draftCatalogDevPlugin()] : []),
  ],
}))
