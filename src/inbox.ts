import type { IncomingMessage, ServerResponse } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
export type Entry = { reply: string; message: string; requestId: string; website: string }
export function accept(data: unknown, save: (e: Entry) => boolean) {
  if (typeof data !== 'object' || !data) return 400
  const { message, reply, requestId, website } = data as Entry
  if (
    website !== '' ||
    typeof message !== 'string' ||
    !message.trim() ||
    message.length > 6000 ||
    typeof requestId !== 'string' ||
    !/^[-0-9a-f]{36}$/.test(requestId) ||
    typeof reply !== 'string' ||
    reply.length > 180 ||
    !/^\S+@[^@\s]+\.[^@\s]+$/.test(reply)
  )
    return 422
  try {
    return save({ reply, message, requestId, website }) ? 201 : 200
  } catch {
    return 503
  }
}
export function storage(dir: string, days: number) {
  const base = resolve(dir)
  if (base.startsWith(resolve('dist'))) throw new Error('Use private storage outside dist')
  mkdirSync(base, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(resolve(base, 'leads.sqlite'))
  db.exec(
    'CREATE TABLE IF NOT EXISTS enquiries(id TEXT PRIMARY KEY,created INTEGER,reply TEXT,message TEXT)',
  )
  const expire = () =>
    db.prepare('DELETE FROM enquiries WHERE created < ?').run(Date.now() - days * 86400000)
  expire()
  const job = setInterval(expire, 3600000)
  job.unref()
  return {
    save: ({ requestId, reply, message }: Entry) =>
      !!db
        .prepare('INSERT OR IGNORE INTO enquiries VALUES (?, ?, ?, ?)')
        .run(requestId, Date.now(), reply, message).changes,
    close: () => {
      clearInterval(job)
      db.close()
    },
  }
}
export function handler(enabled: boolean, dir: string, days: number, origin: string) {
  const db = enabled ? storage(dir, days) : null
  const limits = new Map<string, number>()
  setInterval(() => limits.clear(), 60000).unref()
  return async (req: IncomingMessage, res: ServerResponse) => {
    const end = (code: number) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ received: code === 200 || code === 201 }))
    }
    if (!db) return end(404)
    if (
      req.method !== 'POST' ||
      !req.headers['content-type']?.startsWith('application/json') ||
      (origin && req.headers.origin !== origin) ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return end(403)
    const key = req.socket.remoteAddress || ''
    const count = limits.get(key) || 0
    if (count >= 6 || limits.size >= 10000) return end(429)
    limits.set(key, count + 1)
    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 18000) return end(413)
      }
      return end(accept(JSON.parse(body), db.save))
    } catch {
      return end(400)
    }
  }
}
