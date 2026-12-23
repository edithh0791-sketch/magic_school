import {soulColors} from './techniques.js'
import {drawRider} from './mount-art.js'
import {riding} from './mounts.js'
import {drawSpell,specialMissile,deviceBody} from './spell-art.js'
import {classroom,lessonCircles} from './sky-art.js'
import {bossSprite} from './skyways.js'
import {badges} from './equipment.js'
import { art, oval, star, glow, seal, item, familiar, PI, TAU } from './art.js'
import { elements, locations, seeded } from './events.js'
import { clamp,students } from './game.js'
import { seaSprite,sprite,frames,beastAtlas,beastRect,label,shadow } from './sprites.js'
import { Landscape } from './landscape.js'

const rects = [
  [62, 83, 407, 378],
  [530, 55, 425, 426],
  [974, 76, 547, 355],
  [36, 509, 435, 478],
  [484, 521, 437, 450],
  [940, 498, 580, 492],
]
const heroFrames = [
  [56, 1, 490, 619],
  [642, 22, 567, 576],
  [3, 652, 630, 589],
  [783, 618, 378, 633],
]
const awakeFrames = [
  [
    [0, 0, 587, 622],
    [588, 0, 654, 610],
    [0, 625, 703, 622],
    [736, 620, 477, 634],
  ],
  [
    [22, 0, 556, 615],
    [646, 15, 554, 580],
    [0, 647, 700, 596],
    [714, 616, 490, 637],
  ],
]
const wolfFrames = [
  [55, 0, 477, 611],
  [670, 20, 525, 576],
  [0, 663, 668, 580],
  [728, 620, 439, 633],
]
const campusRects=frames['campus-sprites']
const alternateAwake=[
  [[85,0,480,584],[630,17,619,540],[9,700,695,518],[673,585,514,630]],
  [[146,2,334,603],[678,12,518,553],[65,620,477,634],[765,609,348,645]],
  [[34,0,551,618],[620,5,624,571],[20,637,594,615],[630,625,585,625]]
]
const alternateFrames=[
  [[96,0,404,583],[650,16,566,539],[47,718,633,495],[732,591,443,616]],
  [[153,6,310,594],[703,24,473,539],[94,626,437,619],[801,619,287,623]],
  [[77,2,440,617],[633,29,571,541],[30,671,567,571],[671,628,481,616]]
]
const moonFrames=[[52,0,480,625],[620,0,582,615],[0,631,611,623],[781,625,362,629]]
const bowFrames=[[65,1,457,625],[656,1,541,618],[18,635,575,611],[793,628,335,619]]
const standing=[heroFrames,wolfFrames,bowFrames,...alternateFrames]
const awakened=[...awakeFrames,moonFrames,...alternateAwake]
function drawPoint(c, p, t, active) {
  const rect = campusRects[p.id],
    height = p.size * (1 + (p.material ? 0 : Math.sin(t * 3 + p.x) * 0.018)),
    w = (height * rect[2]) / rect[3]
  shadow(c, p.x, p.y, p.size * 0.48)
  if (active) oval(c, p.x, p.y, 59, 17, '#fff99960', '#fff4b0', 3)
  c.drawImage(art['campus-sprites'], ...rect, p.x - w / 2, p.y - height, w, height)
  const y = p.y - height - 21 + Math.sin(t * 3 + p.id) * 3
  if (!p.material || active) label(c, p.name, p.x, y, 19, active ? '#9affe5' : '#fff6ce')
  star(c, p.x, !p.material || active ? y - 25 : y + 20, 14, '#ffa41f')
  star(c, p.x, !p.material || active ? y - 25 : y + 20, 10, '#fff7bd')
}
const rand = seeded(3334)
const dust = Array.from({ length: 90 }, () => [rand() * 1440, rand() * 820, rand(), rand() * 6])
export function heroSprite(c, h, t) {
  const frame = h.attack ? 2 : h.move ? (h.back && !h.dash ? 3 : 1) : 0
  const jump = h.move ? Math.abs(Math.sin(h.walk)) * 9 : Math.sin(t * 3) * 1.8
  const height = (frame === 1 ? 125 : 139) + jump * 0.24 + (h.awake ? 14 : 0)
  const r = (h.awake?awakened:standing)[h.student][frame],
    w = (r[2] / r[3]) * height
  c.save()
  c.translate(h.x, h.y - jump + 3)
  c.scale(h.face, 1)
  if (h.flash > 0) c.filter = 'brightness(1.8) saturate(0.3)'
  if (h.move && !h.attack) c.rotate(0.04 * Math.sin(h.walk * 2))
  // The two blades on the lower row of the cat sheet share a small strip of x coordinates.
  if(h.awake&&h.student===3&&frame>=2){
    const y=-height+height*(1000-r[1])/r[3], x=-w*.51
    c.beginPath()
    c.rect(x+(frame===3?w*.07:0),-height,frame===3?w*.93:w,y+height)
    c.rect(x,y,frame===2?w*.94:w,-y)
    c.clip()
  }
  const sheet = students[h.student].art + (h.awake ? '-awake' : '')
  c.drawImage(art[sheet], ...r, -w * (frame === 0 ? 0.56 : 0.51), -height, w, height)
  c.restore()
}
function drawFriend(c,a,t){
  c.save()
  c.globalAlpha=Math.min(.94,a.life*2,(6-a.life)*5)
  const color=soulColors[a.student]
  shadow(c,a.x,a.y,55)
  glow(c,a.x,a.y-46,109,color+'a0')
  c.save()
  c.translate(a.x,a.y)
  c.scale(1,.37)
  seal(c,0,0,55,t,color)
  c.restore()
  heroSprite(c,a,t+.29)
  star(c,a.x,a.y-155+Math.sin(t*6)*3,14,'#fffbc0')
  c.restore()
}
function drawHero(c, h, t, badge) {
  shadow(c, h.x, h.y, 64)
  c.save()
  c.translate(h.x, h.y)
  c.scale(1, 0.435)
  const color = h.awake ? '#ffbd28' : badges[badge]?.[2]||'#28eaff'
  c.shadowColor = color
  c.shadowBlur = 8
  oval(c, 0, 0, 59, 59, color + '4d', color, 4)
  oval(c, 0, 0, 51, 51, null, '#fffcdc', 2.5)
  c.rotate(t * 0.83)
  for (let j = 0; j < 4; j++) {
    c.rotate(PI / 2)
    star(c, 0, 57, 10, '#fff')
  }
  c.restore()
  if (h.awake) {
    c.save()
    c.translate(h.x, h.y)
    c.scale(1, 0.46)
    c.beginPath()
    c.arc(0, 0, 68, -PI / 2, (TAU * h.awake) / (h.awakeTotal||8) - PI / 2)
    c.lineWidth = 6
    c.strokeStyle = '#fff5ac'
    c.stroke()
    c.restore()
    glow(c, h.x, h.y - 66, 155, '#fff989')
    for (let i = 0; i < 14; i++)
      star(c, h.x + Math.sin(i * 45 + t) * 65, h.y - ((43 * i + t * 100) % 155), 6, '#fffad9')
  }
  heroSprite(c, h, t)
  if(h.focus>0){
    c.save()
    c.translate(h.x,h.y-57)
    c.rotate(t*2.6)
    for(let i=0;i<3;i++){
      c.rotate(TAU/3)
      star(c,61,0,10,'#86ffde')
      star(c,53,-11,5,'#fff')
    }
    c.restore()
  }
  if(h.song||h.haste){
    for(let i=0;i<4;i++){
      const a=t*3+i*1.57
      label(c,h.song?'♪':'✧',h.x+Math.cos(a)*65,h.y-59+Math.sin(a)*40,23,h.song?'#bafffb':'#faecff','#3e6e89')
    }
  }
  if (h.invincible > 0.55)
    oval(
      c,
      h.x,
      h.y - 66,
      76,
      83,
      h.counter ? '#ffed774d' : '#adfffa33',
      h.counter ? '#ffdf60' : '#d6fffa',
      3
    )
  if (!h.move && !h.attack && !h.dash) {
    const y = h.y - (h.awake ? 176 : 157) + Math.sin(t * 3) * 2
    label(c, students[h.student].name, h.x, y - 14, 18, '#fff9cd')
    c.save()
    c.translate(h.x, y + 2)
    c.beginPath()
    c.moveTo(-7, -4)
    c.lineTo(7, -4)
    c.lineTo(0, 4)
    c.closePath()
    c.strokeStyle = '#875727'
    c.lineWidth = 2
    c.stroke()
    c.fillStyle = '#ffeb80'
    c.fill()
    c.restore()
  }
}
function drawEnemy(c, e, t, event, hover, locked) {
  const { x, y, size, type } = e
  const phase = t * 3.6 + e.offset
  const air = [3,6,8,16,18,21,24].includes(e.wild)||type === 2 || type === 4 || type < 0
  const jump = air ? 17 + 7 * Math.sin(phase * 1.3) : Math.max(0, Math.sin(phase)) * 4
  const bob = e.freeze ? 0 : Math.sin(phase)
  shadow(c, x, y, size * 0.54)
  if(e.lock){
    glow(c,x,y-size*.49,1.1*size,'#9b76ffcc')
    seal(c,x,y-size*.49,size*.76,t*.5,'#ffe5a5')
  }
  if (locked || hover) oval(c, x, y, 49, 17, '#ff552a25', '#ff6238', 3)
  if (type < 0) {
    const color = elements[event.element][1]
    glow(c, x, y - size * 0.65, size * 0.95, color + 'a0')
    seal(c, x, y - size * 0.68, size * 0.6, -t * 0.6, color, event.crest)
  }
  if(e.boss||e.rare){
    glow(c,x,y-size*.48,size*1.03,e.rare?'#ffef669e':'#de66ff77')
    for(let j=0;j<8;j++)star(c,x+Math.sin(t*1.5+j*91)*size*.58,y-size*((t*.64+j*.35)%1),j%2?5:8,'#ffe498')
  }
  const ocean=e.skyBoss!==undefined?bossSprite(e.skyBoss):e.ocean?seaSprite(e.wild):null
  const img = e.courier!==undefined?art.couriers:ocean?art[ocean[0]]:e.rival!==undefined?art.rivals:type>=6?art[beastAtlas(e.wild)]:type < 0 ? familiar(event) : art.beasts
  const r = e.courier!==undefined?frames.couriers[e.courier]:ocean?frames[ocean[0]][ocean[1]]:e.rival!==undefined?frames.rivals[e.rival]:type>=6?beastRect(e.wild):type < 0 ? [0, 0, 480, 480] : rects[type]
  const height = size * (1 + 0.028 * bob) * (e.spell && !air ? 0.91 : 1)
  const w = (height * r[2]) / r[3]
  c.save()
  c.translate(x, y - jump)
  c.scale(-e.face, 1)
  if (e.freeze) c.filter = 'hue-rotate(160deg) saturate(.65) brightness(1.4)'
  if (e.flash) c.filter = 'brightness(2)'
  if (e.charge) c.rotate(-0.21)
  else c.rotate(0.032 * bob)
  c.drawImage(img, ...r, -w / 2, -height, w, height)
  c.restore()
  if (e.freeze) {
    oval(c, x, y - size * 0.43, size * 0.55, size * 0.63, '#77e2ff77', '#abfbff', 2)
    label(c, '빙결', x, y - size * 0.4, 17)
  }
  if(e.ward==='casting'){
    const cy=y-size*.51,rad=size*.68
    glow(c,x,cy,rad,'#a285ff6e')
    seal(c,x,cy,rad,t*.9,'#f2c2ff')
    for(let j=0;j<10;j++){
      const a=j*TAU/10-t*.35
      star(c,x+Math.cos(a)*rad,cy+Math.sin(a)*rad,13,j<e.needed?'#fff7a9':'#7352b2')
    }
    label(c,'결계　'+e.needed,x,cy,25,'#ffefa0','#431f6d')
  }
  if(e.stun>.5)label(c,'✦ ✦ ✦',x,y-size*.76,17,'#ffffad')
  if(type>=6&&!e.alert&&!hover&&!locked&&!e.rare)return
  const bw = e.boss ? 136 : type < 0 ? 92 : 64,
    bh = e.boss ? 10 : 7,
    by = y - size - (air ? 36 : 18)
  c.beginPath()
  c.roundRect(x - bw / 2 - 2, by - 2, bw + 4, bh + 4, 6)
  c.fillStyle = '#38212b'
  c.fill()
  c.strokeStyle = '#fff0be'
  c.lineWidth = 1
  c.stroke()
  const g = c.createLinearGradient(0, by, 0, by + bh)
  g.addColorStop(0, '#ff9981')
  g.addColorStop(0.4, '#ff5451')
  g.addColorStop(1, '#d02236')
  c.fillStyle = g
  c.beginPath()
  c.roundRect(x - bw / 2, by, (bw * e.hp) / e.max, bh, 4)
  c.fill()
  if (hover || type < 0 || locked||e.rare||e.boss) label(c, e.name, x, by - 14, 16, type < 0||e.rare||e.boss ? '#ffefa7' : '#fff')
  if (e.spell) label(c, '!', x + bw * 0.5 + 10, by + 3, 24, '#ffce48', '#97251a', 950)
}
function danger(c, e) {
  const s = e.spell
  if (!s) return
  c.save()
  c.translate(s.x, s.y)
  c.rotate(s.a)
  const p = 1 - s.life / s.max
  c.strokeStyle = '#eb3c24'
  c.lineWidth = 2
  c.fillStyle = '#eb3c243c'
  if (s.action === 'charge') {
    const r = e.boss ? 75 : 49
    c.beginPath()
    c.roundRect(-r, -r, s.range + 2 * r, r * 2, r)
    c.fill()
    c.stroke()
    c.fillStyle = '#eb392862'
    c.fillRect(0, -r, s.range * p, r * 2)
    c.beginPath()
    c.moveTo(s.range - 16, -16)
    c.lineTo(s.range, 0)
    c.lineTo(s.range - 16, 16)
    c.stroke()
  } else if (s.action === 'quake') {
    oval(c, 0, 0, s.r, s.r, '#ec372a33', '#fe4224', 3)
    oval(c, 0, 0, s.r * p, s.r * p, '#eb291c50', '#ffeba8', 2)
  } else {
    const ring = s.action === 'nova'
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, ring ? 149 : 239, ring ? 0 : -0.56, ring ? TAU : 0.56)
    c.closePath()
    c.fill()
    c.stroke()
    glow(c, 0, 0, 68 * p, '#ff5031')
  }
  c.restore()
}
function markedZone(c,z,t){
  const {x,y,r,kind}=z,p=1-z.life/z.max
  c.save()
  c.translate(x,y)
  if(kind==='beam'){
    c.rotate(z.angle)
    c.fillStyle='#f3283d45';c.strokeStyle='#ed2837';c.lineWidth=3
    c.fillRect(-r,-z.width,2*r,z.width*2)
    c.strokeRect(-r,-z.width,2*r,z.width*2)
    c.fillStyle='#ff493c91'
    c.fillRect(-r,-z.width*p,2*r,z.width*2*p)
    c.fillStyle='#ffed8e'
    c.fillRect(-r,-2,2*r,4)
    for(let i=0;i<12;i++)star(c,(i/12-.5)*2*r,0,8,'#fffbdf',4,t)
  }else if(kind==='ring'){
    c.beginPath()
    c.arc(0,0,r,0,TAU)
    c.moveTo(z.inner,0);c.arc(0,0,z.inner,0,TAU,true)
    c.fillStyle='#204aff55';c.fill()
    c.strokeStyle='#90ffff';c.lineWidth=4;c.stroke()
    oval(c,0,0,z.inner+(r-z.inner)*p,z.inner+(r-z.inner)*p,null,'#fff6dd',6)
  }else if(kind==='shelter'){
    oval(c,0,0,r,r,'#ffdb417d','#ffff85',4)
    seal(c,0,0,r,t,'#fff6af')
    label(c,'♪',0,-12,63,'#fff892','#9b5521')
    label(c,'안전 지대',0,39,20,'#fffde5','#6f4411')
    c.beginPath()
    c.arc(0,0,r+10,-PI/2,-PI/2+TAU*p)
    c.lineWidth=8;c.strokeStyle='#f8bd39';c.stroke()
  }
  c.restore()
}
function bullet(c, b, t) {
  c.save()
  c.translate(b.x, b.y - (b.kind === 'enemy' ? 18 : 42))
  c.rotate(b.a)
  const color = b.color||({dagger:'#c871fa',music:'#69ffdd',shot:'#ffb235'})[b.kind]||(b.kind==='arrow'?'#38ff88':b.kind === 'enemy' ? '#ff264b' : b.kind === 'ice' ? '#388bff' : '#00e5ff')
  c.shadowColor = color
  c.shadowBlur = 12
  const g = c.createLinearGradient(-84, 0, 0, 0)
  g.addColorStop(0, color + '00')
  g.addColorStop(1, color)
  c.fillStyle = g
  c.beginPath()
  c.moveTo(-85, 0)
  c.lineTo(1, -11)
  c.lineTo(1, 11)
  c.fill()
  if(b.form&&specialMissile(c,b,t)){c.restore();return}
  if(b.kind==='music'){
    c.rotate(-b.a)
    label(c,'♪',0,0,35,'#fffee4','#0e998a')
  }else if(b.kind==='spark'||b.kind==='shot'){
    oval(c,0,0,15,12,color,'#fff3cb',3)
    star(c,0,0,15,'#fffded',4,t*5)
  }else if(b.kind==='dagger'){
    c.beginPath();c.moveTo(28,0);c.lineTo(-9,-9);c.lineTo(-20,0);c.lineTo(-9,9);c.closePath()
    c.fillStyle='#fff';c.fill();c.strokeStyle='#aa51ed';c.lineWidth=3;c.stroke()
  }else if(b.kind==='arrow'){
    c.beginPath()
    c.moveTo(27,0);c.lineTo(-10,-12);c.lineTo(0,0);c.lineTo(-10,12);c.closePath()
    c.fillStyle='#ebffcc';c.fill()
    c.strokeStyle='#61da48';c.lineWidth=2;c.stroke()
    star(c,-34,0,9,'#aaffa8')
  }else if (b.kind === 'ice') {
    c.beginPath()
    c.moveTo(22, 0)
    c.lineTo(-8, -10)
    c.lineTo(-28, 0)
    c.lineTo(-8, 10)
    c.closePath()
    c.fillStyle = '#cafaff'
    c.fill()
    c.strokeStyle = '#1186dd'
    c.lineWidth = 2
    c.stroke()
  } else if (b.kind === 'star') {
    star(c, 0, 0, 20, '#0475d3', 5, t * 7, 0.55)
    star(c, 0, 0, 16, '#fffbb6', 5, t * 7, 0.5)
  } else {
    oval(c, 0, 0, 13, 13, '#fb365b', '#921045', 2)
    oval(c, 0, 0, 8, 8, '#ffecb9')
  }
  c.restore()
}
function effects(c, f, t) {
  const p = 1 - f.life / f.max,
    { x, y, color, r, kind } = f
  c.save()
  c.globalAlpha = clamp((1 - p) * 2, 0, 1)
  if (kind === 'text') {
    label(c, f.text, x, y - 65 * Math.sqrt(p), f.big ? 35 : 26, color, '#412040', 950)
  } else if (kind === 'ghost') {
    c.globalAlpha = (1 - p) * 0.32
    if(f.mount>=0)drawRider(c,{...f,walk:1},t,f.mount,0,true)
    else heroSprite(c, { ...f, move: true, walk: 1 }, t)
  } else if (kind === 'slash') {
    c.translate(x, y - 48)
    c.scale(f.face, 0.57)
    c.shadowBlur = 18
    c.shadowColor = color
    for (let j = 0; j < (color === '#ff556d' ? 3 : 1); j++) {
      const a = p * 3.5 - 2.8 + j * 0.44
      c.beginPath()
      c.arc(0, 0, r * (0.8 + 0.2 * p), a - 1.55, a + 1.9)
      c.lineWidth = (1 - p) * 24 + 2
      c.strokeStyle = color
      c.stroke()
      c.lineWidth = 5
      c.strokeStyle = '#fff'
      c.stroke()
    }
  } else if (kind === 'loot') {
    glow(c, x, y - 42, 90, '#fff5ba')
    for (let i = 0; i < 4; i++)
      item(c, 3, x + Math.sin(i * 9) * 52 * p, y - Math.sin(p * 2.7) * 70 - i * 7, 25)
  } else {
    if (kind === 'heal' || kind === 'level') {
      glow(c, x, y - 54, r, color + '80')
      c.save()
      c.translate(x, y)
      c.scale(1, 0.42)
      seal(c, 0, 0, r, t, color)
      c.restore()
    } else {
      const squash = kind === 'shock' ? 0.67 : 1
      oval(c, x, y, r * Math.sqrt(p), r * Math.sqrt(p) * squash, color + '40', color, 4 * (1 - p))
      glow(c, x, y, r * 0.76, color + 'cc')
    }
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        d = r * Math.sqrt(p) * (0.62 + i * 0.038)
      star(
        c,
        x + d * Math.cos(a),
        y + d * Math.sin(a) - p * 32,
        i % 3 ? 6 : 12,
        i % 2 ? color : '#fff',
        4,
        t
      )
    }
  }
  c.restore()
}
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas
    this.c = canvas.getContext('2d', { alpha: false })
    this.resize()
  }
  resize() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight,
      d = Math.min(devicePixelRatio, 2)
    this.canvas.width = Math.round(w * d)
    this.canvas.height = Math.round(h * d)
    this.d = d
    this.w = w
    this.h = h
    // On portrait screens the whole fighting area still fits between the HUD and the hotbar.
    const ratio = w / h
    this.sx = w / 1440
    this.sy = ratio < 1.05 ? Math.min((h * 0.73) / 810, w / 720) : h / 810
    this.oy = ratio < 1.05 ? (h - 810 * this.sy) * (ratio < 0.75 ? 0.48 : 0.41) : 0
    this.unit = clamp(Math.sqrt(this.sx * this.sy), this.sx * 0.79, this.sx * 1.32)
  }
  world(x, y) {
    if(this.view)return {x:x/this.view.scale+this.view.left,y:y/this.view.scale+this.view.top}
    return { x: x / this.sx, y: (y - this.oy) / this.sy }
  }
  enemyAt(game, p) {
    return game.enemies.find(
      (e) => Math.abs(e.x - p.x) < e.size * 0.59 && p.y < e.y + 20 && p.y > e.y - e.size - 32
    )
  }
  draw(b, cursor, reduce = false) {
    const { c, w, h, d, unit, sx, sy, oy } = this,
      t = b.time
    const campus = b.state === 'campus',
      bg = campus ? art.campus : art[locations[b.stage].art]
    let actors
    if(b.field){
      if(this.landscape?.ground.world!==b.field.map)this.landscape=new Landscape(b.field)
      actors=this.landscape.begin(this,b.field,cursor,reduce)
      this.view=this.landscape.view
    }else{
    this.view=null
    c.setTransform(d, 0, 0, d, 0, 0)
    if (oy) {
      const gradient = c.createLinearGradient(0, 0, 0, h)
      gradient.addColorStop(0, '#10182d')
      gradient.addColorStop(0.37, '#315082')
      gradient.addColorStop(0.72, '#233963')
      gradient.addColorStop(1, '#10182d')
      c.fillStyle = gradient
      c.fillRect(0, 0, w, h)
      for (const [x, y, s, o] of dust) star(c, (x / 1440) * w, (y / 820) * h, s * 4, '#ffeba87d', 4, o)
      c.fillStyle = '#f7d286'
      c.fillRect(0, oy - 4, w, 4)
      c.fillRect(0, oy + sy * 810, w, 4)
    }
    c.translate(0, oy)
    c.scale(sx, sy)
    if (b.shake && !reduce) c.translate(b.shake * Math.sin(t * 91), b.shake * Math.cos(t * 72))
    if(b.sky)classroom(c,b,reduce?0:t)
    else c.drawImage(bg, -3, -3, 1446, 816)
    const el = b.event?.element
    if (el) c.fillStyle = elements[el][2] + '25'
    if (el) c.fillRect(0, 0, 1440, 810)
    for (const [x, y, s, o] of dust) {
      const a = reduce ? 0 : t
      const xx = (x + a * (8 + s * 13)) % 1440,
        yy = 810 - ((y + a * (s * 18 + 17)) % 810)
      const color = el ? elements[el][1] : '#fff7a8'
      c.globalAlpha = 0.56 + 0.35 * Math.sin(a * 2 + o)
      if (s > 0.75) {
        glow(c, xx, yy, 13, color + 'aa')
        star(c, xx, yy, 5 + s * 2, '#fffed7', 4, o + a)
      } else oval(c, xx, yy, s * 3 + 1, s * 3 + 1, color)
    }
    c.globalAlpha = 1
    if(b.sky)lessonCircles(c,b,reduce?0:t)
    if (b.destination) oval(c, b.destination.x, b.destination.y, 17, 8, null, 'white', 3)
    const m = b.mission
    if (m && !m.done)
      for (const p of m.points) {
        if (m.kind === 'tome') {
          oval(c, p.x, p.y, 128, 128, '#0096ed3d', '#69f0ff', 3)
          seal(c, p.x, p.y, 128, t * 0.32, '#c4ffff', b.event.crest)
          c.beginPath()
          c.arc(p.x, p.y, 123, -PI / 2, (TAU * m.progress) / 4 - PI / 2)
          c.lineWidth = 9
          c.strokeStyle = '#ffe582'
          c.stroke()
        } else oval(c, p.x, p.y, 45, 17, '#02bcef66', '#b8fcff', 2)
        const y = p.y - 32 + Math.sin(t * 3 + p.x) * 6
        glow(c, p.x, y, 56, '#8bfaff')
        item(c, m.icon, p.x, y, 52)
        star(c, p.x + 16, y - 10, 9, '#ffffe0', 4, t)
      }
    actors=[...(campus ? b.points : b.enemies), b.hero].sort((a,b)=>a.y-b.y)
    }
    for (const f of b.fx) {
      if(f.kind==='magic')drawSpell(c,f,reduce)
      if(f.kind==='heal'||f.kind==='level')effects(c,f,t)
    }
    for (const e of b.enemies) danger(c, e)
    for (const z of b.zones) {
      if(z.kind==='skill'){
        if(z.life>.47||z.cut)continue
        oval(c,z.x,z.y,z.r,z.r*.72,z.color+'12',z.color,2)
        c.save();c.translate(z.x,z.y);c.scale(1,.72)
        seal(c,0,0,z.r*.93,-t*.86,z.color+'8e')
        c.restore()
        continue
      }
      if(['beam','ring','shelter'].includes(z.kind)){markedZone(c,z,t);continue}
      const friendly = z.kind === 'meteor',
        color = z.kind==='thorn'?'#ff8ab9':friendly ? '#ffc13b' : '#ff3333'
      oval(c, z.x, z.y, z.r, z.r, color + '3a', color, 3)
      seal(c, z.x, z.y, z.r * (1 - z.life / z.max), t * 3, color)
      if(z.kind==='thorn'){
        for(let i=0;i<8;i++){
          const x=z.x+Math.sin(t+i*.785)*z.r*.8,y=z.y+Math.cos(t+i*.785)*z.r*.8
          star(c,x,y,21,'#ff77bd',5,t,.65)
          star(c,x,y,11,'#fff6a1',5,t,.7)
        }
      }else if (friendly) {
        const m = z.life / z.max
        glow(c, z.x + m * 140, z.y - m * 410, 66, '#ff481b')
        oval(c, z.x + m * 140, z.y - m * 410, 30, 30, '#ffca30', '#fff2a3', 6)
      }
    }
    for (const f of b.flowers) {
      glow(c, f.x, f.y, 62, '#66ff89')
      label(c, '✚', f.x, f.y + Math.sin(t * 3) * 7, 36, '#ebffbb', '#16a855')
    }
    const hover = cursor && this.enemyAt(b, cursor)
    if(b.helper)actors=[...actors,b.helper].sort((a,b)=>a.y-b.y)
    for (const a of actors) {
      if(a===b.helper){
        c.save()
        if(!b.field){
          c.translate(a.x,a.y)
          c.scale(unit/sx,unit/sy)
          c.translate(-a.x,-a.y)
        }
        drawFriend(c,a,reduce?0:t)
        c.restore()
        continue
      }
      if(b.field){
        if(a===b.hero){
          if(riding(b.field))drawRider(c,a,reduce?0:t,b.field.ride,b.field.charge)
          else drawHero(c,a,t,b.badge)
        }
        else if(a.wild!==undefined)drawEnemy(c,a,t,b.event,a===hover,a===b.target)
        else this.landscape.actor(c,b.field,a,reduce?0:t)
        continue
      }
      c.save()
      c.translate(a.x, a.y)
      c.scale(unit / sx, unit / sy)
      c.translate(-a.x, -a.y)
      if (a === b.hero) drawHero(c, a, t, b.badge)
      else if (campus) drawPoint(c, a, t, b.near === a || b.pending === a)
      else drawEnemy(c, a, t, b.event, a === hover, a === b.target)
      c.restore()
    }
    for(const device of b.devices){
      const {x,y,color}=device
      shadow(c,x,y,42)
      c.save()
      c.translate(x,y-34+Math.sin(t*6)*4)
      glow(c,0,0,64,color+'a0')
      if(deviceBody(c,device,reduce?0:t)){c.restore();continue}
      seal(c,0,0,43,t,color)
      oval(c,0,0,28,28,'#152448','#ffce7c',3)
      c.beginPath();c.arc(0,0,26,0,TAU);c.clip()
      if(b.hero.student===5)c.drawImage(art.cannon,263,24,205,184,-31,-29,61,56)
      else c.drawImage(art.noa,158,0,325,287,-29,-22,55,48)
      c.restore()
    }
    if (b.pet) {
      const p = b.pet,
        py = p.y - 52 + Math.sin(t * 4) * 7
      shadow(c, p.x, p.y, 27)
      glow(c, p.x, py, 52, elements[p.event.element][1] + 'aa')
      if(p.courier>=0)sprite(c,'couriers',p.courier,p.x,py+30,68,b.hero.face===1)
      else if(p.wild!==undefined)sprite(c,beastAtlas(p.wild),p.wild%12,p.x,py+30,68,b.hero.face===1)
      else c.drawImage(familiar(p.event), p.x - 40, py - 40, 80, 80)
      star(c, p.x, py - 43, 7, '#ffec8e')
    }
    for (const p of b.projectiles) bullet(c, p, t)
    for (const f of b.fx) if(!['magic','heal','level'].includes(f.kind))effects(c, f, t)
    if(b.field)this.landscape.finish(c,b.field,reduce?0:t)
    else if (b.hero.flash > 0) {
      const g = c.createRadialGradient(720, 405, 180, 720, 405, 780)
      g.addColorStop(0, '#ff000000')
      g.addColorStop(1, '#ff113369')
      c.fillStyle = g
      c.fillRect(0, 0, 1440, 810)
    }
  }
}
