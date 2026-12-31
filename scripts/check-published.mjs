// Opens the published site after a publication: some pages, the code and a picture they ask for, and what search engines read.
//   node scripts/check-published.mjs https://example.com/ index-abc123.js
// The second value is the entry file of the build, to know that visitors already get the new version.
import { fileURLToPath } from 'node:url'
import { SITE_FEATURES } from '../src/config/sitePhase.js'

const PAGES = ['/en/', '/pt/', '/en/products/dining/', '/pt/product/oxford-modular-sofa/', '/en/contact/']
const MISSING = '/en/an-address-nobody-made/'
const ENTRY = /\/assets\/(index-[\w-]+\.js)/
const PICTURE = /<meta property="og:image" content="https?:\/\/[^/"]+([^"]+)"/
const NOINDEX = /<meta name="robots" content="noindex/
// The site has hundreds of addresses. A sitemap with a handful of them lost the products.
const FEWEST_ADDRESSES = 100

class ManualCheck extends Error {}

async function problemsNow(site, entry, closed, problems) {
  const open = async address => {
    // A copy kept on the way would be the version before.
    const response = await fetch(new URL(address, site), { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20_000) })
    if (response.status === 403 || response.status === 429) throw new ManualCheck(`${address} refuses programs (${response.status}). Open it by hand.`)
    return { ok: response.ok, status: response.status, type: response.headers.get('content-type') || '', text: await response.text() }
  }
  const files = new Set()
  const pictures = new Set()
  for (const address of PAGES) {
    const { ok, status, text } = await open(address)
    const file = text.match(ENTRY)?.[1]
    if (!ok) problems.push(`${address} answers ${status}`)
    else if (!file || !text.includes('STATVS</title>')) problems.push(`${address} is not a page of the site`)
    else {
      files.add(file)
      if (entry && file !== entry) problems.push(`${address} is still the version before (${file})`)
      if (closed && !NOINDEX.test(text)) problems.push(`${address} does not ask search engines to stay out, and the site is still closed`)
      if (!closed && NOINDEX.test(text)) problems.push(`${address} asks search engines to stay out, and the site is open`)
      const picture = text.match(PICTURE)?.[1]
      if (picture) pictures.add(picture)
      else problems.push(`${address} names no picture for a shared link`)
    }
  }
  for (const file of files) {
    const { ok, status } = await open('/assets/' + file)
    if (!ok) problems.push(`/assets/${file} answers ${status}`)
  }
  for (const picture of pictures) {
    const { ok, status, type } = await open(picture)
    if (!ok) problems.push(`${picture} answers ${status}`)
    else if (!type.startsWith('image/')) problems.push(`${picture} is not a picture`)
  }

  const missing = await open(MISSING)
  if (missing.status !== 404) problems.push(`An address that does not exist answers ${missing.status} instead of 404`)

  const robots = await open('/robots.txt')
  const sitemap = await open('/sitemap.xml')
  if (!robots.ok) problems.push(`/robots.txt answers ${robots.status}`)
  if (/^Disallow: \/\s*$/m.test(robots.text)) problems.push('/robots.txt keeps search engines out of the whole site')
  if (closed) {
    if (sitemap.ok) problems.push('/sitemap.xml is published, and the site is still closed')
  } else {
    if (robots.ok && !robots.text.includes('Sitemap: ')) problems.push('/robots.txt does not say where the sitemap is')
    const addresses = [...sitemap.text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(match => match[1])
    const unique = new Set(addresses)
    if (!sitemap.ok) problems.push(`/sitemap.xml answers ${sitemap.status}`)
    else {
      if (unique.size < FEWEST_ADDRESSES) problems.push(`/sitemap.xml has only ${unique.size} addresses`)
      if (unique.size !== addresses.length) problems.push('/sitemap.xml contains duplicate addresses')
      const products = { pt: new Set(), en: new Set() }
      let malformed = 0
      for (const address of unique) {
        const url = URL.canParse(address) && new URL(address)
        if (!url || url.protocol !== 'https:' || url.search || url.hash || !url.pathname.endsWith('/')) {
          malformed++
          continue
        }
        const match = url.pathname.match(/^\/(pt|en)\/product\/([^/]+)\/$/)
        if (match) products[match[1]].add(match[2])
      }
      if (malformed) problems.push('/sitemap.xml contains invalid or non-canonical addresses')
      for (const lang of ['pt', 'en']) {
        if (!products[lang].size) {
          problems.push(`/sitemap.xml has no ${lang} products`)
        } else {
          const other = lang === 'en' ? 'pt' : 'en'
          const absent = [...products[other]].filter(slug => !products[lang].has(slug))
          if (absent.length) problems.push(`/sitemap.xml is missing ${absent.length} ${lang} product translations, including ${absent[0]}`)
        }
      }
    }
  }
}

/** What is wrong with the published site. The new version takes some minutes to reach everybody, so it looks more than once. */
export async function checkPublished(site, entry, { tries = 20, wait = 15_000, closed = SITE_FEATURES.developmentGate } = {}) {
  let problems = []
  for (let time = 1; time <= tries; time++) {
    const current = []
    try {
      await problemsNow(site, entry, closed, current)
    } catch (error) {
      if (error instanceof ManualCheck) {
        // What an earlier look found may be put right by now, so only this look counts.
        if (!current.length) throw error
        return [...new Set([...current, error.message])]
      }
      current.push(error.cause?.message || error.message)
    }
    problems = current
    if (!problems.length) break
    if (time < tries) await new Promise(resolve => setTimeout(resolve, wait))
  }
  return problems
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , site, entry] = process.argv
  if (!site) throw new Error('Say which address to open.')
  try {
    const problems = await checkPublished(site, entry)
    for (const problem of problems) console.error(problem)
    console.log(problems.length ? 'The README says how to go back to the version before.'
      : `Opened ${PAGES.length} pages, their code and pictures, and what search engines read: the new version is there.`)
    process.exitCode = problems.length ? 1 : 0
  } catch (error) {
    if (!(error instanceof ManualCheck)) throw error
    // The publication itself went well: a warning on the run is enough.
    console.log('::warning::' + error.message)
  }
}
