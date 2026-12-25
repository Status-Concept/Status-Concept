import { categoryAddress } from './categoryPaths.js'
import { productAddress } from './productSlugs.js'
import { readPreference, savePreference } from './browserStorage.js'

export const SUPPORTED_LANGS = ['en', 'pt']
export const DEFAULT_LANG = 'en'

export function getLangFromPath(pathname) {
  const lang = pathname.split('/').filter(Boolean)[0]
  return SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG
}

export function stripLangFromPath(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  if (SUPPORTED_LANGS.includes(parts[0])) {
    const stripped = `/${parts.slice(1).join('/')}`
    return stripped === '/' ? '/' : stripped.replace(/\/$/, '') || '/'
  }
  return pathname.replace(/\/+$/, '') || '/'
}

/** The address of a page in a language. It ends in a slash, as the pages are served: without it the server answers with a redirect. */
export function withLang(path, lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG
  const [, address, hash] = path.match(/^([^#]*)(.*)$/s)
  const [pathname, query = ''] = address.split('?')
  let [cleanPath, search] = categoryAddress(stripLangFromPath(pathname), query)
  cleanPath = productAddress(cleanPath)
  // The privacy policy has a slug in each language (see alternatePaths in siteMetadata).
  if (cleanPath === '/privacy' || cleanPath === '/privacidade') cleanPath = safeLang === 'pt' ? '/privacidade' : '/privacy'
  return `/${safeLang}${cleanPath === '/' ? '' : cleanPath}/${search ? '?' + search : ''}${hash}`
}

const LANGUAGE_KEY = 'statvs-language'

/** The language chosen in the menu. The Cookies page says that it is kept. */
export const rememberLanguage = lang => savePreference(LANGUAGE_KEY, lang)

/** Where an address without a language opens for somebody who chose Portuguese, or null to stay. A link that names its language is never changed. */
export function rememberedAddress({ pathname, search = '', hash = '' }) {
  if (SUPPORTED_LANGS.includes(pathname.split('/').filter(Boolean)[0]) || readPreference(LANGUAGE_KEY) !== 'pt') return null
  return withLang(pathname + search + hash, 'pt')
}
