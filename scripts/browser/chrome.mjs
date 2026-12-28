import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { OLD_PHONE } from './old-phones.mjs'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// The Chrome already on the computer. GitHub's Linux machines have google-chrome.
function chromePath() {
  const places = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
  const found = places.find(place => place && existsSync(place))
  if (!found) throw new Error('Chrome was not found. Set CHROME_PATH to its program file.')
  return found
}

// The page behind the development screen, on this computer only.
const UNLOCK = "try{if(['localhost','127.0.0.1'].includes(location.hostname))sessionStorage.setItem('statvs-development-access','granted')}catch{}"

// Windows can hold a file of the profile for a moment after Chrome ends. The folder is a temporary
// one, so leaving it behind says nothing about the site.
export function removeProfile(folder, remove = rmSync) {
  try {
    remove(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  } catch (error) {
    console.warn(`The temporary folder ${folder} was left behind: ${error.code || error.message}`)
  }
}

// A busy computer can leave Chrome waiting for longer than that. Another one, in a new folder, usually opens at once.
export async function startTwice(start) {
  try {
    return await start()
  } catch (error) {
    if (!error.neverOpened) throw error
    console.warn(error.message + ' Trying once more.')
    return start()
  }
}

export const launchChrome = () => startTwice(openChrome)

async function openChrome() {
  const profile = mkdtempSync(path.join(tmpdir(), 'statvs-chrome-'))
  const chrome = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run',
    '--hide-scrollbars', '--disable-dev-shm-usage', '--mute-audio', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  const portFile = path.join(profile, 'DevToolsActivePort')
  for (let i = 0; i < 200 && !existsSync(portFile); i++) await sleep(100)
  if (!existsSync(portFile)) {
    chrome.once('exit', () => removeProfile(profile))
    chrome.kill()
    throw Object.assign(new Error('Chrome did not start in 20 seconds.'), { neverOpened: true })
  }
  await sleep(200)
  const [port, address] = readFileSync(portFile, 'utf8').split('\n')
  const socket = new WebSocket(`ws://127.0.0.1:${port}${address}`)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const waiting = new Map()
  // Chrome gone: nothing will answer any more, so whoever is waiting has to know.
  let gone = false
  socket.onclose = () => {
    gone = true
    for (const { reject } of waiting.values()) reject(new Error('Chrome closed before it answered.'))
    waiting.clear()
  }
  const listeners = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (!message.id) return listeners.get(message.sessionId)?.(message)
    const { resolve, reject } = waiting.get(message.id)
    waiting.delete(message.id)
    return message.error ? reject(new Error(message.error.message)) : resolve(message.result)
  }
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    if (gone) return reject(new Error('Chrome is closed.'))
    waiting.set(++id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params, sessionId }))
  })

  async function openPage({ width, height = 900 }) {
    const { browserContextId } = await send('Target.createBrowserContext')
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const call = (method, params) => send(method, params, sessionId)
    const problems = []
    const addresses = new Map()
    listeners.set(sessionId, ({ method, params }) => {
      if (method === 'Network.requestWillBeSent') addresses.set(params.requestId, params.request.url)
      if (method === 'Network.responseReceived' && params.response.status >= 400) problems.push(`${params.response.status} ${params.response.url}`)
      if (method === 'Network.loadingFailed' && !params.canceled) problems.push(`${params.errorText} ${addresses.get(params.requestId)}`)
      if (method === 'Runtime.exceptionThrown') problems.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text)
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') problems.push(params.args.map(arg => arg.value ?? arg.description).join(' '))
      // What the page's own policy refuses to load or run.
      if (method === 'Log.entryAdded' && params.entry.source === 'security') problems.push(params.entry.text)
    })
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable', 'Log.enable'].map(method => call(method)))
    const mobile = width < 768
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
    if (mobile) await call('Emulation.setTouchEmulationEnabled', { enabled: true })
    await call('Page.addScriptToEvaluateOnNewDocument', { source: UNLOCK })
    if (mobile) await call('Page.addScriptToEvaluateOnNewDocument', { source: OLD_PHONE })
    const evaluate = async expression => {
      const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text)
      return result.value
    }
    const waitFor = async (expression, ms = 20000) => {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
        const value = await evaluate(expression).catch(() => null)
        if (value) return value
        if (gone) throw new Error('Chrome closed while waiting for: ' + expression)
      }
      throw new Error('Never happened: ' + expression)
    }
    return {
      call, evaluate, problems, sleep, waitFor, width,
      async goto(url) {
        await call('Page.navigate', { url })
        await waitFor("document.readyState === 'complete' && location.href !== 'about:blank' && !!document.querySelector('main h1, main h2, h1')")
        await sleep(300)
      },
      // Photographs further down only load when they come near the screen.
      async scrollThrough() {
        await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
          scrollTo({ top: y, behavior: 'instant' }); await new Promise(done => setTimeout(done, 60)) }
          scrollTo({ top: 0, behavior: 'instant' }) })()`)
        await sleep(200)
      },
      // `element` is an expression, as in evaluate.
      async hover(element) {
        const { x, y, width: w, height: h } = await evaluate(`(${element}).getBoundingClientRect().toJSON()`)
        await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + w / 2, y: y + h / 2 })
      },
      async screenshot(file) {
        const { data } = await call('Page.captureScreenshot', { format: 'png' })
        writeFileSync(file, Buffer.from(data, 'base64'))
      },
      close: () => send('Target.disposeBrowserContext', { browserContextId }),
    }
  }

  return {
    openPage,
    async close() {
      const ended = chrome.exitCode !== null || chrome.signalCode !== null
        ? Promise.resolve() : new Promise(resolve => chrome.once('exit', resolve))
      send('Browser.close').catch(() => {})
      const late = setTimeout(() => chrome.kill(), 5000)
      await ended
      clearTimeout(late)
      removeProfile(profile)
    },
  }
}
