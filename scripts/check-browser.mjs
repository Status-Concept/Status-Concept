// Opens the built site in Chrome and fails on what the other tests cannot see: errors in
// the console, files that answer 404 and pages wider than the screen. Run after a build:
//   npm run check:browser            every page
//   npm run check:browser -- sicily  only the pages whose name contains "sicily"
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launchChrome } from './browser/chrome.mjs'
import { serveDist } from './browser/serve-dist.mjs'
import { unreadableFiles } from './browser/old-phones.mjs'
import { pages } from './browser/pages.mjs'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
if (!existsSync(path.join(dist, '404.html'))) throw new Error('Build the site first: npm run build')
const only = process.argv[2]
const queue = pages.filter(page => !only || page.name.includes(only))
  .flatMap(page => ['en', 'pt'].flatMap(lang => (page.widths || [390, 1440]).map(width => ({ ...page, lang, width }))))
if (!queue.length) throw new Error('No page is called ' + only)

const total = queue.length
// A check that never ends would hold the publication. The timer does not keep the program open.
setTimeout(() => { console.error('Stopped after 12 minutes.'); process.exit(1) }, 12 * 60_000).unref()
const failures = unreadableFiles(path.join(dist, 'assets'))
const site = await serveDist(dist)
const chrome = await launchChrome()
async function worker() {
  for (let item; (item = queue.shift());) {
    const label = `${item.name} ${item.lang} ${item.width}${item.height ? '×' + item.height : ''}px`
    const page = await chrome.openPage({ width: item.width, height: item.height })
    try {
      await page.goto(`${site.origin}/${item.lang}/${item.path}`)
      // The address itself answers 404 on the not-found page.
      if (item.missing) page.problems.splice(0, page.problems.length, ...page.problems.filter(problem => !problem.endsWith(`/${item.lang}/${item.path}`)))
      await item.beforeScroll?.(page)
      await page.scrollThrough()
      const widest = await page.evaluate('document.documentElement.scrollWidth')
      if (widest > item.width) failures.push(`${label}: the page is ${widest}px wide`)
      const short = await page.evaluate(`[...document.querySelectorAll('a[href^="/"]')].map(link => link.getAttribute('href'))
        .filter(href => !/^[^?#]*\\/(?:[?#]|$)/.test(href) && !/\\.\\w+$/.test(href)).slice(0, 3).join(' ')`)
      if (short) failures.push(`${label}: links without the final slash take one more step: ${short}`)
      await item.check?.(page, { ...item, pt: item.lang === 'pt', expect: (ok, message) => { if (!ok) failures.push(`${label}: ${message}`) } })
      failures.push(...page.problems.map(problem => `${label}: ${problem.slice(0, 300)}`))
    } catch (error) {
      failures.push(`${label}: ${error.message}`)
    } finally {
      // When Chrome is gone there is nothing to close, and what was found is still printed.
      await page.close().catch(() => {})
    }
  }
}
try {
  await Promise.all(Array.from({ length: 4 }, worker))
} finally {
  await chrome.close()
  site.close()
}
for (const failure of failures) console.error(failure)
console.log(`Opened ${total} pages in Chrome: ${failures.length} failures.`)
process.exitCode = failures.length ? 1 : 0
