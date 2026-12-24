// @vitest-environment node
import { createServer } from 'node:http'
import { afterEach, expect, it } from 'vitest'
import { checkPublished } from './check-published.mjs'

let server
afterEach(() => server?.close())
const page = (title, entry = 'index-new.js') => `<title>${title}</title><script type="module" src="/assets/${entry}"></script>`
const good = {
  '/en/': page('Outdoor furniture | STATVS'), '/pt/product/oxford-modular-sofa/': page('Sofá modular Oxford | STATVS'),
  '/assets/index-new.js': 'code',
}
const publish = async (files, status = 404) => {
  server = createServer((request, response) => {
    const file = files[request.url]
    response.writeHead(file === undefined ? status : 200, { 'content-type': request.url.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(file)
  })
  await new Promise(ready => server.listen(0, '127.0.0.1', ready))
  return `http://127.0.0.1:${server.address().port}/`
}
const check = async (files, status) => checkPublished(await publish(files, status), 'index-new.js', { tries: 2, wait: 1 })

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
  await expect(check({}, 403)).rejects.toThrow('by hand')
})
