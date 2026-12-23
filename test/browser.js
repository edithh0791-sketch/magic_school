import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.js'
import { localEvent } from '../public/events.js'

// Run this smoke test without using a Codex account. The process contract is tested separately.
const requests = []
const server = createApp({
  enabled: true,
  director: async (ctx) => {
    requests.push(ctx)
    return {
      ...localEvent(ctx),
      title: '푸른 별의 시험',
      monster: '조각별 수호자',
      giftA: 'power',
      giftB: 'gold',
      mission: 'coin',
    }
  },
}).listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
let browser
const executablePath =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
async function pageFor(width, height, hasTouch = false) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.setDefaultTimeout(12000)
  await page.goto(url)
  await page.waitForSelector('#hud')
  await page.waitForSelector('.admitButton')
  await page.evaluate(()=>document.fonts.ready)
  await shot(page,hasTouch?'opening-phone':'opening')
  if(hasTouch){
    await page.tap('[data-act=pickStudent-2]')
    assert.match(await page.innerText('.admitBio'),/세나/)
    await page.tap('[data-act=pickStudent-0]')
    await page.tap('.admitButton')
  }else{
    await page.keyboard.press('ArrowRight')
    assert.match(await page.innerText('.admitBio'),/카엘/)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Enter')
  }
  await page.waitForSelector('#veil',{state:'hidden'})
  return page
}
async function shot(page, name) {
  if (process.env.SCREENSHOTS) {
    await page.waitForTimeout(280)
    await page.screenshot({ path: process.env.SCREENSHOTS + '/' + name + '.png' })
  }
}
try {
  browser = await chromium.launch({ executablePath })
  const page = await pageFor(1440, 810)
  await shot(page, 'campus')
  const press = (k) => page.keyboard.press(k)
  const click = (selector) => page.locator(selector).click()
  const profile = () => page.evaluate(() => JSON.parse(localStorage.getItem('astel-v1')).profile)
  for (const [key, title] of [
    ['h', '조작법'], ['k', '마법서'], ['i', '학생 가방'], ['j', '마법 일지'],
    ['b','마물과 물고기'], ['m','아스텔 전도'],['Escape', '일시정지'],
  ]) {
    await press(key)
    assert.equal(await page.innerText('#heading'), title)
    if(key==='m')await shot(page,'map')
    await press('Escape')
  }
  await press('v')
  await page.waitForSelector('.novel')
  await shot(page,'story')
  await press('Space')
  const firstLetter = await page.innerText('.prose')
  await page.reload()
  await page.waitForSelector('.novel')
  assert.equal(await page.innerText('.prose'),firstLetter)
  await press('ArrowLeft')
  await click('[data-act=skip]')
  await page.waitForSelector('[data-act=enroll]')
  await shot(page,'prologue')
  await click('[data-act=enroll]')
  assert.equal((await profile()).travel.enrolled,true)
  await press('Escape')
  assert.equal(requests.length,0)
  for (const mat of ['별꽃','복숭아버섯','태양석']) {
    await press('m')
    await page.getByRole('button',{name:mat,exact:true}).click()
    await page.locator('#messages').getByText(mat + ' 채집 완료!').waitFor({timeout:25000})
  }
  await press('m')
  await click('[data-act=walk-brew]')
  await page.waitForSelector('[data-act="craft-potion"]',{timeout:25000})
  await click('[data-act="craft-potion"]')
  assert.equal((await profile()).potions, 7)
  await press('Escape')
  await press('t')
  await click('[data-act=student]')
  await click('[data-act=swap-1]')
  await page.getByRole('button', { name: '연속 베기 Z' }).waitFor()
  await shot(page, 'kael')
  await page.reload()
  await page.waitForSelector('#hud')
  assert.equal((await profile()).student, 1)
  await press('t')
  await click('[data-act=stage-0]')
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='별빛 정원')
  await shot(page, 'garden')
  await page.keyboard.down('d')
  await page.waitForTimeout(260)
  await press('Space')
  await page.keyboard.up('d')
  await press('Escape')
  const paused = await page.innerText('#hp')
  await page.waitForTimeout(750)
  assert.equal(await page.innerText('#hp'), paused)
  await press('Escape')
  for (let wave = 1; wave <= 3; wave++) {
    await page.keyboard.down('z')
    const start = Date.now()
    for (let i = 0; !(await page.isVisible('#veil')); i++) {
      if (Date.now() - start > 50000) throw new Error('wave timed out: ' + wave)
      for (const key of ['q', 'e', 'r', 'f']) await press(key)
      if (i === 2) await shot(page, 'battle' + wave)
      await page.waitForTimeout(600)
    }
    await page.keyboard.up('z')
    if (wave < 3) {
      await page.waitForSelector('button.choice')
      await shot(page, 'choice' + wave)
      assert.match(await page.innerText('#panel'), /푸른 별의 시험/)
      assert.match(await page.innerText('#panel'), /Codex CLI/)
      const painted = await page
        .locator('.scene')
        .evaluate((el) => el.getContext('2d').getImageData(70, 80, 1, 1).data[3])
      assert.equal(painted, 255)
      await click('[data-act=choose-A]')
      await page.waitForFunction(
        (n) => document.querySelector('#wave').innerText === String(n),
        wave + 1
      )
      await shot(page, 'ready' + (wave + 1))
    } else {
      if(await page.isVisible('.novel'))await click('[data-act=skip]')
      await shot(page, 'victory')
      assert.equal(await page.innerText('#heading'), '실습 완료')
      assert.equal((await profile()).unlocked, 1)
      await click('[data-act=new-1]')
      await page.waitForFunction(() => document.querySelector('#place').textContent === '비밀 대도서관')
      await shot(page, 'archive')
    }
  }
  assert.deepEqual(
    requests.map((c) => c.wave),
    [2, 3]
  )
  assert.equal(requests[1].previous, 'power')
  await press('i')
  await click('[data-act=wand]')
  assert.equal((await profile()).wand, 1)
  await page.close()
  console.log(
    'Desktop · menus, campus, saved inventory, switching, pause, encounters, boss, upgrade, unlock passed'
  )
  const mobile = await pageFor(390, 844, true)
  await shot(mobile, 'phone')
  await mobile.tap('[data-open=settings]')
  await mobile.tap('[role=switch][data-act=toggle-ai]')
  await mobile.tap('.close')
  await mobile.tap('#minimap')
  await shot(mobile,'phone-map')
  await mobile.tap('.close')
  await mobile.tap('nav [data-open=school]')
  await mobile.tap('[data-act=stage-0]')
  await mobile.tap('.slot:nth-child(2)')
  await mobile.waitForFunction(() => document.querySelector('#mp').innerText !== '150 / 150')
  await mobile.setViewportSize({ width: 844, height: 390 })
  await mobile.tap('.slot:nth-child(3)')
  await mobile.waitForTimeout(400)
  await shot(mobile, 'landscape')
  await mobile.tap('nav [data-open=school]')
  await mobile.tap('[data-act=leave]')
  await mobile.tap('[data-act=campus]')
  await mobile.waitForSelector('#minimap')
  await mobile.tap('nav [data-open=school]')
  await mobile.tap('[data-act=student]')
  await mobile.tap('[data-act=swap-2]')
  await mobile.waitForSelector('#game.bunny')
  await shot(mobile,'sena')
  await mobile.close()
  console.log('Touch · settings, casting, rotation, campus and student selection passed')
  // The single-file build must work from just its bytes, without a single subresource.
  const offline = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } })
  offline.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  offline.on('pageerror', (e) => errors.push(e.message))
  offline.on('request', (r) => {
    if (r.resourceType() !== 'document' && /^https?:/.test(r.url())) errors.push(r.url())
  })
  await offline.route('http://127.0.0.1/Astel.html', async (route) =>
    route.fulfill({ contentType: 'text/html', body: await readFile('dist/Astel.html') })
  )
  await offline.goto('http://127.0.0.1/Astel.html')
  await offline.waitForSelector('#hud')
  await offline.click('.admitButton')
  await shot(offline, 'standalone')
  await offline.keyboard.press('t')
  await offline.click('[data-act=stage-0]')
  for (const i of [1, 2]) {
    await offline.keyboard.down('z')
    for (let j = 0; j < 50 && !(await offline.isVisible('#veil')); j++) {
      await offline.keyboard.press('q')
      await offline.keyboard.press('e')
      await offline.keyboard.press('f')
      await offline.waitForTimeout(500)
    }
    await offline.keyboard.up('z')
    await offline.waitForSelector('button.choice')
    assert.match(await offline.innerText('#panel'), /로컬 생성/)
    await shot(offline, 'localChoice' + i)
    await offline.click('[data-act=choose-A]')
  }
  await offline.keyboard.press('j')
  await shot(offline, 'album')
  await offline.click('[data-act=bond-0]')
  assert.ok(await offline.evaluate(() => JSON.parse(localStorage.getItem('astel-v1')).profile.pet))
  await offline.waitForTimeout(1600)
  await shot(offline, 'pet')
  await offline.close()
  console.log('Standalone · offline play, local choices, album and pet passed')
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.close()
  if (errors.length) console.error(errors)
}
