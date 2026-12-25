import path from 'node:path'
import { createServer } from 'vite'

// These files work out what visitors may read from the catalogue the site is written with. A build carries their
// result, not the catalogue. In development and in the tests they simply run.
export const PUBLIC_DATA = ['kitchenRanges', 'productSheets', 'publicCatalogue', 'publicThumbnails', 'shadeModels']

const NEVER_SENT = new Set(['sourcePath'])

/** A module with the same exports, written as plain values. Pictures of src/ stay imports, for the build to name them. */
export function asModule(exports) {
  const pictures = new Map()
  const write = (value, at) => {
    if (value === undefined) return 'undefined'
    if (typeof value === 'string' && value.startsWith('/src/')) {
      if (!pictures.has(value)) pictures.set(value, `picture${pictures.size}`)
      return pictures.get(value)
    }
    if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) return JSON.stringify(value)
    if (Array.isArray(value)) return `[${value.map((item, index) => write(item, `${at}[${index}]`)).join(',')}]`
    if (typeof value !== 'object' || Object.prototype.toString.call(value) !== '[object Object]') throw new Error(`${at} is not plain data`)
    return `{${Object.entries(value).map(([key, item]) => {
      if (NEVER_SENT.has(key)) throw new Error(`${at}.${key} must stay out of the site`)
      return `${JSON.stringify(key)}:${write(item, `${at}.${key}`)}`
    }).join(',')}}`
  }
  const values = Object.entries(exports).map(([name, value]) => `export const ${name} = ${write(value, name)}`)
  return [...[...pictures].map(([file, name]) => `import ${name} from ${JSON.stringify(file)}`), ...values, ''].join('\n')
}

export function publicData() {
  let root
  let files
  let server
  return {
    name: 'statvs-public-data',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
      files = new Map(PUBLIC_DATA.map(name => [path.posix.join(root.replaceAll('\\', '/'), `src/data/${name}.js`), `/src/data/${name}.js`]))
    },
    async load(id) {
      const file = files.get(id.replaceAll('\\', '/'))
      if (!file) return null
      server ??= createServer({
        root, configFile: false, appType: 'custom', logLevel: 'error',
        optimizeDeps: { noDiscovery: true, entries: [] },
        server: { middlewareMode: true, hmr: false, watch: null },
      })
      return { code: asModule(await (await server).ssrLoadModule(file)), map: null }
    },
    async closeBundle() {
      await (await server)?.close()
      server = undefined
    },
  }
}
