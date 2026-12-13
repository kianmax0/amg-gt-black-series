import { createServer } from 'node:http'
import { stat } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createReadStream } from 'node:fs'
const root = fileURLToPath(new URL('../dist/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
}
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(root, path === '/' ? 'index.html' : '.' + path)
    const type = types[extname(file)]
    if (!['GET', 'HEAD'].includes(req.method) || !file.startsWith(root) || !type) throw Error()
    const info = await stat(file)
    if (!info.isFile()) throw Error()
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': info.size,
      'Cache-Control': path === '/' ? 'no-store' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    if (req.method === 'HEAD') return res.end()
    createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res)
  } catch {
    res.writeHead(404).end('Not found')
  }
})
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') server.listen(0, '127.0.0.1')
  else throw err
})
const port = process.env.AMG_GT_BLACK_SERIES_PORT || process.env.AMG_PORT || 7348
server.listen(Number(port), '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  console.log('AMG GT BLACK SERIES   ' + url + '\nKeep this window open. Press Control + C to quit.')
  if (process.platform === 'darwin' && !process.argv.includes('--no-open')) spawn('/usr/bin/open', [url])
})
