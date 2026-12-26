import { test } from 'node:test'
import { strict as a } from 'node:assert'
import { handler } from '../src/inbox.ts'
import { Readable } from 'node:stream'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import type { IncomingMessage, ServerResponse } from 'node:http'
test('local adapter refuses wrong origin, disabled delivery, oversized requests and repeated bursts', async () => {
  const dir = mkdtempSync(tmpdir() + '/inbox-')
  const origin = 'https://example.invalid'
  const live = handler(true, dir, 30, origin)
  const disabled = handler(false, dir, 30, origin)
  async function submit(data: string, client = origin, process = live) {
    let status = 0
    const req = Object.assign(Readable.from([data]), {
      headers: { 'content-type': 'application/json', origin: client },
      method: 'POST',
      socket: { remoteAddress: '127.0.0.1' },
    })
    await process(
      req as unknown as IncomingMessage,
      {
        writeHead: (n: number) => {
          status = n
        },
        end: () => {},
      } as unknown as ServerResponse,
    )
    return status
  }
  try {
    const body = JSON.stringify({
      reply: 'agency@example.invalid',
      message: 'Local test only',
      requestId: crypto.randomUUID(),
      website: '',
    })
    a.equal(await submit(body, origin, disabled), 404)
    a.equal(await submit(body, 'https://other.invalid'), 403)
    a.equal(await submit('a'.repeat(18001)), 413)
    a.equal(await submit('{'), 400)
    a.equal(await submit('{}'), 422)
    a.equal(await submit(body), 201)
    a.equal(await submit(body), 200)
    a.equal(await submit(body), 200)
    a.equal(await submit(body), 429)
  } finally {
    rmSync(dir, { recursive: true })
  }
})
