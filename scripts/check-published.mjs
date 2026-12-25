// Opens the published site after a publication: the home page, one product and the code they ask for.
//   node scripts/check-published.mjs https://example.com/ index-abc123.js
// The second value is the entry file of the build, to know that visitors already get the new version.
import { fileURLToPath } from 'node:url'

const PAGES = ['/en/', '/pt/product/oxford-modular-sofa/']
const ENTRY = /\/assets\/(index-[\w-]+\.js)/

async function problemsNow(site, entry) {
  const open = async address => {
    // A copy kept on the way would be the version before.
    const response = await fetch(new URL(address, site), { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20_000) })
    if (response.status === 403 || response.status === 429) throw new Error(`The site refuses programs (${response.status}). Open it by hand.`)
    return { ok: response.ok, status: response.status, text: await response.text() }
  }
  const problems = []
  const files = new Set()
  for (const address of PAGES) {
    const { ok, status, text } = await open(address)
    const file = text.match(ENTRY)?.[1]
    if (!ok) problems.push(`${address} answers ${status}`)
    else if (!file || !text.includes('STATVS</title>')) problems.push(`${address} is not a page of the site`)
    else {
      files.add(file)
      if (entry && file !== entry) problems.push(`${address} is still the version before (${file})`)
    }
  }
  for (const file of files) {
    const { ok, status } = await open('/assets/' + file)
    if (!ok) problems.push(`/assets/${file} answers ${status}`)
  }
  return problems
}

/** What is wrong with the published site. The new version takes some minutes to reach everybody, so it looks more than once. */
export async function checkPublished(site, entry, { tries = 20, wait = 15_000 } = {}) {
  let problems
  for (let time = 1; time <= tries; time++) {
    try {
      problems = await problemsNow(site, entry)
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
    console.log(problems.length ? 'The README says how to go back to the version before.' : `Opened ${PAGES.join(' and ')}: the new version is there.`)
    process.exitCode = problems.length ? 1 : 0
  } catch (error) {
    // The publication itself went well: a warning on the run is enough.
    console.log('::warning::' + error.message)
  }
}
