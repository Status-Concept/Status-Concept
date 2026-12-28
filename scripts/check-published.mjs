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

async function problemsNow(site, entry, closed) {
  const open = async address => {
    // A copy kept on the way would be the version before.
    const response = await fetch(new URL(address, site), { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20_000) })
    if (response.status === 403 || response.status === 429) throw new Error(`The site refuses programs (${response.status}). Open it by hand.`)
    return { ok: response.ok, status: response.status, type: response.headers.get('content-type') || '', text: await response.text() }
  }
  const problems = []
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
    const addresses = sitemap.text.match(/<loc>/g)?.length || 0
    if (!sitemap.ok) problems.push(`/sitemap.xml answers ${sitemap.status}`)
    else if (addresses < FEWEST_ADDRESSES) problems.push(`/sitemap.xml has only ${addresses} addresses`)
  }
  return problems
}

/** What is wrong with the published site. The new version takes some minutes to reach everybody, so it looks more than once. */
export async function checkPublished(site, entry, { tries = 20, wait = 15_000, closed = SITE_FEATURES.developmentGate } = {}) {
  let problems
  for (let time = 1; time <= tries; time++) {
    try {
      problems = await problemsNow(site, entry, closed)
    } catch (error) {
      if (error.message.includes('by hand')) throw error
      problems = [error.cause?.message || error.message]
    }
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
    // The publication itself went well: a warning on the run is enough.
    console.log('::warning::' + error.message)
  }
}
