import { mkdirSync, rmSync, writeFileSync, cpSync, copyFileSync, readFileSync } from 'node:fs'
import { build, transform } from 'esbuild'
import { logo } from './src/brand.ts'
import { owner } from './src/owner.ts'
if (process.loadEnvFile && (await import('node:fs')).existsSync('.env')) process.loadEnvFile()
const env = process.env
const https = (s = '') => {
  if (!s) return ''
  const u = new URL(s)
  if (u.protocol !== 'https:' || u.username || u.password) throw Error('Use a public HTTPS URL')
  return u.href
}
owner.origin = env.SITE_ORIGIN ? new URL(https(env.SITE_ORIGIN)).origin : ''
owner.email = env.BUSINESS_EMAIL || ''
owner.phone = env.WHATSAPP_NUMBER || ''
owner.calendar = https(env.CALENDAR_URL)
owner.inbox = env.ENABLE_INBOX === 'yes' && !!owner.email
owner.days = Math.max(1, Math.min(365, Math.floor(Number(env.RETENTION_DAYS) || 30)))
for (const [k, v] of Object.entries(owner.links)) owner.links[k] = https(v)
if (
  (owner.email && !/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(owner.email)) ||
  (owner.phone && !/^\d{8,15}$/.test(owner.phone))
)
  throw Error('Invalid channel')
const { pages, shell } = await import('./src/pages.ts')
rmSync('dist', { force: true, recursive: true })
cpSync('public', 'dist', { recursive: true })
cpSync('licenses', 'dist/licenses', { recursive: true })
mkdirSync('dist/assets', { recursive: true })
for (const name of ['dm-sans', 'space-grotesk']) {
  const root = 'node_modules/@fontsource-variable/' + name
  copyFileSync(root + '/files/' + name + '-latin-wght-normal.woff2', 'dist/assets/' + name + '.woff2')
  copyFileSync(root + '/LICENSE', 'dist/assets/' + name + '-LICENSE.txt')
}
const write = (f: string, s: string) => writeFileSync('dist/' + f, s)
write('favicon.svg', logo('fav', true))
write('settings.json', JSON.stringify(owner))
const css = (await transform(readFileSync('src/site.css', 'utf8'), { loader: 'css', minify: true })).code
write('assets/site.css', css)
write(
  'assets/labs.css',
  (await transform(readFileSync('src/labs.css', 'utf8'), { loader: 'css', minify: true })).code,
)
await build({
  entryPoints: ['src/sea-thread.ts'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  outdir: 'dist/assets',
})
await build({
  entryPoints: ['src/client.ts'],
  outdir: 'dist/assets',
  bundle: true,
  format: 'esm',
  splitting: true,
  minify: true,
  target: 'es2022',
  legalComments: 'eof',
  chunkNames: '[name]-[hash]',
})
for (const [path, title, desc, view] of pages) {
  const canonical =
    owner.origin && path != '/404'
      ? '<link rel="canonical" href="' + owner.origin + path + '">'
      : '<meta name="robots" content="noindex,nofollow">'
  const content = `<!DOCTYPE html><html lang="en" id="top"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — Nainix Technologies</title><meta name="description" content="${desc}">${canonical}<link rel="icon" href="/favicon.svg"><link rel="preload" href="/assets/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/space-grotesk.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site.css">${path.startsWith('/labs') ? '<link rel="stylesheet" href="/assets/labs.css">' : ''}<script type="module" src="/assets/client.js"></script></head><body class="${path.startsWith('/labs') ? 'dark' : ''}" data-path="${path}">${shell(path, view())}</body></html>`
  mkdirSync('dist' + path, { recursive: true })
  write(path === '/' ? 'index.html' : path.slice(1) + '/index.html', content)
  if (path === '/404') write('404.html', content)
}
write(
  'robots.txt',
  'User-agent: *\n' +
    (owner.origin ? 'Allow: /\nSitemap: ' + owner.origin + '/sitemap.xml' : 'Disallow: /'),
)
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (owner.origin
      ? pages
          .slice(0, -1)
          .map(([p]) => '<url><loc>' + owner.origin + p + '</loc></url>')
          .join('')
      : '') +
    '</urlset>',
)
console.log(pages.length - 1, 'pages + 404')
