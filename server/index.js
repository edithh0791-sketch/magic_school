import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { contextOf, generate } from './director.js'
import { localEvent } from '../public/events.js'

const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  webp: 'image/webp',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  txt: 'text/plain',
}
export function createApp({ director = generate, enabled = process.env.CODEX_ENABLED !== '0' } = {}) {
  let busy = false,
    next = 0,
    lastFailure = ''
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"
    )
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    try {
      if (req.method === 'POST' && req.url === '/api/event') {
        if (
          req.headers['content-type'] !== 'application/json' ||
          req.headers['x-astel'] !== 'battle' ||
          (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
        )
          return send(403, { error: 'origin' })
        let data = ''
        for await (const chunk of req) {
          data += chunk
          if (data.length > 1024) return send(413, { error: 'size' })
        }
        let ctx
        try {
          ctx = contextOf(JSON.parse(data))
        } catch {}
        if (!ctx) return send(400, { error: 'context' })
        const offline = (reason) => send(200, { source: 'local', reason, event: localEvent(ctx) })
        if (!enabled) return offline('disabled')
        if (busy) return offline('busy')
        if (Date.now() < next) return offline(lastFailure || 'limit')
        const cancel = new AbortController()
        res.once('close', () => {
          if (!res.writableEnded) cancel.abort()
        })
        busy = true
        next = Date.now() + 5000
        try {
          const event = await director(ctx, { signal: cancel.signal })
          lastFailure = ''
          send(200, { source: 'codex', event })
        } catch (err) {
          lastFailure = ['missing', 'login', 'timeout', 'invalid', 'network', 'cancelled'].includes(
            err.message
          )
            ? err.message
            : 'cli'
          next = Date.now() + (lastFailure === 'cancelled' ? 0 : 30000)
          offline(lastFailure)
        } finally {
          busy = false
        }
        return
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { error: 'method' })
      const path = req.url.split('?')[0]
      if (path === '/api/status') return send(200, { enabled, busy })
      const file = path === '/' ? 'index.html' : path.slice(1)
      const ext = file.split('.').at(-1)
      if (!/^(art\/)?[\w-]+\.\w+$/.test(file) || !Object.hasOwn(types, ext))
        return send(404, { error: 'missing' })
      const buf = await readFile(new URL('../public/' + file, import.meta.url))
      res.writeHead(200, {
        'Content-Type': types[ext],
        'Cache-Control': file.startsWith('art/') ? 'public, max-age=3600' : 'no-cache',
      })
      res.end(buf)
    } catch {
      if (!res.headersSent) send(404, { error: 'missing' })
    }
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT || 3000)
  createApp().listen(port, process.env.HOST || '127.0.0.1', () =>
    console.log('아스텔 마법학교 · port ' + port)
  )
}
