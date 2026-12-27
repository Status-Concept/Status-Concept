import { JSDOM } from 'jsdom'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { UNTRANSLATED } from '../src/utils/translatedText.js'

/** Prepares src/openingView.jsx as the site itself is prepared, and gives what it exports: `pageMarkup` draws an address. */
export async function openPages(root) {
  const outDir = path.join(root, '.cache/opening')
  await build({ root, logLevel: 'warn', build: { ssr: 'src/openingView.jsx', outDir, emptyOutDir: true, manifest: false } })
  return import(pathToFileURL(path.join(outDir, 'openingView.js')))
}

/** The picture that a page marks as the one to load first, as a request the browser reads before the code arrives. */
export function firstPhotograph(markup) {
  const tag = markup.match(/<main[\s>].*?(<img [^>]*\bfetchPriority="high"[^>]*>)/is)?.[1] || ''
  const read = name => tag.match(new RegExp('\\s' + name + '="([^"]*)"', 'i'))?.[1]
  if (!tag || read('loading') === 'lazy') return ''
  const several = read('srcset') && ' imagesrcset="' + read('srcset') + '" imagesizes="' + read('sizes') + '"'
  return '<link rel="preload" as="image" fetchpriority="high" href="' + read('src') + '"' + (several || '') + ' />'
}

/**
 * The first screen of a page, for its file: everything up to the title and the photographs that load first,
 * with the words of its language. The site takes its place when it arrives (src/components/OpeningEnd.jsx),
 * so nothing in it can be used and it has no ids that the page will have again.
 */
export function openingOf(markup, inPortuguese) {
  const main = markup.search(/<main[\s>]/)
  const title = main < 0 ? -1 : markup.indexOf('</h1>', main)
  if (title < 0) return ''
  const photo = [...markup.matchAll(/<img [^>]*\bfetchPriority="high"[^>]*>/gi)].filter(({ index, 0: tag }) => index > main && !tag.includes('loading="lazy"')).at(-1)
  let end = Math.max(title + '</h1>'.length, photo ? photo.index + photo[0].length : 0)
  // The hero frames the photo against the height of the whole caption, including
  // the product links and controls. Keep that geometry until React takes over.
  const hero = markup.indexOf('<section class="home-hero"', main)
  const card = markup.indexOf('</article>', end)
  if (hero >= 0 && hero < title) end = markup.indexOf('</section>', end) + '</section>'.length
  // In a list, the last of those photographs brings the name under it.
  else if (card > 0 && markup.lastIndexOf('<article', end) > markup.lastIndexOf('</article>', end)) end = card
  // The sentence and the buttons right under the title go with it, or beside it when the title has a box of its own.
  else end += markup.slice(end).match(/^(?:\s*<(p|a)[\s>].*?<\/\1>)*(?:\s*<\/div>\s*<a[\s>].*?<\/a>)?/s)[0].length
  const view = JSDOM.fragment('<div id="opening" inert>' + markup.slice(0, end).replace(/<!--.*?-->/gs, '') + '</div>').firstChild
  view.querySelectorAll('link, script, style, noscript, video, iframe').forEach(element => element.remove())
  view.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
  // The bar at the foot of a product page comes later in the markup. The notice leaves its place.
  if (markup.includes('rd-mobile-cta')) view.classList.add('rd-mobile-cta-room')
  if (inPortuguese) {
    const texts = view.ownerDocument.createTreeWalker(view, 4)
    while (texts.nextNode()) {
      const text = texts.currentNode
      if (!text.parentElement.closest(UNTRANSLATED)) text.nodeValue = inPortuguese(text.nodeValue)
    }
  }
  return view.outerHTML
}
