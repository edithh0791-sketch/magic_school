import { elements, locations, seeded, missions } from './events.js'
export const art = {}
const requested=new Map()
function loadSheet(key){
  if(!requested.has(key)){
    const img=new Image()
    img.src=globalThis.astelArt?.[key]||'art/'+key+'.webp'
    requested.set(key,img.decode().then(()=>{art[key]=img}).catch(err=>{requested.delete(key);throw err}))
  }
  return requested.get(key)
}
export const preloadSky=()=>Promise.all(['railcast','guardians1','guardians2',...Array.from({length:5},(_,i)=>'pages'+(9+i))].map(loadSheet))
export const preloadOcean=()=>Promise.all(['seabed','tide1','tide2','tide-city','tide-floor','tide-garden'].map(loadSheet))
export async function preload(onProgress = () => {}) {
  const sheets = [
      'loft0','loft1','loft2','decor1','decor2','kitchen',
      'riders','mounts','asterra','tide-actors','couriers',
      'classphoto','rivals','noa-awake','isol-awake','theo-awake',
      'noa','isol','theo','knives','bard','cannon',
      'biome','landmarks','folk','wild','wild2','props','places','trees','terrain','boss','sena','ranger','sena-awake',
      'lumi',
      'kael',
      'lumi-awake',
      'kael-awake',
      'campus',
      'campus-sprites',
      'blade',
      'beasts',
      'items',
      'spells',
      ...locations.map((l) => l.art),
    ]
  let done=0
  await Promise.all(sheets.map(async key=>{
    await loadSheet(key)
    onProgress(++done,sheets.length)
  }))
}
export const PI = Math.PI,
  TAU = PI * 2
export function oval(c, x, y, rx, ry, fill, stroke, w = 1) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke()
  }
}
export function star(c, x, y, r, fill, n = 4, rot = 0, ratio = 0.33) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = (i * PI) / n - PI / 2 + rot,
      d = i % 2 ? r * ratio : r
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  c.closePath()
  c.fillStyle = fill
  c.fill()
}
export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function seal(c, x, y, r, t, color, crest = '72727272') {
  c.save()
  c.translate(x, y)
  c.rotate(t)
  c.lineWidth = r * 0.018
  c.strokeStyle = color
  for (const f of [1, 0.92, 0.63])
    oval(c, 0, 0, r * f, r * f, null, color, r * (f === 0.92 ? 0.028 : 0.013))
  c.beginPath()
  for (let i = 0; i < 32; i++) {
    let d = r * (0.2 + Number(crest[i % 8]) * 0.077)
    c.lineTo(Math.sin((i * PI) / 16) * d, Math.cos((i * PI) / 16) * d)
  }
  c.closePath()
  c.stroke()
  for (let i = 0; i < 16; i++) {
    c.rotate(PI / 8)
    star(c, 0, -r * 0.95, i % 4 === 0 ? r * 0.16 : r * 0.05, color)
  }
  c.restore()
}
export function item(c, i, x, y, s) {
  c.drawImage(art.items, (i % 3) * 256, Math.floor(i / 3) * 256, 256, 256, x - s / 2, y - s / 2, s, s)
}
const cache = new WeakMap()
// Build the generated spirit from a constrained drawing vocabulary, never model-provided code.
export function familiar(ev) {
  if (cache.has(ev)) return cache.get(ev)
  const img = document.createElement('canvas')
  img.width = img.height = 480
  const c = img.getContext('2d')
  c.scale(2, 2)
  c.translate(120, 125)
  const { mask, crown, crest } = ev
  const [, light, dark] = elements[ev.element],
    ink = '#27183f',
    gold = '#ffe278'
  function path(d, fill, w = 3, stroke = ink) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (w) {
      c.strokeStyle = stroke
      c.lineWidth = w
      c.stroke(p)
    }
  }
  function gem(x, y, s) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    path('M0 -15 L10 0 L0 15 -10 0Z', gold, 2)
    path('M0 -11 L7 0 L0 11 -7 0Z', dark, 0)
    path('M0 -11 L0 4 -7 0Z', light, 0)
    star(c, -2, -4, 4, '#fff')
    c.restore()
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  let g = c.createRadialGradient(-18, -25, 5, 5, 8, 82)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.24, light)
  g.addColorStop(0.76, dark)
  g.addColorStop(1, '#33215b')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (mask === 'moth' || mask === 'owl') {
      path('M27 15 Q54 -45 108 -54 Q118 -8 88 11 Q112 28 91 58 Q54 61 27 15Z', g, 4)
      path('M48 10 Q64 -22 101 -44 Q78 -6 48 10 M50 17 Q81 14 89 45 Q70 30 50 17', gold, 0)
      gem(89, -16, 0.75)
    } else {
      path('M20 36 Q74 57 83 -10 Q119 53 65 68 Q51 72 21 60Z', g, 4)
      path('M83 -10 Q105 26 90 45 L84 29 L78 38 L73 21 Q81 13 83 -10Z', '#fff4d6', 2)
    }
    if (crown === 'antlers')
      path('M19 -47 Q52 -70 39 -105 L54 -89 66 -98 59 -78 74 -78 40 -46Z', gold, 3)
    path('M11 51 Q16 81 47 72 Q63 62 43 45Z', dark)
    c.restore()
  }
  oval(c, 0, 34, 46, 38, g, ink, 4)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (mask === 'fox' || mask === 'cat') {
      c.rotate(mask === 'fox' ? 0.17 : 0)
      path('M15 -44 Q36 -83 54 -85 Q77 -48 55 -4Z', g, 4)
      path('M26 -40 Q42 -67 51 -70 L55 -38 46 -42 44 -31Z', '#fff1d4', 2)
    } else path('M20 -43 Q50 -41 70 -63 Q70 -26 44 -23Z', light)
    path('M34 16 Q75 13 59 41 Q49 50 28 38Z', light)
    c.restore()
  }
  path('M-58 -5 Q-60 -55 0 -57 Q60 -55 58 -5 L66 6 55 8 Q52 38 0 37 Q-52 38 -55 8 L-66 6Z', g, 4)
  path('M-51 2 Q-45 -23 0 -4 Q45 -23 51 2 Q44 31 0 30 Q-44 31 -51 2Z', '#fff8ea', 0)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (mask === 'owl') oval(c, 24, 1, 21, 22, null, gold, 3)
    oval(c, 24, 1, 11, 15, ink)
    oval(c, 24, 6, 7, 8, dark)
    oval(c, 21, -4, 4, 5, 'white')
    oval(c, 27, 7, 2, 2, 'white')
    oval(c, 40, 12, 7, 3, '#ffa2a6')
    if (mask !== 'owl') path('M12 -10 Q30 -13 39 -21', null, 5)
    c.restore()
  }
  if (mask === 'owl') gem(0, 10, 0.48)
  else path('M-8 13 Q-4 18 0 12 Q4 18 8 13', null, 2.5)
  path('M-38 30 Q0 46 38 30 L28 47 0 58 -28 47Z', gold, 3)
  gem(0, 50, 1.15)
  if (crown === 'halo') {
    oval(c, 0, -76, 41, 10, null, ink, 9)
    oval(c, 0, -76, 41, 10, null, gold, 6)
  } else if (crown === 'crescent') {
    path('M8 -94 A24 24 0 1 0 24 -66 Q-10 -63 8 -94Z', gold, 3)
  } else if (crown === 'crystal') {
    gem(-17, -63, 0.9)
    gem(17, -63, 0.9)
    gem(0, -75, 1.5)
  }
  seal(c, 0, -30, 18, 0, '#fff7cc', crest)
  star(c, 0, -30, 11, gold)
  cache.set(ev, img)
  return img
}

export function scene(canvas, stage, ev, student) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const [, light, dark] = elements[ev.element]
  const rnd = seeded(Number(ev.crest))
  c.drawImage(art[locations[stage].art], 0, 0, w, h)
  c.fillStyle = '#0a102c70'
  c.fillRect(0, 0, w, h)
  glow(c, w * 0.63, h * 0.5, h * 1.2, dark)
  c.save()
  c.shadowBlur = 9
  c.shadowColor = light
  seal(c, w * 0.62, h * 0.51, h * 0.56, 0.25, light, ev.crest)
  c.restore()
  for (let i = 0; i < 66; i++) star(c, w * rnd(), h * rnd(), rnd() * 10 + 1, i % 3 ? light : '#fff7cf')
  c.save()
  c.translate(w * 0.405, h * 0.47)
  c.shadowColor = light
  c.shadowBlur = 24
  seal(c, 0, 0, h * 0.19, -0.1, '#ffedaf', ev.crest)
  glow(c, 0, 0, h * 0.21, '#fff3c2')
  c.rotate(-0.19)
  item(c, missions[ev.mission].icon, 0, 0, h * 0.25)
  c.restore()
  c.drawImage(familiar(ev), w * 0.62 - h * 0.53, h * -0.02, h * 1.06, h * 1.06)
  c.drawImage(
    [art.lumi,art.kael,art.sena,art.noa,art.isol,art.theo][student],
    ...[[783,618,378,633],[728,620,439,633],[795,630,333,617],[732,590,443,616],[800,619,289,623],[671,628,481,616]][student],
    w * 0.14,
    h * 0.23,
    h * 0.6,
    h
  )
}
