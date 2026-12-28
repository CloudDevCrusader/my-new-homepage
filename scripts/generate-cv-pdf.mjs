import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(SCRIPT_DIR, '../.output/public')
const OUT_DIR = path.resolve(SCRIPT_DIR, '../public/cv')

const MIN_PDF_BYTES = 5120
const NAV_TIMEOUT_MS = 30_000

const TARGETS = [
  {
    locale: 'en',
    route: '/en/cv',
    htmlFile: path.join(ROOT, 'en', 'cv.html'),
    filename: 'markus-wagner-cv-en.pdf',
  },
  {
    locale: 'de',
    route: '/de/cv',
    htmlFile: path.join(ROOT, 'de', 'cv.html'),
    filename: 'markus-wagner-cv-de.pdf',
  },
]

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
}

function resolveFile(urlPath) {
  let decoded
  try {
    decoded = decodeURIComponent((urlPath ?? '/').split('?')[0] ?? '/')
  }
  catch {
    return null
  }
  const clean = decoded.replace(/\/+$/, '') || '/'
  const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '')
  const candidates = [
    path.resolve(ROOT, rel),
    path.resolve(ROOT, `${rel}.html`),
    path.resolve(ROOT, rel, 'index.html'),
  ]
  for (const candidate of candidates) {
    if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep))
      continue
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile())
      return candidate
  }
  return null
}

function assertPrerenderedOutputs() {
  const missing = TARGETS.filter(target => !fs.existsSync(target.htmlFile))
  if (missing.length > 0) {
    const paths = missing.map(t => path.relative(path.resolve(SCRIPT_DIR, '..'), t.htmlFile)).join(', ')
    console.error(`Missing prerendered CV HTML (${paths}). Run pnpm generate before pnpm generate:cv`)
    process.exit(1)
  }
}

function createStaticServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Method Not Allowed')
      return
    }

    const file = resolveFile(req.url ?? '/')
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
      return
    }

    const ext = path.extname(file).toLowerCase()
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream' })
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    fs.createReadStream(file).pipe(res)
  })
}

function startServer(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      server.off('error', reject)
      const address = server.address()
      if (!address || typeof address !== 'object') {
        reject(new Error('Failed to obtain ephemeral server port'))
        return
      }
      resolve(address.port)
    })
  })
}

function closeServer(server) {
  return new Promise((resolve) => {
    if (!server.listening) {
      resolve()
      return
    }
    server.close(() => resolve())
    server.closeAllConnections?.()
  })
}

function verifyPdfFile(filePath) {
  if (!fs.existsSync(filePath))
    throw new Error(`Expected PDF was not written: ${filePath}`)

  const stat = fs.statSync(filePath)
  if (stat.size < MIN_PDF_BYTES)
    throw new Error(`Generated PDF is unexpectedly small (${stat.size} bytes < ${MIN_PDF_BYTES}): ${filePath}`)

  const header = Buffer.alloc(5)
  const fd = fs.openSync(filePath, 'r')
  try {
    fs.readSync(fd, header, 0, 5, 0)
  }
  finally {
    fs.closeSync(fd)
  }

  const magic = header.toString('ascii')
  if (magic !== '%PDF-')
    throw new Error(`Invalid PDF header in ${filePath}: expected "%PDF-", got ${JSON.stringify(magic)}`)

  return stat.size
}

async function main() {
  assertPrerenderedOutputs()
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const server = createStaticServer()
  let browser

  try {
    const port = await startServer(server)
    const baseUrl = `http://127.0.0.1:${port}`

    browser = await chromium.launch({ headless: true })
    const context = await browser.newContext()
    const page = await context.newPage()

    for (const target of TARGETS) {
      const outFile = path.resolve(OUT_DIR, target.filename)
      if (!outFile.startsWith(OUT_DIR + path.sep))
        throw new Error(`Refusing to write outside ${OUT_DIR}: ${outFile}`)

      await page.goto(`${baseUrl}${target.route}`, {
        waitUntil: 'networkidle',
        timeout: NAV_TIMEOUT_MS,
      })
      await page.emulateMedia({ media: 'print' })
      await page.evaluate(async () => {
        if (document.fonts?.ready)
          await document.fonts.ready
        const images = Array.from(document.querySelectorAll('img'))
        // Below-the-fold lazy images otherwise never emit load/error before PDF generation.
        for (const img of images) img.loading = 'eager'
        await Promise.all(images.map((img) => {
          if (img.complete)
            return Promise.resolve()
          return new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true })
            img.addEventListener('error', resolve, { once: true })
          })
        }))
      })

      await page.pdf({
        path: outFile,
        format: 'A4',
        preferCSSPageSize: true,
        printBackground: true,
      })

      const size = verifyPdfFile(outFile)
      console.log(`Generated ${target.filename} (${size} bytes)`)
    }
  }
  finally {
    if (browser)
      await browser.close()
    await closeServer(server)
  }
}

await main()
