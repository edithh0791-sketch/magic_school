import test from 'node:test'
import assert from 'node:assert/strict'
import { writeFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { contextOf, generate, promptFor } from '../server/director.js'
import { createApp } from '../server/index.js'
import { localEvent, validEvent } from '../public/events.js'
import { Director } from '../public/director.js'

const ctx = {
  student: 1,
  stage: 1,
  wave: 3,
  hp: 20,
  level: 3,
  combo: 12,
  seed: 54321,
  spell: 2,
  previous: 'guard',
  lastElement: 'bloom',
  completed: true,
}
const ev = { ...localEvent(ctx), title: '달의 악보', monster: '은하수호자' }
test('only bounded state fields reach the prompt and unsafe output is rejected', () => {
  assert.deepEqual(contextOf({ ...ctx, extra: 'avoid arbitrary input' }), ctx)
  for (const bad of [
    { stage: 3 },
    { level: 0 },
    { seed: Infinity },
    { wave: '2' },
    { spell: 8 },
    { previous: 'constructor' },
    { lastElement: '<script>' },
    { student: -1 },
  ]) {
    assert.equal(contextOf({ ...ctx, ...bad }), null)
  }
  const prompt = promptFor(ctx)
  for (const text of ['카엘', '수호자 보스전', '비밀 대도서관', '20%', '12', '번개', '꽃잎', '성공'])
    assert.ok(prompt.includes(text))
  for (const bad of [
    { giftB: ev.giftA },
    { optionA: '' },
    { monster: '<img src=x>' },
    { story: 'a'.repeat(500) },
    { crest: '1234' },
    { tactic: 'constructor' },
    { mission: 'foo' },
    { unexpected: true },
  ])
    assert.equal(validEvent({ ...ev, ...bad }), false)
})
async function helper(t, body) {
  const dir = await mkdtemp(join(tmpdir(), 'astel-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const bin = join(dir, 'codex')
  await writeFile(bin, '#!/usr/bin/env node\n' + body, { mode: 0o700 })
  return bin
}
test('CLI adapter passes schema, prompt and isolation flags and reads the actual result file', async (t) => {
  const bin = await helper(
    t,
    `
    const fs=require('fs'),assert=require('node:assert/strict')
    const args=process.argv
    const after=flag=>args[args.indexOf(flag)+1]
    assert.ok(args.includes('exec')&&args.includes('--ephemeral')&&args.includes('features.shell_tool=false'))
    assert.equal(after('--sandbox'),'read-only')
    assert.equal(args.at(-1),'-')
    assert.ok(fs.readFileSync(0,'utf8').includes('카엘'))
    const schema=JSON.parse(fs.readFileSync(after('--output-schema'),'utf8'))
    assert.equal(schema.additionalProperties,false)
    assert.ok(schema.required.includes('story'))
    console.log('untrusted stdout')
    fs.writeFileSync(after('--output-last-message'),JSON.stringify(${JSON.stringify(ev)}))
  `
  )
  assert.deepEqual(await generate(ctx, { bin }), ev)
})
test('CLI failure modes terminate and report safe codes', async (t) => {
  const bin = await helper(t, 'setInterval(()=>{},100)')
  await assert.rejects(generate(ctx, { bin, timeout: 80 }), /timeout/)
  await assert.rejects(generate(ctx, { bin: bin + '-missing' }), /missing/)
  const bad = await helper(
    t,
    `require('fs').writeFileSync(process.argv[process.argv.indexOf('--output-last-message')+1],'{}')`
  )
  await assert.rejects(generate(ctx, { bin: bad }), /invalid/)
  const denied = await helper(
    t,
    `console.error('HTTP CONNECT failed with status 403');setInterval(()=>{},500)`
  )
  await assert.rejects(generate(ctx, { bin: denied }), /network/)
})
async function serve(t, options) {
  const server = createApp(options).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port
  const post = async (body = ctx, headers = {}) =>
    fetch(url + '/api/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-astel': 'battle', ...headers },
      body: JSON.stringify(body),
    })
  return { url, post }
}
test('server rejects invalid inputs, only serves public files and rate-limits generation', async (t) => {
  let calls = 0
  const { url, post } = await serve(t, {
    enabled: true,
    director: async (state) => {
      calls++
      assert.deepEqual(state, ctx)
      return ev
    },
  })
  assert.match(await (await fetch(url)).text(), /아스텔 마법학교/)
  for (const path of [
    '/server/index.js',
    '/.git/config',
    '/art/..%2fserver/index.js',
    '/package.json',
  ]) {
    assert.equal((await fetch(url + path)).status, 404)
  }
  assert.equal((await post(ctx, { 'x-astel': 'invalid' })).status, 403)
  assert.equal((await post({ hp: -1 })).status, 400)
  assert.equal((await post({ data: 'x'.repeat(2000) })).status, 413)
  assert.deepEqual(await (await post()).json(), { source: 'codex', event: ev })
  assert.equal((await (await post()).json()).reason, 'limit')
  assert.equal(calls, 1)
})
test('offline and failed servers supply an explicit local fallback without leaking error details', async (t) => {
  for (const [enabled, reason] of [
    [true, 'cli'],
    [false, 'disabled'],
  ]) {
    const { post } = await serve(t, {
      enabled,
      director: async () => {
        throw new Error('internal detail')
      },
    })
    assert.deepEqual(await (await post()).json(), { source: 'local', reason, event: localEvent(ctx) })
  }
})
test('pending replies cannot overwrite a user-selected local encounter', async (t) => {
  let resolve
  t.mock.method(
    globalThis,
    'fetch',
    () =>
      new Promise((r) => {
        resolve = r
      })
  )
  const d = new Director(() => {})
  const task = d.prepare(ctx, true)
  assert.ok(d.waiting)
  d.useLocal()
  resolve(Response.json({ source: 'codex', event: ev }))
  await task
  assert.equal(d.entry.source, 'local')
  assert.deepEqual(d.entry.event, localEvent(ctx))
  d.reset()
  assert.equal(d.entry, null)
})
