import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4',
}

// Serves the built site the way GitHub Pages does: an address without its slash is
// redirected, and an unknown address answers 404 with the not-found shell.
export function serveDist(root, port = 0) {
  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost')
    let file = path.join(root, path.normalize(decodeURIComponent(url.pathname)))
    if (!file.startsWith(path.resolve(root))) return response.writeHead(403).end()
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!url.pathname.endsWith('/')) return response.writeHead(301, { location: url.pathname + '/' + url.search }).end()
      file = path.join(file, 'index.html')
    }
    const found = existsSync(file)
    if (!found) file = path.join(root, '404.html')
    const { size } = statSync(file)
    const headers = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes' }
    const range = found && /bytes=(\d+)-(\d*)/.exec(request.headers.range || '')
    if (range) {
      const start = Number(range[1])
      const end = range[2] ? Number(range[2]) : size - 1
      response.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 })
      return createReadStream(file, { start, end }).pipe(response)
    }
    response.writeHead(found ? 200 : 404, { ...headers, 'content-length': size })
    return createReadStream(file).pipe(response)
  })
  return new Promise(resolve => server.listen(port, '127.0.0.1', () =>
    resolve({ origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })))
}
