// @vitest-environment node
import { createServer } from 'node:http'
import { afterEach, expect, it } from 'vitest'
import { checkPublished } from './check-published.mjs'

let server
afterEach(() => server?.close())
const page = (title, { entry = 'index-new.js', robots = '' } = {}) => `<title>${title}</title>${robots}<meta property="og:image" content="https://example.com/social/page.jpg" /><script type="module" src="/assets/${entry}"></script>`
const pages = ['/en/', '/pt/', '/en/products/dining/', '/pt/product/oxford-modular-sofa/', '/en/contact/']
const everyPage = options => Object.fromEntries(pages.map(address => [address, page('Outdoor furniture | STATVS', options)]))
const noindex = '<meta name="robots" content="noindex,follow" />'
const sitemap = count => '<urlset>' + Array.from({ length: count }, (_, i) =>
  `<url><loc>https://example.com/${i % 2 ? 'pt' : 'en'}/product/item-${Math.floor(i / 2)}/</loc></url>`).join('') + '</urlset>'
const files = { '/assets/index-new.js': 'code', '/social/page.jpg': 'picture' }
const good = { ...everyPage(), ...files, '/robots.txt': 'Allow: /\nSitemap: https://example.com/sitemap.xml', '/sitemap.xml': sitemap(340) }
const closedSite = { ...everyPage({ robots: noindex }), ...files, '/robots.txt': 'Allow: /' }
const typeOf = address => address.endsWith('.js') ? 'text/javascript' : address.endsWith('.jpg') ? 'image/jpeg' : 'text/html'
const publish = async (published, status = 404) => {
  server = createServer((request, response) => {
    const file = published[request.url]
    response.writeHead(file === undefined ? status : 200, { 'content-type': typeOf(request.url) }).end(file)
  })
  await new Promise(ready => server.listen(0, '127.0.0.1', ready))
  return `http://127.0.0.1:${server.address().port}/`
}
const check = async (published, { status, closed = false } = {}) => checkPublished(await publish(published, status), 'index-new.js', { tries: 2, wait: 1, closed })

it('finds nothing wrong with a site that opens', async () => {
  expect(await check(good)).toEqual([])
})

it('says which page does not open', async () => {
  expect(await check({ ...good, '/pt/product/oxford-modular-sofa/': undefined })).toEqual(['/pt/product/oxford-modular-sofa/ answers 404'])
})

it('says when the code of a page is missing', async () => {
  expect(await check({ ...good, '/assets/index-new.js': undefined })).toContain('/assets/index-new.js answers 404')
})

it('notices that visitors still get the version before', async () => {
  const old = Object.fromEntries(Object.entries(good).map(([address, file]) => [address, file.replace('index-new', 'index-old')]))
  expect((await check({ ...old, '/assets/index-old.js': 'code' })).join()).toContain('still the version before')
})

it('does not take a refusal to a program for a broken site', async () => {
  await expect(check({}, { status: 403 })).rejects.toThrow('by hand')
})

it('retains a failed page when a later request is rate limited', async () => {
  const problems = await check({ '/en/': 'missing title' }, { status: 429 })
  expect(problems).toContain('/en/ is not a page of the site')
  expect(problems.join()).toContain('429')
})

it('detects duplicates and missing product languages in large sitemaps', async () => {
  const missing = sitemap(340).replace('/pt/product/item-77/', '/pt/product/item-999/')
  expect(await check({ ...good, '/sitemap.xml': missing })).toContain('/sitemap.xml is missing 1 pt product translations, including item-77')
  const filtered = sitemap(340).replace('/pt/product/item-77/', '/pt/product/item-77/?size=226')
  expect(await check({ ...good, '/sitemap.xml': filtered })).toContain('/sitemap.xml contains invalid or non-canonical addresses')
  const repeated = sitemap(340).replaceAll(/item-\d+/g, 'one')
  expect(await check({ ...good, '/sitemap.xml': repeated })).toContain('/sitemap.xml contains duplicate addresses')
  expect(await check({ ...good, '/sitemap.xml': sitemap(340).replaceAll('/pt/', '/en/') })).toContain('/sitemap.xml has no pt products')
})

it('finds nothing wrong with a site that is still closed', async () => {
  expect(await check(closedSite, { closed: true })).toEqual([])
})

it('notices a site that opened and still asks search engines to stay out', async () => {
  const problems = (await check(closedSite)).join('\n')
  expect(problems).toContain('/en/ asks search engines to stay out, and the site is open')
  expect(problems).toContain('/robots.txt does not say where the sitemap is')
  expect(problems).toContain('/sitemap.xml answers 404')
})

it('notices a closed site that search engines could list', async () => {
  const problems = (await check(good, { closed: true })).join('\n')
  expect(problems).toContain('/en/ does not ask search engines to stay out')
  expect(problems).toContain('/sitemap.xml is published')
})

it('notices a sitemap without the products, a missing picture and pages that answer for any address', async () => {
  expect(await check({ ...good, '/sitemap.xml': sitemap(6) })).toEqual(['/sitemap.xml has only 6 addresses'])
  expect(await check({ ...good, '/social/page.jpg': undefined })).toEqual(['/social/page.jpg answers 404'])
  expect(await check({ ...good, '/en/an-address-nobody-made/': page('STATVS') })).toEqual(['An address that does not exist answers 200 instead of 404'])
})
