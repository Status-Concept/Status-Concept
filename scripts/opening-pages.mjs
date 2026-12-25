import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

/** Prepares src/openingView.jsx as the site itself is prepared, and gives the function that draws an address. */
export async function openPages(root) {
  const outDir = path.join(root, '.cache/opening')
  await build({ root, logLevel: 'warn', build: { ssr: 'src/openingView.jsx', outDir, emptyOutDir: true, manifest: false } })
  return (await import(pathToFileURL(path.join(outDir, 'openingView.js')))).pageMarkup
}

/** The picture that a page marks as the one to load first, as a request the browser reads before the code arrives. */
export function firstPhotograph(markup) {
  const tag = markup.match(/<main[\s>].*?(<img [^>]*\bfetchPriority="high"[^>]*>)/is)?.[1] || ''
  const read = name => tag.match(new RegExp('\\s' + name + '="([^"]*)"', 'i'))?.[1]
  if (!tag || read('loading') === 'lazy') return ''
  const several = read('srcset') && ' imagesrcset="' + read('srcset') + '" imagesizes="' + read('sizes') + '"'
  return '<link rel="preload" as="image" fetchpriority="high" href="' + read('src') + '"' + (several || '') + ' />'
}
