import { craft } from './campus.js'
import { Battle, loadProfile, spells, xpGoal, clamp } from './game.js'
import { locations } from './events.js'
import { scene, preload, familiar } from './art.js'
import { Renderer } from './render.js'
import { Director } from './director.js'
import { Sound } from './sound.js'
import { panelHTML, titles } from './panels.js'

const $ = (id) => document.getElementById(id)
const setText = (el, text) => {
  if (el.textContent !== String(text)) el.textContent = text
}
let data = {}
try {
  data = JSON.parse(localStorage.getItem('astel-v1')) || {}
} catch {}
const profile = loadProfile(data.profile)
const prefs = {
  sound: true,
  music: true,
  ai: true,
  shake: !matchMedia('(prefers-reduced-motion:reduce)').matches,
  ...data.prefs,
}
if (globalThis.astelArt) prefs.ai = false
const sound = new Sound(prefs)
const director = new Director(() => {
  if (director.entry && b.state === 'battle') {
    const f = $('forecast')
    const preview = f.querySelector('canvas').getContext('2d')
    preview.clearRect(0, 0, 180, 180)
    preview.drawImage(familiar(director.entry.event), 0, 0, 180, 180)
    setText(f.querySelector('strong'), director.entry.event.monster)
    f.hidden = false
    forecastTime = 5
    message(director.entry.event.title + ' · 다음 사건 도착!')
    sound.play('click')
  }
  if (modal === 'choice') open('choice')
  if (modal === 'log' || modal === 'settings') open(modal)
})
const b = new Battle(profile, onBattle)
let modal = '',
  nextStage = 0,
  logs = [],
  cursor = null,
  mouseFire = false,
  hotFire = false,
  stick = null
let inputStick = { x: 0, y: 0 }
const keys = new Set()
const world = $('world'),
  r = new Renderer(world)
let ready = false,
  bannerTime = 0,
  forecastTime = 0
function save() {
  try {
    localStorage.setItem('astel-v1', JSON.stringify({ profile, prefs }))
  } catch {
    message('저장 공간을 사용할 수 없어요.')
  }
}
function message(s) {
  logs.push(s)
  $('messages').replaceChildren(
    ...logs.slice(-2).map((m) => {
      const p = document.createElement('p')
      p.textContent = m
      return p
    })
  )
}
function banner(s, duration = 1.45) {
  $('banner').hidden = false
  $('banner').textContent = s
  bannerTime = duration
}
function prepare() {
  if (b.wave < 3 && !director.ctx) director.prepare(b.context(), prefs.ai)
}
function onBattle(type, info) {
  sound.play(type, info)
  switch (type) {
    case 'campusMenu':
      open(info)
      break
    case 'gather':
      sound.play('kill')
      message(info + ' 채집 완료!')
      banner(info + ' +1')
      break
    case 'save':
      save()
      break
    case 'level':
      message('레벨 업! ' + b.student.name + ' · Lv. ' + profile.level)
      banner('✦　LEVEL UP　·　Lv. ' + profile.level + '　✦')
      break
    case 'kill':
      message(info.name + ' 처치　+' + info.gold + ' 골드' + (info.gems ? '　+1 결정' : ''))
      if (b.wave === 1) prepare()
      break
    case 'memory':
      message(info + ' 기록 완료 · 일지에서 동행 가능')
      break
    case 'mission':
      banner('✦　' + info + ' 성공!')
      message(info + ' 성공 · +35 골드　+1 결정')
      sound.play('level')
      prepare()
      break
    case 'pickup':
      sound.play('kill')
      break
    case 'rage':
      banner(info + '의 마력이 폭주해요!')
      break
    case 'hint':
      banner(info, 1)
      break
    case 'wave':
      director.reset()
      message(b.event.title + ' · ' + b.event.monster + ' 등장!')
      message(
        profile.album.length
          ? '일지에서 만났던 마물과 동행할 수 있어요.'
          : '이동하거나 공격하면 다음 전투가 시작돼요.'
      )
      break
    case 'cast':
      if (info === 4) banner('✦　' + b.student.skills[4].name + '　✦')
      break
    case 'clear':
      prepare()
      banner('WAVE ' + b.wave + '　클리어!', 1.1)
      break
    case 'choice':
    case 'won':
    case 'lost':
      if (type !== 'choice') director.reset()
      open(type)
      break
  }
}
function start(i) {
  director.reset()
  b.start(i)
  began = 0
  logs = []
  bannerTime = 0
  $('banner').hidden = true
  message(locations[i].story)
  message('이동하거나 공격하면 실습이 시작돼요.')
}
function enterCampus() {
  director.reset()
  b.campus()
  logs = []
  $('banner').hidden = true
  message('아스텔 마법학교에 오신 걸 환영해요!')
  message('선생님이나 재료를 눌러 다가가세요.')
  close()
}
function visit(kind) {
  if (kind === 'school' && b.state !== 'campus') {
    if (b.state === 'ready' && b.wave === 1) enterCampus()
    else open('leave')
  } else open(kind)
}
$('interact').onclick = () => b.interact()
const bar = $('hotbar')
const slots = spells.map((s, i) => {
  const el = document.createElement('button')
  el.className = 'slot'
  el.setAttribute('aria-label', s.name + ' ' + s.key)
  el.innerHTML =
    (i < 6 ? `<i class="spell-image s${i}"></i>` : '<i class="item i2"></i><small></small>') +
    '<em></em><strong></strong><kbd>' +
    s.key +
    '</kbd>'
  el.onpointerenter = () => {
    const s = b.student.skills[i]
    const tip = $('tooltip'),
      box = el.getBoundingClientRect()
    tip.innerHTML = `<b>${s.name}</b><small>${s.mp ? '마나 ' + s.mp + ' · ' : ''}${s.cd}초</small>${s.desc}`
    tip.style.left = box.left + box.width / 2 + 'px'
    tip.style.top = box.top - 15 + 'px'
    tip.hidden = false
  }
  el.onpointerleave = () => ($('tooltip').hidden = true)
  el.onpointerdown = (e) => {
    if (modal || e.button !== 0) return
    el.setPointerCapture(e.pointerId)
    if (!i) hotFire = true
    b.cast(i, input())
  }
  el.onlostpointercapture = () => {
    if (!i) hotFire = false
  }
  el.onclick = (e) => {
    if (!e.detail && !modal) b.cast(i, input())
  }
  bar.append(el)
  return {
    el,
    shade: el.querySelector('em'),
    extra: el.querySelector('strong'),
    qty: el.querySelector('small'),
  }
})
const hp = $('hp'),
  mp = $('mp'),
  xp = $('xp'),
  goal = $('goal'),
  combo = $('combo')
function hud() {
  const h = b.hero,
    spells = b.student.skills,
    campus = b.state === 'campus'
  $('game').classList.toggle('wolf', !!profile.student)
  $('game').classList.toggle('awakened', h.awake > 0)
  if (bar.dataset.student !== String(profile.student)) {
    bar.dataset.student = profile.student
    setText(document.querySelector('.who strong'), b.student.name)
    setText(document.querySelector('.who span'), b.student.job)
    slots.forEach(({ el }, i) => el.setAttribute('aria-label', spells[i].name + ' ' + spells[i].key))
  }
  bar.hidden = campus
  $('campusbar').hidden = !campus
  document.querySelector('.wave').hidden = campus
  $('controls').classList.toggle('campus', campus)
  if (campus) {
    $('interact').disabled = !b.near
    setText($('interact'), b.near?.material ? '채집 [E]' : '대화 [E]')
  }
  setText(hp, Math.ceil(h.hp) + ' / ' + b.hpMax)
  setText(mp, Math.ceil(h.mp) + ' / ' + b.mpMax)
  hp.parentElement.firstElementChild.style.width = (h.hp / b.hpMax) * 100 + '%'
  mp.parentElement.firstElementChild.style.width = (h.mp / b.mpMax) * 100 + '%'
  setText($('level'), 'Lv. ' + profile.level)
  setText($('place'), campus ? '교내 광장' : locations[b.stage].name)
  setText($('wave'), b.wave)
  setText($('questTitle'), campus ? '교내 채집' : locations[b.stage].quest)
  const m = b.mission
  $('mission').hidden = !m
  if (m)
    setText(
      $('mission'),
      m.done
        ? '✦ ' + m.name + ' 완료'
        : '✦ ' +
            { tome: '책 근처에 머물기', coin: '연타', shards: '결정 모으기' }[m.kind] +
            '　' +
            Math.floor(m.progress) +
            ' / ' +
            m.goal +
            (m.kind === 'tome' ? '초' : '')
    )
  const count = b.total - b.enemies.length
  if (campus) {
    goal.dataset.key = 'campus'
    setText(goal, '재료 모으기　' + (6 - b.points.length) + ' / 3')
  } else if (goal.dataset.key !== b.wave + '-' + count) {
    goal.dataset.key = b.wave + '-' + count
    goal.innerHTML =
      (b.wave === 3 ? '수호자 무리 처치' : '마물 처치') + '<b>' + count + ' / ' + b.total + '</b>'
  }
  const exp = profile.level === 99 ? 100 : (profile.xp / xpGoal(profile.level)) * 100
  xp.firstElementChild.style.width = exp + '%'
  setText(xp.lastElementChild, 'EXP　' + exp.toFixed(1) + '%')
  if (combo.dataset.key !== String(b.combo)) {
    combo.dataset.key = b.combo
    combo.hidden = b.combo < 3
    combo.innerHTML = '<b>' + b.combo + '</b>COMBO'
  }
  const codex = $('codex'),
    last = director.entry || b.records.at(-1)
  const status = !prefs.ai
    ? '로컬'
    : director.waiting
      ? '생성 중…'
      : last?.source === 'codex'
        ? '연결됨'
        : last
          ? '로컬'
          : '대기'
  setText(codex, 'Codex · ' + status)
  codex.classList.toggle('live', status === '연결됨')
  for (const [i, o] of slots.entries()) {
    const delay = h.cd[i]
    o.el.classList.toggle('charged', i === 4 && h.energy >= 100)
    o.el.classList.toggle('lacking', h.mp < spells[i].mp)
    const charging = i === 4 && !delay
    const percent = delay ? Math.min(1, delay / spells[i].cd) * 100 : charging ? 100 - h.energy : 0
    o.shade.style.setProperty('--cool', percent + '%')
    setText(o.shade, delay && i ? (delay < 1 ? delay.toFixed(1) : Math.ceil(delay)) : '')
    setText(o.extra, charging ? h.energy + '%' : '')
    if (i === 6) setText(o.qty, profile.potions)
  }
}
function stopInputs() {
  keys.clear()
  hotFire = mouseFire = false
  resetStick()
  cursor = null
  $('tooltip').hidden = true
}
function open(kind) {
  stopInputs()
  modal = kind
  $('veil').hidden = false
  $('hud').inert = true
  $('banner').hidden = true
  const locked = ['choice', 'won', 'lost'].includes(kind)
  const panel = $('panel')
  panel.innerHTML = `<header><h2 id="heading">${titles[kind]}</h2>${locked ? '' : '<button class="close" data-act="close" aria-label="닫기">×</button>'}</header><div class="content">${panelHTML(kind, b, prefs, director, logs, nextStage)}</div>`
  if (kind === 'log' && director.entry)
    scene(panel.querySelector('[data-preview]'), b.stage, director.entry.event, profile.student)
  if (kind === 'log')
    for (const canvas of panel.querySelectorAll('[data-memory]')) {
      const m = profile.album[Number(canvas.dataset.memory)]
      scene(canvas, m.stage, m.event, m.student)
    }
  if (kind === 'choice' && director.entry)
    scene(panel.querySelector('canvas'), b.stage, director.entry.event, profile.student)
  panel.focus({ preventScroll: true })
}
function close() {
  modal = ''
  $('hud').inert = false
  $('veil').hidden = true
  stopInputs()
}
function dismiss() {
  if (!['choice', 'lost', 'won'].includes(modal)) close()
}
$('hud').addEventListener('click', (e) => {
  const kind = e.target.closest('[data-open]')?.dataset.open
  if (kind && !modal) {
    sound.play('click')
    visit(kind)
  }
})
$('veil').onclick = (e) => {
  if (e.target === $('veil')) return dismiss()
  const act = e.target.closest('[data-act]')?.dataset.act
  if (!act) return
  sound.play('click')
  const [verb, key] = act.split('-')
  switch (verb) {
    case 'toggle':
      prefs[key] = !prefs[key]
      if (key === 'ai' && director.ctx) director.prepare(director.ctx, prefs.ai)
      save()
      open(modal)
      break
    case 'choose':
      b.choose(director.entry, key)
      close()
      break
    case 'bond': {
      const { event: ev, id } = profile.album[Number(key)]
      b.companion(profile.pet === id ? null : id)
      message(b.pet ? ev.monster + ' 동행 시작!' : '마물을 일지로 돌려보냈어요.')
      save()
      close()
      banner(b.pet ? ev.monster + ' 동행 시작!' : '동행 해제')
      break
    }
    case 'campus':
      enterCampus()
      break
    case 'swap':
      profile.student = Number(key)
      save()
      enterCampus()
      banner(b.student.name + ' · ' + b.student.job)
      break
    case 'craft':
      if (craft(profile, key)) {
        sound.play('level')
        save()
        open('alchemy')
      }
      break
    case 'stage':
      nextStage = Number(key)
      if (b.state === 'campus') {
        start(nextStage)
        close()
      } else open('confirm')
      break
    case 'new':
      start(Number(key))
      close()
      break
    case 'restart':
      start(nextStage)
      close()
      break
    case 'retry':
      director.prepare(b.context(), true)
      break
    case 'local':
      director.useLocal()
      break
    case 'potion':
    case 'wand':
      if (b.buy(act)) open('bag')
      break
    case 'close':
      dismiss()
      break
    default:
      if (titles[verb]) open(verb)
  }
}
function input() {
  const held = (...codes) => Number(codes.some((code) => keys.has(code)))
  return {
    x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + inputStick.x,
    y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + inputStick.y,
    fire: mouseFire || hotFire || keys.has('KeyZ'),
  }
}
const shortcuts = {
  Escape: 'settings',
  KeyI: 'bag',
  KeyK: 'book',
  KeyJ: 'log',
  KeyH: 'help',
  KeyM: 'school',
}
const casts = ['KeyZ', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'Space', 'Digit1']
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || !ready) return
  if (!e.repeat) sound.unlock()
  const menu = shortcuts[e.code]
  if (menu && !e.repeat) {
    if (modal) {
      if (menu === modal || e.code === 'Escape') dismiss()
    } else visit(menu)
    return
  }
  if (modal) return
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  keys.add(e.code)
  const i = casts.indexOf(e.code)
  if (b.state === 'campus' && i === 2 && !e.repeat) b.interact()
  else if (i >= 0 && !e.repeat) b.cast(i, input())
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  stopInputs()
  if (!modal && b.state === 'battle') open('settings')
})
window.addEventListener('resize', () => r.resize())
window.addEventListener('pointerdown', () => sound.unlock())
world.oncontextmenu = (e) => e.preventDefault()
world.onpointermove = (e) => {
  cursor = r.world(e.clientX, e.clientY)
}
world.onpointerleave = () => {
  cursor = null
}
world.onpointerdown = (e) => {
  if (modal || !ready) return
  const point = r.world(e.clientX, e.clientY),
    enemy = r.enemyAt(b, point)
  if (b.state === 'campus') {
    const p = b.points.find(
      (o) => Math.abs(point.x - o.x) < o.size * 0.6 && point.y >= o.y - o.size - 40 && point.y < o.y + 32
    )
    if (p) b.interact(p)
    else b.moveTo(point)
    return
  }
  if (e.button === 2 || (!enemy && e.pointerType === 'touch')) {
    b.moveTo(point)
  } else if (e.button === 0) {
    b.target = enemy || null
    mouseFire = true
    world.setPointerCapture(e.pointerId)
    b.cast(0, input())
  }
}
world.onlostpointercapture = () => {
  mouseFire = false
}
const joy = $('joystick')
function resetStick() {
  stick = null
  inputStick = { x: 0, y: 0 }
  joy.firstElementChild.style.transform = ''
}
function moveStick(e) {
  if (stick !== e.pointerId) return
  const box = joy.getBoundingClientRect()
  const x = e.clientX - box.left - box.width / 2,
    y = e.clientY - box.top - box.height / 2
  const len = Math.hypot(x, y),
    d = Math.min(len, box.width * 0.35)
  if (len < 4) {
    inputStick = { x: 0, y: 0 }
    joy.firstElementChild.style.transform = ''
    return
  }
  inputStick = { x: x / len, y: y / len }
  joy.firstElementChild.style.transform =
    'translate(' + inputStick.x * d + 'px,' + inputStick.y * d + 'px)'
}
joy.onpointerdown = (e) => {
  stick = e.pointerId
  joy.setPointerCapture(stick)
  moveStick(e)
}
joy.onpointermove = moveStick
joy.onlostpointercapture = resetStick

let last = performance.now(),
  lastHUD = 0
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.08)
  last = now
  if (!modal) {
    let remaining = dt
    const current = input()
    while (remaining > 0 && !modal) {
      const step = Math.min(remaining, 1 / 60)
      b.update(step, current)
      remaining -= step
    }
    forecastTime -= dt
    if (forecastTime <= 0 || b.state !== 'battle' || !director.entry) $('forecast').hidden = true
    bannerTime -= dt
    if (bannerTime <= 0) $('banner').hidden = true
    if (b.state === 'battle' && b.time - began >= (b.wave === 1 ? 2 : 6)) prepare()
    if (b.state === 'ready') began = b.time
    sound.music(b.stage)
    r.draw(b, cursor, !prefs.shake)
    if (now - lastHUD > 40) {
      hud()
      lastHUD = now
    }
  }
  requestAnimationFrame(frame)
}
let began = 0
try {
  await preload()
  start(0)
  hud()
  $('loading').hidden = true
  $('hud').hidden = false
  ready = true
  requestAnimationFrame(frame)
} catch (e) {
  $('loading').textContent = '그림을 불러오지 못했어요. 새로고침해 주세요.'
  console.error(e)
}
