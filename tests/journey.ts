import { chromium } from 'playwright'
import { strict as a } from 'node:assert'
import { mkdirSync } from 'node:fs'
import { pages } from '../src/pages.ts'
const baseURL = process.env.QA_URL || 'http://127.0.0.1:3000/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const context = await browser.newContext({
  baseURL,
  viewport: { width: 390, height: 844 },
  permissions: ['clipboard-write', 'clipboard-read'],
})
const page = await context.newPage()
page.setDefaultTimeout(7000)
const errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(-780))
})
page.on('request', (r) => {
  if (!r.url().startsWith(baseURL) && !r.url().startsWith('blob:')) errors.push(r.url())
})
const find = (s: string) => page.locator(s).first()
const click = (s: string) => find(s).click()
mkdirSync('test-results', { recursive: true })
const shot = async (name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/' + name + '.png' })
}
try {
  await page.goto('/')
  await shot('phone')
  await click('.trial a')
  await click('#trial a')
  await find('[data-field=mode]').waitFor()
  a.equal(await find('[data-field=mode]').inputValue(), 'trial')
  await shot('trialcontact')
  await click('.fields a')
  await click('[data-step="1"]')
  await click('[value="Admin"]')
  await click('[data-step="2"]')
  await find('#manual').fill('A custom brief')
  await click('#copy')
  a.equal(await page.evaluate(() => navigator.clipboard.readText()), 'A custom brief')
  const file = page.waitForEvent('download')
  await click('#save')
  await file
  await click('.editor a')
  a.equal(await find('#manual').inputValue(), 'A custom brief')
  await click('.menuBtn')
  await page.goBack()
  await page.locator('.menuBtn').waitFor()
  await click('.bar .word')
  await click('#inspect')
  await click('[data-view="3"]')
  a.match(await find('.component output').innerText(), /:1/)
  await click('[data-view="0"]')
  await click('.pitch a[href="/work"]')
  await click('[data-filter="Apps"]')
  await click('a[href="/work/lazypu"]')
  await page.goBack()
  await find('[data-filter="Apps"][aria-current]').waitFor()
  console.log('Commercial journey passed')
  for (const [path, title] of pages.slice(0, -1)) {
    if (process.env.COMMERCIAL && path.startsWith('/labs')) continue
    const response = await page.goto(path)
    a.equal(response?.status(), 200, path)
    await page.reload()
    a.ok((await page.title()).startsWith(title), path)
    a.equal(await page.locator('h1').count(), 1, path)
    for (const url of await page
      .locator('a[href]')
      .evaluateAll((links) => links.map((l) => (l as HTMLAnchorElement).pathname)))
      a.ok(
        pages.some((p) => p[0] === url),
        path + ' → ' + url,
      )
    for (const w of [320, 360, 390, 768, 844, 1366, 1440]) {
      const h = (
        { 320: 740, 360: 800, 390: 844, 768: 1024, 844: 390, 1366: 768, 1440: 900 } as Record<
          number,
          number
        >
      )[w]
      await page.setViewportSize({ width: w, height: h })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (overflow > 1) errors.push(path + ' ' + w + ' overflow ' + overflow)
      if (
        w === 1440 &&
        [
          '/',
          '/agency-partnerships',
          '/work/vishuddham',
          '/services/figma-to-code',
          '/estimate',
          '/contact',
          '/labs',
        ].includes(path)
      )
        await shot(path.replaceAll('/', '-'))
    }
    console.log('OK', path)
  }
  a.equal((await page.goto('/no-page'))?.status(), 404)
  console.log('errors', errors)
  a.deepEqual(errors, [])
} finally {
  await browser.close()
}
