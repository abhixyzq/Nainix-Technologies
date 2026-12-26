import { gzipSync } from 'node:zlib'
import { readFileSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { pages } from '../src/pages.ts'
const assets = readdirSync('dist/assets')
function bytes(file: string) {
  const buf = readFileSync('dist/' + file)
  return file.endsWith('.woff2') ? buf.length : gzipSync(buf).length
}
function inspect(path: string, accelerated = false) {
  const files = new Set<string>([
    path.slice(1) + (path === '/' ? '' : '/') + 'index.html',
    'assets/site.css',
    'assets/dm-sans.woff2',
    'assets/space-grotesk.woff2',
  ])
  function add(name: string) {
    const key = 'assets/' + name
    if (files.has(key)) return
    files.add(key)
    const content = readFileSync('dist/' + key, 'utf8')
    for (const m of content.matchAll(/(?:from\s*|import\s*)["']\.\/(chunk-[A-Z0-9]+\.js)/g)) add(m[1])
  }
  const include = (prefix: string) =>
    add(assets.find((a) => a.startsWith(prefix + '-') && a.endsWith('.js'))!)
  add('client.js')
  if (['/estimate', '/contact'].includes(path)) {
    include('builder')
    files.add('settings.json')
  }
  if (path.startsWith('/labs')) files.add('assets/labs.css')
  if (path === '/labs') {
    include('tide')
    add('sea-thread.js')
  }
  if (path.endsWith('2057')) {
    include('director')
    include(accelerated ? 'renderer' : 'software')
  }
  const sum = (s: string[]) => s.reduce((a, f) => a + bytes(f), 0)
  console.log(
    path + (accelerated ? ' WebGL' : ''),
    'gzip bytes including fonts',
    sum([...files]),
    'JS only',
    sum([...files].filter((f) => f.endsWith('.js'))),
  )
}
for (const path of ['/', '/work/vishuddham', '/estimate', '/labs', '/labs/2057']) inspect(path)
inspect('/labs/2057', true)
const refs = new Set(pages.map(([u]) => u))
const names = new Set(),
  descriptions = new Set()
for (const [url, title, desc] of pages) {
  const html = readFileSync('dist' + url + '/index.html', 'utf8')
  assert.equal(html.match(/<h1[ >]/g)?.length, 1)
  assert.ok(!names.has(title) && !descriptions.has(desc))
  names.add(title)
  descriptions.add(desc)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(ids).size, ids.length, url + ' duplicate id')
  for (const [, href] of html.matchAll(/href="(\/[^"]+)"/g)) {
    const u = new URL(href, 'https://example.invalid')
    if (u.pathname.includes('.')) continue
    assert.ok(refs.has(u.pathname), url + ' → ' + u.pathname)
    if (u.hash)
      assert.ok(
        readFileSync('dist' + u.pathname + '/index.html', 'utf8').includes(
          'id="' + u.hash.slice(1) + '"',
        ),
      )
  }
}
const list = readdirSync('dist', { recursive: true }).map(String)
assert.ok(!list.some((f) => /\.(png|jpg|webp|gif|mp4|mp3|webm|glb|wav|hdr)$/i.test(f)))
for (const f of list.filter((f) => /\.(html|css|js)$/.test(f)))
  assert.ok(!/data:(image|audio|video)\//.test(readFileSync('dist/' + f, 'utf8')), f)
console.log(
  'PASS link targets, unique headings, titles, descriptions and IDs, asset extensions, data URLs',
)
