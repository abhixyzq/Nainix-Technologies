import { test } from 'node:test'
import { strict as a } from 'node:assert'
import { fresh, channels, toggle, message, parts, quote, estimate } from '../src/scope.ts'
import type { Rate } from '../src/scope.ts'
import { accept, storage } from '../src/inbox.ts'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
const rate: Rate = { base: [500000, 700000], fees: { Forms: [100000, 200000], Support: [50000, 50000] } }
test('base, recurring, extra units, bundle and missing prices', () => {
  const d = fresh()
  a.equal(estimate(d, {}), 'Estimate on request')
  a.deepEqual(quote(d, rate)?.once, rate.base)
  toggle(d, 'Forms', true)
  toggle(d, 'Support', true)
  a.deepEqual(quote(d, rate)?.once, [600000, 900000])
  a.deepEqual(quote(d, rate)?.monthly, [50000, 50000])
  toggle(d, 'CMS', true)
  a.equal(quote(d, rate), null)
  d.units = 3
  a.deepEqual(
    quote(d, {
      ...rate,
      included: 2,
      extra: [100, 200],
      bundles: [{ items: ['CMS', 'Forms'], price: [1000, 2000] }],
    })?.once,
    [501100, 702200],
  )
})
test('remove dependent feature and geometry', () => {
  const d = fresh()
  toggle(d, 'Admin', true)
  a.ok(parts(d).access)
  a.ok(parts(d).data)
  toggle(d, 'Accounts', false)
  a.deepEqual(d.options, [])
  a.deepEqual(quote(d, rate)?.once, rate.base)
})
test('draft handoff and long message', () => {
  const d = fresh()
  d.goal = 'A & B? + ☘'
  const t = message(d)
  a.deepEqual(channels(t, '', ''), [])
  const c = channels(t, 'test@example.invalid', '919999999999')
  for (const [u] of c) a.ok(u.endsWith(encodeURIComponent(t)))
  a.equal(channels('a'.repeat(1900), 'test@example.invalid', '')[0][0], '')
})
test('offline inbox with validation, duplicate and failure', () => {
  const dir = mkdtempSync(tmpdir() + '/nainix-')
  const db = storage(dir, 7)
  const entry = {
    reply: 'test@example.invalid',
    requestId: crypto.randomUUID(),
    message: 'Sample',
    website: '',
  }
  try {
    a.equal(accept({}, db.save), 422)
    a.equal(accept({ ...entry, website: 'bot' }, db.save), 422)
    a.equal(accept(entry, db.save), 201)
    a.equal(accept(entry, db.save), 200)
    a.equal(
      accept(entry, () => {
        throw Error()
      }),
      503,
    )
  } finally {
    db.close()
    rmSync(dir, { recursive: true })
  }
})
