// A static server for dist/ that behaves like GitHub Pages: /blog serves
// blog/index.html, and a path that doesn't exist gets 404.html with a real
// 404 status. The browser tests run against this, so they see the same rules
// production has. Usage: node scripts/serve-dist.mjs [port]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const root = 'dist'
const port = Number(process.argv[2] ?? 4321)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
}

async function isFile(path) {
  const info = await stat(path).catch(() => null)
  return info?.isFile() ?? false
}

// The file to serve for a URL path, and the status to serve it with.
async function resolve(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '')
  const direct = join(root, clean)
  const index = join(root, clean, 'index.html')

  if (!clean.endsWith('/') && (await isFile(direct))) {
    return { path: direct, status: 200 }
  }
  if (await isFile(index)) {
    return { path: index, status: 200 }
  }
  return { path: join(root, '404.html'), status: 404 }
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost')
  const { path, status } = await resolve(pathname)
  try {
    const body = await readFile(path)
    response.writeHead(status, {
      'Content-Type': types[extname(path)] ?? 'application/octet-stream',
    })
    response.end(body)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' })
    response.end('not found')
  }
}).listen(port, () => {
  console.log(`serving ${root}/ at http://localhost:${port}`)
})
