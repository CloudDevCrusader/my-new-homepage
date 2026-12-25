import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.output/public')
const PORT = Number(process.env.PORT ?? 4173)
// Internal port for the spawned Nitro server (.output/server/index.mjs). It renders
// the styled error.vue page for unknown routes and generates dynamic endpoints
// (e.g. /robots.txt, /api/flags) that a plain static file server cannot serve.
const NITRO_PORT = PORT + 1
const NITRO_ENTRY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.output/server/index.mjs')

const DEFAULT_FLAGS = {
  'new-hero': true,
  'banner-copy': 'control',
  'assistant-beta': false,
  'discovery-tour': false,
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0] ?? '/').replace(/\/+$/, '') || '/'
  const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '')
  const candidates = [
    path.join(ROOT, rel),
    path.join(ROOT, `${rel}.html`),
    path.join(ROOT, rel, 'index.html'),
  ]
  for (const candidate of candidates) {
    if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep))
      continue
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile())
      return candidate
  }
  return null
}

// --- Nitro fallback server -------------------------------------------------
// Spawned once; all requests that miss the static file tree are proxied to it so
// the E2E environment behaves like `nuxt preview` for anything not prerendered.
let nitroChild = null
let nitroReady = null

function startNitro() {
  if (!fs.existsSync(NITRO_ENTRY)) {
    console.warn(`[serve-static] ${NITRO_ENTRY} not found; 404 fallback stays plain text`)
    return
  }
  nitroChild = spawn(process.execPath, [NITRO_ENTRY], {
    env: { ...process.env, PORT: String(NITRO_PORT) },
    stdio: 'ignore',
  })
  nitroChild.on('error', (err) => {
    console.warn(`[serve-static] nitro spawn error: ${err.message}`)
  })
  nitroChild.on('exit', (code) => {
    console.warn(`[serve-static] nitro exited with code ${code}`)
    nitroChild = null
    nitroReady = null
  })

  // Poll until the Nitro server answers, so early proxied requests do not race boot.
  nitroReady = (async () => {
    const deadline = Date.now() + 30_000
    while (Date.now() < deadline) {
      const ok = await new Promise((resolve) => {
        const req = http.get({ host: '127.0.0.1', port: NITRO_PORT, path: '/en' }, (res) => {
          res.resume()
          resolve(res.statusCode === 200)
        })
        req.on('error', () => resolve(false))
        req.setTimeout(1000, () => {
          req.destroy()
          resolve(false)
        })
      })
      if (ok)
        return true
      await new Promise(resolve => setTimeout(resolve, 250))
    }
    console.warn('[serve-static] nitro did not become ready in time; 404 fallback stays plain text')
    return false
  })()
}

function stopNitro() {
  if (nitroChild) {
    nitroChild.kill('SIGTERM')
    nitroChild = null
  }
}
process.on('exit', stopNitro)
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    stopNitro()
    process.exit(0)
  })

function proxyToNitro(req, res) {
  const proxyReq = http.request(
    {
      host: '127.0.0.1',
      port: NITRO_PORT,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: `127.0.0.1:${NITRO_PORT}` },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers)
      proxyRes.pipe(res)
    },
  )
  proxyReq.on('error', () => {
    if (!res.headersSent)
      servePlainNotFound(res)
    else
      res.end()
  })
  req.pipe(proxyReq)
}

function servePlainNotFound(res) {
  const notFound = path.join(ROOT, '404.html')
  if (fs.existsSync(notFound)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    fs.createReadStream(notFound).pipe(res)
    return
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('Not found')
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0] ?? '/'
  if (urlPath === '/_vercel/insights/script.js' || urlPath === '/_vercel/speed-insights/script.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' })
    res.end('')
    return
  }

  const file = resolveFile(req.url ?? '/')
  if (file) {
    const ext = path.extname(file).toLowerCase()
    const contentType = file.endsWith('/llms.txt') || file.endsWith('/llms-full.txt')
      ? 'text/markdown; charset=utf-8'
      : (MIME_TYPES[ext] ?? 'application/octet-stream')
    res.writeHead(200, { 'Content-Type': contentType })
    fs.createReadStream(file).pipe(res)
    return
  }

  // Static miss: fall back to the Nitro server (styled error.vue 404 pages,
  // dynamic /robots.txt, /api/* endpoints, SSR for non-prerendered routes).
  if (nitroChild && nitroReady) {
    const ready = await Promise.race([
      nitroReady,
      new Promise(resolve => setTimeout(() => resolve(false), 15_000)),
    ])
    if (ready) {
      proxyToNitro(req, res)
      return
    }
  }
  if (urlPath === '/api/flags') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(DEFAULT_FLAGS))
    return
  }
  servePlainNotFound(res)
})

startNitro()

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving ${ROOT} at http://127.0.0.1:${PORT} (nitro fallback on :${NITRO_PORT})`)
})
