import { handler } from './src/inbox.ts'
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { extname } from 'node:path'
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}
if (existsSync('.env')) process.loadEnvFile()
const config = JSON.parse(readFileSync('dist/settings.json', 'utf8'))
const inbox = handler(
  config.inbox && process.env.ENABLE_INBOX === 'yes',
  process.env.INBOX_DIRECTORY || 'data',
  config.days,
  config.origin,
)
const server = createServer(async (req, res) => {
  let url: URL
  try {
    url = new URL(req.url || '/', 'http://localhost')
  } catch {
    res.writeHead(400)
    res.end()
    return
  }
  if (process.env.npm_lifecycle_event === 'dev' && url.pathname === '/qa') {
    res.setHeader('Content-Type', 'text/html')
    res.end(readFileSync('tests/qa.html'))
    return
  }
  if (process.env.npm_lifecycle_event === 'dev' && url.pathname === '/axe.js') {
    res.setHeader('Content-Type', 'application/javascript')
    res.end(readFileSync('node_modules/axe-core/axe.min.js'))
    return
  }
  if (url.pathname === '/api/enquiry') return inbox(req, res)
  const path = url.pathname.replace(/\/$/, '')
  const file = 'dist' + path + (extname(path) ? '' : '/index.html')
  const ok =
    /^[/a-zA-Z0-9_.-]*$/.test(path) &&
    !path.includes('..') &&
    existsSync(file) &&
    statSync(file).isFile()
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'",
  )
  res.setHeader('Content-Type', ok ? types[extname(file)] || 'text/plain' : 'text/html')
  res.statusCode = ok ? 200 : 404
  const body = readFileSync(ok ? file : 'dist/404.html')
  if (!/\.(woff2|jpg|jpeg|png|webp)$/.test(file) && req.headers['accept-encoding']?.includes('gzip')) {
    res.setHeader('Content-Encoding', 'gzip')
    res.end(gzipSync(body))
  } else res.end(body)
})
server.listen(
  Number(process.env.PORT || process.argv[process.argv.indexOf('--port') + 1]) || 3000,
  process.env.HOST || '0.0.0.0',
)
