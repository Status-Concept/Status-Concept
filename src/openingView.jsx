import { text } from 'node:stream/consumers'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { loadPortuguese, portuguese } from './utils/portuguese'
import { translatedText } from './utils/translatedText'

// The build draws the pages of both languages.
await loadPortuguese()

/** The words TranslationLayer puts in the place of the English ones. */
export const inPortuguese = text => translatedText(text, portuguese().translations)

/**
 * A page of the site as text, for the build: the same components, so what the page file asks for early is
 * what the page then shows. No page imports this file (see scripts/opening-pages.mjs).
 */
export async function pageMarkup(address) {
  const failures = []
  const { prelude } = await prerenderToNodeStream(<StaticRouter location={address}><App /></StaticRouter>, {
    // Every part in its place, without the scripts that would move it there later.
    progressiveChunkSize: Infinity,
    onError: error => { failures.push(error) },
  })
  const markup = await text(prelude)
  if (failures.length) throw new Error(address + ' could not be drawn', { cause: failures[0] })
  return markup
}
