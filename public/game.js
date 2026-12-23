import {harmony,helperStep} from './duets.js'
import {grow,hasMeal} from './household.js'
import {dismount,ridingStep,riding} from './mounts.js'
import {beginSeal,nextSeal} from './sky-seals.js'
import {empower} from './skyways.js'
import {skyStep,skyTransition,lessonComplete} from './sky-battle.js'
import {couriers,bondLevel} from './couriers.js'
import {prepareEnemy,recordWin,barrierHit,challengeStep,wardFactor,perfectDodge} from './combat-rules.js'
import {stars,runeRank} from './constellation.js'
import {attuned,trialAction,trialFactor} from './heirlooms.js'
import {classId,newStudents,skillAt,jobLabel,discipline} from './classes.js'
import {flourish,soulColors,deviceStep,resolvePulse,classAttack,activate} from './techniques.js'
import { pick, validEvent, missions, seeded } from './events.js'

import {villagers} from './residents.js'
import { insideZone } from './patterns.js'
import { travelData, gearValue } from './progress.js'
import { campusPoints } from './campus.js'
export const spells = [
  {
    name: '별빛 탄환',
    key: 'Z',
    cd: 0.34,
    mp: 0,
    desc: '가까운 적에게 별탄을 연사해요. 마우스 왼쪽을 누르면 가리킨 적을 먼저 노려요.',
  },
  {
    name: '얼음 송곳',
    key: 'Q',
    cd: 4,
    mp: 20,
    desc: '얼음 창 5개가 적들을 쫓아가요. 맞은 적은 잠시 얼어붙어요.',
  },
  {
    name: '유성 낙하',
    key: 'E',
    cd: 6,
    mp: 30,
    desc: '목표 주변에 거대한 운석을 떨어뜨려 범위 피해를 입혀요.',
  },
  {
    name: '숲의 축복',
    key: 'R',
    cd: 14,
    mp: 38,
    desc: '최대 체력의 35%를 회복하고 2초간 피해를 막아요.',
  },
  {
    name: '성좌 각성',
    key: 'F',
    cd: 18,
    mp: 0,
    desc: '별빛 100% 필요. 모든 적에게 피해를 주고 8초 동안 공격력과 연사 속도가 증가해요.',
  },
  {
    name: '섬광 회피',
    key: 'Space',
    cd: 2.2,
    mp: 0,
    desc: '이동 방향으로 빠르게 질주해요. 0.5초 동안 무적이에요.',
  },
  { name: '회복 물약', key: '1', cd: 8, mp: 0, desc: '물약 하나를 사용해 최대 체력의 45%를 회복해요.' },
]

export const swordSkills = [
  {
    name: '연속 베기',
    key: 'Z',
    cd: 0.36,
    mp: 0,
    desc: '공격을 누르고 있으면 적에게 접근해 주변을 베어요. 세 번째 타격은 더 넓고 강력해요.',
  },
  {
    name: '붉은 발톱',
    key: 'Q',
    cd: 4,
    mp: 18,
    desc: '목표에게 도약해 세 갈래로 베어 주변 적들을 잠시 기절시켜요.',
  },
  {
    name: '뇌광 검격',
    key: 'E',
    cd: 6,
    mp: 32,
    desc: '검을 바닥에 내리쳐 주변 적에게 번개 피해를 입혀요.',
  },
  {
    name: '황금 반격',
    key: 'R',
    cd: 10,
    mp: 24,
    desc: '2초간 적의 공격을 막아요. 처음 막은 순간 체력을 25% 회복하고 반격해요.',
  },
  {
    name: '은빛 늑대',
    key: 'F',
    cd: 18,
    mp: 0,
    desc: '별빛 100% 필요. 모든 적을 공격하고 8초간 검격과 공격 속도, 공격력이 강화돼요.',
  },
  spells[5],
  spells[6],
]
export const archery = [
  {name:'잎새 화살',key:'Z',cd:.29,mp:0,desc:'바람을 타는 화살을 연사해요. 네 번째 화살은 근처의 다른 적에게 튕겨요.'},
  {name:'오색 깃살',key:'Q',cd:4.8,mp:23,desc:'목표와 주변 마물에게 유도 화살 일곱 발을 흩뿌려요.'},
  {name:'가시 덫',key:'E',cd:6.4,mp:28,desc:'목표의 발밑에 꽃을 피워 범위 피해를 입히고 2초 동안 묶어요.'},
  {name:'산들 회오리',key:'R',cd:11,mp:30,desc:'주변 마물을 밀어내고 4초간 이동 속도가 45% 올라요. 체력도 20% 회복해요.'},
  {name:'만월의 시위',key:'F',cd:18,mp:0,desc:'별빛 100% 필요. 보름달의 기운을 받아 8초간 모든 기본 화살이 튕겨요.'},spells[5],spells[6]
]
export const students = [
  { name: '루미', job: '별빛 마도사', gear: '별의 지팡이', art: 'lumi', skills: spells },
  { name: '카엘', job: '은빛 마검사', gear: '은월검', art: 'kael', skills: swordSkills },
  { name: '세나', job: '바람 궁수', gear: '달빛 활', art: 'sena', skills: archery },
  ...newStudents.map(s=>({...s,skills:[...s.skills,spells[5],spells[6]]})),
]
export const bestiary = [
  ['새싹 슬라임', 100, 64, 23, 85, 'charge'],
  ['꼬마 버섯', 128, 57, 26, 99, 'quake'],
  ['별밤 박쥐', 86, 85, 20, 83, 'volley'],
  ['풀잎 토끼', 116, 115, 24, 102, 'charge'],
  ['불씨 정령', 98, 80, 22, 91, 'nova'],
  ['정원 골렘', 265, 48, 38, 132, 'quake'],
]
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
const advance = (p, a, v) => {
  p.x += Math.cos(a) * v
  p.y += Math.sin(a) * v
}
const timeDown = (t, dt) => Math.max(0, t - dt)
const dec = (o, dt, ...keys) => {
  for (const key of keys) o[key] = timeDown(o[key], dt)
}
function constrain(p) {
  const a = (p.x - 720) / 605,
    b = (p.y - 455) / 225,
    d = Math.hypot(a, b)
  if (d > 1) {
    p.x = 720 + (p.x - 720) / d
    p.y = 455 + (p.y - 455) / d
  }
}
const positions = [
  [387, 372],
  [805, 313],
  [1092, 449],
  [943, 619],
  [460, 600],
]
const spots = {
  ring: [
    [335, 358],
    [540, 296],
    [940, 296],
    [1110, 403],
    [990, 610],
    [460, 605],
  ],
  flanks: [
    [320, 360],
    [308, 480],
    [430, 600],
    [1110, 365],
    [1130, 493],
    [1020, 595],
  ],
  arc: [
    [255, 505],
    [420, 342],
    [660, 290],
    [895, 325],
    [1090, 406],
    [1180, 541],
  ],
}
export const xpGoal = (level) => 80 + level * 20
export function loadProfile(raw = {}) {
  const p = {}
  for (const [key, lo, hi] of [
    ['level', 1, 99],
    ['xp', 0, 2059],
    ['gold', 0, 99999999],
    ['crystals', 0, 99999],
    ['wand', 0, 12],
    ['potions', 0, 99],
    ['unlocked', 0, 2],
    ['student', 0, 5],
    ['flowers', 0, 999],
    ['mushrooms', 0, 999],
    ['amber', 0, 999],
    ['harvest', 0, 7],
    ['wins', 0, 99999],
    ['best', 0, 999],
  ]) {
    p[key] = Number.isInteger(raw?.[key]) ? clamp(raw[key], lo, hi) : key === 'potions' ? 3 : lo
  }
  p.album = Array.isArray(raw?.album)
    ? raw.album
        .filter(
          (m) =>
            validEvent(m?.event) &&
            ['A', 'B'].includes(m.letter) &&
            ['codex', 'local'].includes(m.source) &&
            [0, 1, 2].includes(m.stage) &&
            [0, 1, 2, 3, 4, 5].includes(m.student) &&
            typeof m.success === 'boolean'
        )
        .slice(0, 18)
    : []
  for (const m of p.album) if (typeof m.id !== 'string') m.id = m.event.crest
  p.pet = p.album.some((m) => m.id === raw?.pet) ? raw.pet : null
  p.xp = p.level===99?0:Math.min(p.xp, xpGoal(p.level) - 1)
  p.travel = travelData(raw?.travel,p)
  return p
}
export class Battle {
  constructor(profile, notify = () => {}, random = Math.random) {
    this.profile = profile
    this.notify = notify
    this.rand = random
    this.start(0)
  }
  start(stage) {
    this.sky=null
    this.field = null
    this.pending = null
    this.stage = clamp(stage, 0, this.profile.unlocked)
    this.time = 0
    this.fx = []
    this.combo = this.comboTimer = this.best = this.shake = 0
    this.gold = this.exp = this.kills = this.crystals = 0
    this.buffs = []
    this.records = []
    this.hero = {
      student: this.profile.student,
      haste: 0,
      counter: 0,
      hp: this.hpMax,
      mp: this.mpMax,
      energy: 0,
      harmony:0,
      face: 1,
      walk: 0,
      move: false,
      last: 0,
      invincible: 0,
      flash: 0,
      dash: 0,
      attack: 0,
      awake: 0,
      cd: Array(9).fill(0),
      fury:0,song:0,wardWait:0,medicine:0,tidalHeal:0,
      shot: 0,
    }
    this.pet = null
    this.spawn(1)
  }
  remember() {
    const entry = this.records.at(-1)
    if (!entry) return
    const p = this.profile
    const memory = {
      stage: this.stage,
      student: p.student,
      success: this.mission.done,
      event: entry.event,
      letter: entry.letter,
      source: entry.source,
    }
    // Two generated encounters can have the same drawing data but different stories.
    memory.id = entry.event.crest
    while (p.album.some((m) => m.id === memory.id)) memory.id += '-'
    p.album.unshift(memory)
    if (p.album.length > 18) {
      const i = p.album.at(-1).id === p.pet ? 17 : 18
      p.album.splice(i, 1)
    }
    this.notify('memory', memory.event.monster)
  }
  companion(id) {
    const ev = this.profile.album.find((m) => m.id === id)?.event
    const t=this.profile.travel
    this.profile.pet = ev ? id : null
    if(ev||t.favors[t.friend]!==2)t.friend=0
    const friend=villagers[t.friend]
    if(ev||friend)t.mail.partner=-1
    const courier=t.mail.partner
    const pal=couriers[courier]
    const event=ev||(friend?{element:friend.element}:pal?{element:pal.element}:null)
    this.pet = event ? { event, courier, wild:friend?.buddy, x: this.hero.x - 80, y: this.hero.y - 8, cd: 2 } : null
  }
  befriend(z){
    const t=this.profile.travel
    if(!z||t.favors[z]!==2)return false
    t.friend=t.friend===z?0:z
    this.companion(null)
    this.notify('save')
    return true
  }
  petStep(dt) {
    const p = this.pet
    if (!p) return
    const h = this.hero
    p.x += (h.x - h.face * 90 - p.x) * Math.min(1, dt * 6)
    p.y += (h.y - 12 - p.y) * Math.min(1, dt * 6)
    const target = this.aim()
    if (this.state !== 'battle' || !target || (this.field && !target.alert)) return
    p.cd -= dt
    if (p.cd > 0) return
    const bond=p.courier>=0?bondLevel(this.profile.travel.mail.bonds[p.courier]):1
    p.cd = 4-.6*(bond-1)
    const { element } = p.event
    if (element === 'bloom' && h.hp < this.hpMax) this.heal(0.03)
    if (element === 'lunar') h.mp = Math.min(this.mpMax, h.mp + 12)
    this.projectiles.push({
      x: p.x,
      y: p.y,
      a: angle(p, target),
      speed: 620,
      aim: target,
      kind: element === 'frost' ? 'ice' : 'star',
      life: 2,
      damage: (element === 'ember' ? 98 : 48)*(1+.35*(bond-1)),
      age: 0,
    })
  }
  get student() {
    return students[this.profile.student]
  }
  get stars(){return stars(this.profile)}
  rune(i){return runeRank(this.profile,i)}
  get difficulty(){return this.profile.travel.difficulty}
  get badge(){return this.profile.travel.badge}
  get awakeningTime(){return 8+this.stars[5]*.4+(this.badge===9?1.5:0)}
  get tideChoices(){return this.profile.travel.tide.choices}
  get decisions(){return this.profile.travel.decisions}
  meal(i){return hasMeal(this.profile.travel,i)}
  get passive(){return discipline(this.profile)?.passive}
  get title(){return jobLabel(this.profile,this.student.job)}
  skill(i){return skillAt(this.profile,this.student,i)}
  get rank() {
    return this.profile.travel.skills[this.profile.student]
  }
  gear(slot){
    return gearValue(this.profile.travel.equipped[slot])
  }
  get hpMax() {
    return [320,385,340,367,331,359][this.profile.student]+(this.passive==='health'?110:0)+(this.decisions[0]===1?55:0) + 20 * (this.profile.level - 1) + 30 * this.count('heal') + 12*this.gear(0)
  }
  campus() {
    this.start(0)
    this.state = 'campus'
    this.enemies = []
    this.hero.y = 540
    this.total = 0
  }
  get points() {
    return campusPoints.filter((p) => !p.material || !(this.profile.harvest & (1 << (p.id - 3))))
  }
  get near() {
    return this.points.find((p) => distance(this.hero, p) < 111)
  }
  interact(p = this.near) {
    if (this.state !== 'campus' || !p || !this.points.includes(p)) return
    if (distance(this.hero, p) > 110) {
      this.pending = p
      this.destination = p
      return
    }
    this.destination = this.pending = null
    this.hero.move = false
    if (!p.material) {
      this.notify('campusMenu', p.action)
      return
    }
    this.profile.harvest |= 1 << (p.id - 3)
    this.profile[p.material]++
    this.burst(p, '#ffeea1', 68, 'loot')
    this.notify('gather', p.name)
    this.notify('save')
  }
  get mpMax() {
    return 150 + this.stars[2]*8+(this.badge===3?20:0) + 50 * this.count('mana')
  }
  get critChance(){
    return Math.min(1,(this.hero.focus?.15:0)+0.14+(this.meal(3)?.12:0)+this.stars[4]*.01+(this.decisions[1]===2?.07:0)+this.gear(1)/100+(this.passive==='crit'?.12:0)+(this.hero.fury?.45:0))
  }
  get power() {
    return (
      (this.difficulty===0?1.25:1) * (1 + 0.065 * (this.profile.level - 1) + 0.09 * this.profile.wand) *
      (1 + (this.meal(0)?.11:0) + (this.badge===11?.12:0) + (this.tideChoices[1]===2?.1:0) + (this.decisions[2]===2?.08:0) + (this.passive==='power'?.12:0)+0.25 * this.count('power') + (this.profile.travel.food>0?.15:0)) *
      (this.hero.awake > 0 ? 1.6 : 1)
    )
  }
  count(type) {
    return this.buffs.filter((b) => b === type).length
  }
  spawn(wave, event = null) {
    this.wave = wave
    this.state = 'ready'
    this.mission = null
    this.event = event
    if (event) {
      const kind = event.mission,
        rand = seeded(Number(event.crest))
      const points =
        kind === 'shards'
          ? Array.from({ length: 3 }, (_, i) => ({
              x: 295 + 380 * i + rand() * 100,
              y: 310 + rand() * 290,
            }))
          : kind === 'tome'
            ? [{ x: 546 + rand() * 348, y: 372 + rand() * 165 }]
            : []
      this.mission = { ...missions[kind], kind, points, progress: 0, done: false }
    }
    this.helper=null
    this.devices=[]
    this.projectiles = []
    this.zones = []
    this.flowers = []
    this.fx = []
    this.destination = this.target = null
    this.combo = this.comboTimer = 0
    this.fieldClock = 4
    const h = this.hero
    Object.assign(h, {
      x: 720,
      y: 505,
      haste:0,song:0,fury:0,
      move: false,
      dash: 0,
      attack: 0,
      face: 1,
      flash: 0,
      invincible: 0,
      awake: 0,
      counter: 0,
      grace:0,focus:0,
    })
    h.cd.fill(0)
    h.mp = Math.min(this.mpMax, h.mp + 45)
    this.companion(this.profile.pet)
    const set = [
      [0, 1, 2, 0, 1],
      [4, 5, 2, 1, 4],
      [2, 4, 3, 5, 3],
    ][this.stage]
    const types =
      wave === 1
        ? set
        : wave === 2
          ? [...set.map((t, i) => (i % 2 ? t : pick([0, 1, 2, 3, 4], this.rand))), -1]
          : [-1, pick(set, this.rand), pick(set, this.rand)]
    const pts =
      wave === 1
        ? positions
        : wave === 2
          ? spots[event.formation]
          : {
              arc: [
                [860, 358],
                [403, 384],
                [1140, 485],
              ],
              flanks: [
                [460, 398],
                [1075, 335],
                [1060, 564],
              ],
              ring: [
                [948, 404],
                [362, 467],
                [835, 633],
              ],
            }[event.formation]
    this.enemies = types.map((type, i) => {
      const boss = wave === 3 && type === -1
      const [name, base, speed, damage, size, tactic] =
        type < 0
          ? [event.monster, boss ? 1450 : 360, 64, boss ? 43 : 30, boss ? 171 : 123, event.tactic]
          : bestiary[type]
      const hp = Math.round(base * (boss ? 3.3 : 2.05) * (1 + 0.47 * this.stage + 0.07 * (wave - 1)))
      const [x, y] = pts[i]
      return prepareEnemy(this,{
        type,
        name,
        x,
        y,
        homeX: x,
        homeY: y,
        hp,
        max: hp,
        speed,
        damage: damage + this.stage * 6,
        size,
        boss,
        tactic,
        face: x < 720 ? 1 : -1,
        cd: 1 + this.rand() * 1.8,
        offset: this.rand() * 6,
        spell: null,
        flash: 0,
        freeze: 0,
        stun: 0,
        charge: 0,
        knock: 0,
        turn: 0,
        phase: false,
      })
    })
    this.total = this.enemies.length
  }
  moveTo(p) {
    if(this.field)return this.field.go(p)
    this.pending = null
    this.destination = { ...p }
    constrain(this.destination)
    this.begin()
  }
  begin() {
    if (this.state === 'ready') {
      this.state = 'battle'
      this.notify('battle')
    }
  }
  context() {
    return {
      student: this.profile.student,
      stage: this.stage,
      wave: this.wave + 1,
      level: this.profile.level,
      hp: Math.round((this.hero.hp * 100) / this.hpMax),
      combo: Math.min(999, this.best),
      seed: Math.floor(this.rand() * 4294967296),
      lastElement: this.event?.element || 'none',
      completed: !!this.mission?.done,
      spell: this.hero.last,
      ...(classId(this.profile)?{path:classId(this.profile)}:{}),
      previous: this.buffs.at(-1) || 'none',
    }
  }
  choose(entry, letter) {
    if (this.state !== 'choice' || !validEvent(entry?.event) || !['A', 'B'].includes(letter)) return
    const gift = entry.event['gift' + letter],
      h = this.hero
    this.buffs.push(gift)
    if (gift === 'heal') h.hp = Math.min(this.hpMax, h.hp + this.hpMax * 0.5)
    if (gift === 'mana') h.mp = this.mpMax
    if (gift === 'gold') {
      this.reward(80, 1, 0)
    }
    this.records.push({ ...entry, letter })
    this.spawn(this.wave + 1, entry.event)
    this.notify('wave')
  }
  reward(gold, crystals, xp) {
    const p = this.profile
    xp=Math.round(xp*(1+.12*this.rune(3)+(this.badge===0?.12:0)))
    this.gold += gold
    this.crystals += crystals
    this.exp += xp
    p.gold += gold
    p.crystals += crystals
    if (p.level < 99) p.xp += xp
    while (p.level < 99 && p.xp >= xpGoal(p.level)) {
      p.xp -= xpGoal(p.level++)
      this.hero.hp = Math.min(this.hpMax, this.hero.hp + 65)
      this.burst(this.hero, '#ffe85b', 120, 'level')
      this.notify('level')
    }
    if(p.level===99)p.xp=0
    this.notify('save')
  }
  buy(kind) {
    const p = this.profile,
      price = 60 * (p.wand + 1)
    if (kind === 'wand' && p.wand < 12 && p.gold >= price && p.crystals >= 1) {
      p.wand++
      p.gold -= price
      p.crystals--
    } else if (kind === 'potion' && p.potions < 99 && p.gold >= 30) {
      p.potions++
      p.gold -= 30
    } else return false
    this.notify('save')
    return true
  }
  burst(p, color, r = 40, kind = 'burst') {
    this.fx.push({
      x: p.x,
      y: p.y,
      color,
      r,
      kind,
      life: kind === 'level' ? 1.25 : 0.5,
      max: kind === 'level' ? 1.25 : 0.5,
    })
  }
  float(p, text, color = '#fff', big = false) {
    this.fx.push({
      kind: 'text',
      x: p.x + this.rand() * 32 - 16,
      y: p.y - (p.size || 110),
      text,
      color,
      big,
      life: 0.85,
      max: 0.85,
    })
  }
  hurt(amount) {
    const h = this.hero
    if (this.state !== 'battle') return
    if(perfectDodge(this))return
    if (h.counter > 0) {
      h.counter = 0
      trialAction(this,'counter')
      if(attuned(this.profile))h.cd[1]=0
      this.heal(0.25)
      this.slash(315, 190, '#ffcb39')
      this.notify('hint', '황금 반격!')
      return
    }
    if (h.invincible > 0) return
    if(this.rune(0)&&h.wardWait<=0){
      h.wardWait=10
      amount*=1-.18*this.rune(0)
      this.burst(h,'#93ecfa',145,'shock')
    }
    const difficultyFactor=[.55,1,1.32][this.difficulty]
    const dmg = Math.round(amount * difficultyFactor * (this.meal(1)?.86:1) * (this.badge===6?.9:1) * (1-.02*this.stars[3]) * (this.tideChoices[1]===1?.9:1) * (this.decisions[1]===1?.92:1) * 0.7 ** this.count('guard'))
    const boss=this.enemies.find(e=>e.cup&&e.hp>0)
    if(boss&&dmg>0)boss.cup.hits++
    h.hp = Math.max(0, h.hp - dmg)
    this.float(h, '−' + dmg, '#ff807c', true)
    h.invincible = 0.55
    h.flash = 0.22
    h.energy = Math.min(100, h.energy + 7)
    this.combo = 0
    this.shake = 7
    this.notify('hurt')
    if (h.hp <= 0) {
      this.state = 'lost'
      this.notify('lost')
    }
  }
  hit(e, damage, ice = false) {
    if (e.hp <= 0 || this.state !== 'battle') return
    if(e.lock){
       if(e.lock.kind===3){
         e.lock.progress++
         e.flash=.09
         this.burst(e,'#fff79e',68)
       }
       return
    }
    if (this.field) this.field.provoke(e)
    const crit = this.rand() < this.critChance
    if(e.rival!==undefined)trialAction(this,'hit')
    const frostBonus=e.freeze>0&&this.hero.student===0&&attuned(this.profile)?1.3:1
    let amount = Math.round((e.exposed>0?1.4:1)*damage * frostBonus*trialFactor(e)*wardFactor(e)*this.power * (crit ? (this.passive==='crush'?1.95:1.6)+.12*this.rune(5)+(this.badge===8?.25:0) : 1))
    const limit=nextSeal(e)
    if(limit&&e.hp-amount<=e.max*limit){
      amount=e.hp-Math.ceil(e.max*limit)
      beginSeal(this,e)
    }
    e.hp = Math.max(0, e.hp - amount)
    if(e.hp>0)barrierHit(this,e)
    e.flash = 0.13
    if (!e.boss && !e.charge) {
      e.knock = 0.085
      e.knockDir = angle(this.hero, e)
    }
    if (ice&&!e.lock) e.freeze = (e.boss?.35:1.65)*(this.passive==='frost'?1.6:1)
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1
    this.comboTimer = 2.3
    this.best = Math.max(this.best, this.combo)
    this.profile.best = Math.max(this.profile.best, this.best)
    const h = this.hero
    if(!this.helper&&h.harmony<harmony&&this.profile.travel.dorm.partner[h.student]>=0){
      if(++h.harmony===harmony)this.notify('news','공명 마법을 쓸 수 있어요! [2]')
    }
    if (!h.awake) h.energy = Math.min(100, h.energy + (this.badge===5?2:0) + (this.tideChoices[0]===1?6:5))
    this.float(e, String(amount), crit ? '#ffdf43' : '#fff', crit)
    this.burst({ x: e.x, y: e.y - e.size * 0.42 }, ice ? '#a6faff' : '#fff2a3', 24)
    this.notify('hit')
    if (e.hp === 0) {
      this.kills++
      const bonus=this.difficulty===2?1.35:1
      const gold = Math.round(bonus*((e.boss ? 95 : 9) + Math.floor(this.rand() * 10))*(this.badge===7?1.2:1))
      const gems = e.type < 0 || this.rand() < 0.15 ? 1 : 0
      if(e.cup)recordWin(this,e)
      if(this.field)this.field.defeated(e)
      this.reward(gold, gems, (e.boss ? 80 : 20)*bonus)
      this.burst(e, '#fff4aa', e.size, 'loot')
      this.notify('kill', { name: e.name, gold, gems })
      if (this.target === e) this.target = null
      if (this.destination === e) this.destination = null
    }
  }
  heal(fraction) {
    if(this.badge===2)fraction*=1.2
    if(this.passive==='heal')fraction*=1.35
    if(this.passive==='restore')this.hero.mp=Math.min(this.mpMax,this.hero.mp+15)
    const h = this.hero,
      prev = h.hp
    h.hp = Math.min(this.hpMax, prev + Math.round(this.hpMax * fraction))
    if (h.hp-prev>=.5) this.float(h, '+' + Math.round(h.hp - prev), '#8aff99', true)
    this.burst(h, '#86ff9f', 105, 'heal')
  }
  aim() {
    const reachable=e=>!this.field||distance(e,this.hero)<660
    if (this.target?.hp > 0 && reachable(this.target)) return this.target
    return this.enemies
      .filter((e) => e.hp > 0 && reachable(e))
      .sort((a, b) => distance(a, this.hero) - distance(b, this.hero))[0]
  }
  slash(radius, damage, color, stun = false) {
    const h = this.hero
    this.fx.push({
      kind: 'slash',
      x: h.x,
      y: h.y,
      r: radius,
      color,
      face: h.face,
      life: 0.28,
      max: 0.28,
    })
    for (const e of this.enemies)
      if (distance(e, h) < radius + e.size * 0.23) {
        this.hit(e, damage)
        if (stun && !e.boss) {
          e.stun = 1.15
          e.spell = null
          e.charge = 0
        }
      }
  }
  cast(i, move = { x: 0, y: 0 }, quiet = false) {
    if (!['ready', 'battle'].includes(this.state)) return false
    const h = this.hero,
      s = this.skill(i),
      target = this.aim()
    const sword = h.student === 1||h.student===3, bow = h.student === 2
    if (!s||h.cd[i] > 0 || h.dash > 0) return false
    const centered=i>=7&&(s.hero||s.mode==='cut')
    if(((i<3||i>=7)&&!target)||(centered&&!this.enemies.some(e=>e.hp>0&&distance(h,e)<s.r+e.size*.24))){
      if (!quiet&&i) this.notify('hint','조금 더 가까이 다가가세요')
      return false
    }
    const issue =
      h.mp < s.mp
        ? '마나가 부족해요'
        : i === 4 && h.energy < 100
          ? '별빛을 100% 모아 주세요'
          : i === 6 && !this.profile.potions
            ? '물약이 없어요'
            : i === 6 && h.hp >= this.hpMax
              ? '체력이 가득 찼어요'
              : null
    if (issue) {
      if (!quiet) this.notify('hint', issue)
      return false
    }
    this.begin()
    if(this.field&&i!==5&&i!==6)dismount(this.field,i<=2||i>=7)
    if(this.field && i<3 && !(sword && !i && this.field.pursuit===target))this.field.cancel()
    if(target?.lock&&target.lock.kind!==3&&i<3)return false
    if (sword && i === 0 && distance(h, target) > 144 + target.size * 0.23) {
      if (!(move.x || move.y)) {
        if(this.field)this.field.pursue(target)
        else this.destination = target
      }
      return false
    }
    const rank=this.rank[i]||0
    const mult=1+rank*.09
    h.cd[i] = s.cd * (i===5&&this.tideChoices[0]===2?.8:1) * (i === 0 ? (h.awake ? 0.52 : 1) : i === 6 ? 1 : 0.75 ** this.count('swift')) * (i===3?1-rank*.09:1)
    if((i===1||i===2)&&this.meal(5))h.cd[i]*=.85
    if(i===0&&this.passive==='rapid')h.cd[0]*=.84
    if([1,2,7,8].includes(i)&&this.passive==='swift')h.cd[i]*=.88
    if(i>=7&&this.badge===4)h.cd[i]*=.9
    if(i===7)h.cd[i]*=1-.08*this.rune(1)
    if(i===5)h.cd[1]=Math.max(0,h.cd[1]-this.rune(4)*.7)
    h.mp -= s.mp
    trialAction(this,'cast',i)
    if (i !== 6) h.last = i
    if(this.field&&target&&(s.mode==='turret'||(h.student===5&&i===1)))this.field.provoke(target)
    if (i <= 2) {
      h.face = target.x < h.x ? -1 : 1
      h.attack = 0.21
    }
    if(i>=7){
      activate(this,i,s,target)
    }else if(h.student>=3&&i<=3){
      classAttack(this,i,target,mult)
    }else if(bow&&i<=3){
      if(i<2){
        h.shot++
        const targets=[target,...this.enemies.filter(e=>e!==target&&e.hp>0&&distance(target,e)<310)]
        for(let j=0;j<(i?7:1);j++){
          const aim=targets[j%targets.length],a=angle(h,aim)+(i?(j-3)*.3:0)
          this.projectiles.push({x:h.x,y:h.y,a,speed:i?780:970,aim,kind:'arrow',life:2,
            damage:(i?31:29)*mult,age:0,bounce:!i&&(h.awake||h.shot%(attuned(this.profile)?2:4)===0)})
        }
      }else if(i===2){
        this.zones.push({x:target.x,y:target.y,r:205,life:.45,max:.45,kind:'thorn',damage:136*mult})
      }else{
        h.haste=4
        h.invincible=1.25
        this.heal(.20)
        this.burst(h,'#74efff',251,'shock')
        for(const e of this.enemies)if(!e.boss&&distance(e,h)<251){
          this.hit(e,74)
          e.spell=null;e.charge=0;e.stun=1.3;e.knock=1.3;e.knockDir=angle(h,e)
        }
      }
    }else if (sword && i <= 3) {
      if (i === 0) {
        this.field?.cancel()
        const heavy = ++h.shot % 3 === 0
        this.destination = null
        this.slash(heavy || h.awake ? 201 : 145, (heavy ? 78 : 50)*mult, '#85edff')
      } else if (i === 1) {
        this.destination = null
        const a = angle(h, target)
        for (let j = 0; j < 6; j++) {
          this.fx.push({
            kind: 'ghost',
            x: h.x,
            y: h.y,
            face: h.face,
            student: 1,
            max: 0.28,
            life: 0.05 + j * 0.04,
          })
          const prev={x:h.x,y:h.y}
          advance(h, a, Math.max(0, distance(h, target) - 70) / (6 - j))
          if(this.field&&!this.field.nav.sight(prev,h)){Object.assign(h,prev); break}
        }
        h.invincible = 0.5
        this.slash(165, 162*mult, '#ff556d', true)
      } else if (i === 2) {
        this.shake = 6
        flourish(this,h,'thunder','#69b9ff',270,.6)
        this.slash(270, 205*mult, '#aaccff')
      } else {
        h.counter = 2
        h.invincible = 2
        this.burst(h, '#ffd64d', 98, 'heal')
      }
    } else if (i === 0 || i === 1) {
      const targets = [
        target,
        ...this.enemies
          .filter((e) => e !== target && e.hp > 0 && (!this.field||distance(e,h)<660))
          .sort((a, b) => distance(a, target) - distance(b, target)),
      ]
      h.shot++
      for (let j = 0; j < (i ? 5 : 1); j++) {
        const aim = targets[j % targets.length],
          a = angle(h, aim) + (i ? (j - 2) * 0.45 : 0)
        this.projectiles.push({
          x: h.x + Math.cos(a) * 30,
          y: h.y + Math.sin(a) * 30,
          a,
          speed: i ? 640 : 860,
          aim,
          kind: i ? 'ice' : 'star',
          life: 2,
          damage: (i ? 41 : h.shot % 3 === 0 ? 44 : 30)*mult,
          age: 0,
        })
      }
    } else if (i === 2) {
      this.zones.push({
        x: target.x,
        y: target.y,
        r: 192,
        life: 0.58,
        max: 0.58,
        kind: 'meteor',
        damage: 148*mult,
      })
    } else if (i === 3) {
      this.heal(0.35)
      h.invincible = 2
    } else if (i === 4) {
      h.energy = 0
      h.awake = this.awakeningTime
      h.awakeTotal=h.awake
      if(h.student===4)h.song=h.awake
      h.invincible = 1.6
      empower(this)
      this.shake = 8
      flourish(this,h,'soul',soulColors[h.student],420,1.04,h.student)
      for (const e of this.enemies) if(!this.field||distance(e,h)<660)this.hit(e, 76)
    } else if (i === 5) {
      const dir =
        move.x || move.y
          ? Math.atan2(move.y, move.x)
          : this.destination
            ? angle(h, this.destination)
            : target ? angle(target, h) : h.face===1?0:Math.PI
      if(this.badge===10&&h.tidalHeal<=0&&h.hp<this.hpMax){h.tidalHeal=8;this.heal(.05)}
      h.grace=.22
      h.dash = 0.17
      h.dashDir = dir
      h.face = Math.cos(dir) < 0 ? -1 : 1
      h.invincible = Math.max(0.52, h.invincible)
      if(!this.field)this.destination = null
    } else {
      this.profile.potions--
      this.heal(0.45)
      this.notify('save')
    }
    if(i<7)this.notify('cast', i)
    return true
  }
  enemyStep(e, dt) {
    const h = this.hero
    dec(e, dt, 'flash', 'freeze', 'stun', 'knock')
    if (e.knock) advance(e, e.knockDir, dt * 110)
    if(e.lock)return
    if(e.exposed)e.exposed=Math.max(0,e.exposed-dt)
    if(e.hp<=0||challengeStep(this,e,dt)||e.freeze||e.stun)return
    if (e.boss && !e.phase && e.hp < e.max / 2) {
      e.spell = null
      e.cd = 0.4
      e.freeze = 0
      // Don't stack the mid-fight barrage on top of an unresolved regional pattern.
      const casting=this.zones.some(z=>['shelter','beam','ring','lava'].includes(z.kind))
      if(!casting)for (let i = 0; i < 6; i++) {
        const x = h.x + Math.cos(i * 2.4) * i * 68,
          y = h.y + Math.sin(i * 2.4) * i * 48
        this.zones.push({
          x,
          y,
          r: 84,
          life: 1.5 + i * 0.16,
          max: 1.5 + i * 0.16,
          kind: 'lava',
          damage: e.damage,
        })
      }
      e.phase = true
      this.notify('rage', e.name)
      this.burst(e, '#ff4245', 170)
      e.speed *= 1.75
    }
    if (e.charge > 0) {
      advance(e, e.dir, dt * 820)
      e.charge = timeDown(e.charge, dt)
      if (distance(e, h) < (e.boss ? 75 : 49)) this.hurt(e.damage)
      if (!e.charge) e.stun = 0.45
      return
    }
    if (e.spell) {
      const spell = e.spell
      spell.life -= dt
      if (spell.life > 0) return
      if (spell.action === 'charge') {
        e.dir = spell.a
        e.charge = spell.range / 820
      } else if (spell.action === 'quake') {
        this.burst(spell, '#ff794b', spell.r, 'shock')
        if (distance(h, spell) <= spell.r + 12) this.hurt(e.damage)
      } else {
        const ring = spell.action === 'nova',
          frost = this.event?.element === 'frost'
        const n = (ring ? 10 : 3) + (e.boss ? 4 : 0) + (frost ? 2 : 0)
        for (let j = 0; j < n; j++) {
          const a = spell.a + (ring ? (j * 2 * Math.PI) / n : (j - (n - 1) / 2) * 0.245)
          this.projectiles.push({
            x: e.x,
            y: e.y,
            a,
            speed: frost ? 154 : 215,
            kind: 'enemy',
            life: 4.2,
            damage: e.damage,
            age: 0,
          })
        }
      }
      e.cd = e.boss ? (e.phase ? 0.8 : 1.3) : 2 + this.rand() * 1.7
      e.spell = null
      return
    }
    e.cd = timeDown(e.cd, dt)
    const d = distance(e, h),
      a = angle(e, h)
    e.face = h.x < e.x ? -1 : 1
    const pattern = e.boss ? [e.tactic, 'nova', 'charge', 'quake', 'volley'] : [e.tactic]
    const action = pattern[e.turn % pattern.length]
    const reach = action === 'quake' ? (e.boss ? 158 : 92) : action === 'charge' ? 330 : 480
    if (!e.cd && d < reach) {
      const max = e.phase ? 0.64 : action === 'quake' ? 0.88 : 0.78
      e.spell = {
        x: e.x,
        y: e.y,
        action,
        a,
        r: reach + 20,
        range: Math.min(d + 90, 415),
        life: max,
        max,
      }
      e.turn++
    } else {
      const ranged = action === 'nova' || action === 'volley'
      if (d > reach * (ranged ? 0.68 : 0.56)) advance(e, a, e.speed * dt)
      else if (ranged && d < 185) advance(e, a, -e.speed * dt * 0.76)
      else if (d > 40) advance(e, a + Math.PI * 0.5, e.speed * dt * 0.48)
    }
  }
  missionStep(dt) {
    const m = this.mission
    if (!m || m.done || this.state !== 'battle') return
    if (m.kind === 'coin') m.progress = this.combo
    if (m.kind === 'tome' && distance(m.points[0], this.hero) <= 128) m.progress += dt
    if (m.kind === 'shards') {
      m.points = m.points.filter((p) => {
        if (distance(p, this.hero) > 60) return true
        m.progress++
        this.burst(p, '#6ef5ff', 65)
        this.notify('pickup')
        return false
      })
    }
    if (m.progress >= m.goal) {
      m.progress = m.goal
      m.done = true
      this.reward(35, 1, 0)
      this.burst(this.hero, '#fbdc6a', 110, 'level')
      this.notify('mission', m.name)
    }
  }
  fields(dt) {
    const h = this.hero
    this.fieldClock -= dt
    if (this.fieldClock <= 0) {
      this.fieldClock = 4.2
      if (this.event?.element === 'bloom')
        this.flowers.push({ x: 320 + this.rand() * 800, y: 335 + this.rand() * 240, life: 8 })
      if (this.event?.element === 'ember')
        this.zones.push({ x: h.x, y: h.y, r: 102, life: 1.25, max: 1.25, kind: 'lava', damage: 37 })
    }
    this.flowers = this.flowers.filter((f) => {
      f.life -= dt
      if (distance(h, f) < 53) {
        this.heal(0.15)
        return false
      }
      return f.life > 0
    })
    deviceStep(this,dt)
    this.zones = this.zones.filter((z) => {
      if(this.sky&&this.enemies[0]?.lock&&['lava','beam','ring','shelter'].includes(z.kind))return false
      if(z.follow&&z.follow.hp>0){z.x=z.follow.x;z.y=z.follow.y}
      z.life -= dt
      if (z.life > 0) return true
      if(z.kind==='skill'){resolvePulse(this,z);return false}
      if (z.kind === 'meteor'||z.kind==='thorn') {
        for (const e of this.enemies) if (distance(z, e) < z.r + e.size * 0.2){
          this.hit(e, z.damage)
          if(z.kind==='thorn'&&!e.boss){e.stun=2;e.charge=0;e.spell=null}
        }
        flourish(this,z,z.kind,z.kind==='thorn'?'#ff7ec7':'#ff9733',z.r,.71)
        this.shake = 6
        this.notify('meteor')
      } else {
        const inside=insideZone(h,z)
        if(inside)this.hurt(z.damage)
        else if(z.kind==='shelter'){this.heal(.16);this.notify('tone',7)}
        if(z.weather===0&&!inside)this.flowers.push({x:z.x,y:z.y,life:6})
        if(z.weather===4)h.cd[1]=h.cd[2]=0
      }
      if(z.kind==='beam'||z.kind==='ring'||z.kind==='thorn'||z.kind==='meteor')return false
      this.burst(z, '#ff9733', z.r, 'shock')
      return false
    })
    this.projectiles = this.projectiles.filter((b) => {
      b.age += dt
      b.life -= dt
      if (b.life <= 0) return false
      if (b.kind === 'enemy') {
        if(this.sky&&this.enemies[0]?.lock)return false
        advance(b, b.a, b.speed * dt)
        if (distance(h, b) < 32) {
          this.hurt(b.damage)
          return false
        }
      } else {
        if (!b.aim.hp) b.aim = this.aim()
        if (!b.aim) return false
        if (b.age > 0.12 || b.kind === 'star') b.a = angle(b, b.aim)
        advance(b, b.a, b.speed * dt)
        if (distance(b, b.aim) < b.aim.size * 0.32 + 6) {
          if(b.device&&b.aim.rival!==undefined)trialAction(this,'device')
          this.hit(b.aim, b.damage, b.kind === 'ice')
          if(b.form&&!b.device)flourish(this,b.aim,'strike',b.color,b.form==='polaris'?93:47,.34,0,b.a)
          if(b.splash){
            this.burst(b.aim,'#ff9e43',99,'shock')
            for(const other of this.enemies)if(other!==b.aim&&distance(other,b.aim)<125)this.hit(other,b.damage*.6)
          }
          if(b.bounce){
            const next=this.enemies.filter(e=>e!==b.aim&&e.hp>0&&distance(e,b)<305).sort((a,c)=>distance(b,a)-distance(b,c))[0]
            if(next){b.aim=next;b.bounce=false;return true}
          }
          return false
        }
      }
      return true
    })
  }
  update(dt, input) {
    this.time += dt
    const travel=this.profile.travel
    if(grow(travel.dorm,dt))this.notify('news','창가 텃밭에 열매가 익었어요! [O]')
    travel.food = timeDown(travel.food,dt)
    this.fx = this.fx.filter((f) => (f.life -= dt) > 0)
    this.shake = timeDown(this.shake, 40 * dt)
    if (this.state === 'clear') {
      this.remaining -= dt
      if (this.remaining <= 0) {
        if(this.sky)return skyTransition(this)
        this.state = this.wave === 3 ? 'won' : 'choice'
        if (this.state === 'won') {
          this.profile.unlocked = Math.max(this.profile.unlocked, Math.min(2, this.stage + 1))
          this.profile.wins++
          travel.exams[this.stage]=true
          this.reward(100, 2, 50)
        }
        this.notify(this.state)
      }
      return
    }
    const campus = this.state === 'campus'
    if (!campus && !['battle', 'ready'].includes(this.state)) return
    const h = this.hero
    this.field?.before(dt)
    if (input.x || input.y) {
      this.field?.cancel()
      this.pending = this.destination = null
      this.begin()
    }
    if (input.fire) this.cast(0, input, true)
    if (this.state === 'ready') return
    dec(this, dt, 'comboTimer')
    if (!this.comboTimer) this.combo = 0
    dec(h,dt,'grace','focus','wardWait','medicine','tidalHeal')
    if(this.rune(2)&&h.hp<this.hpMax*.35&&h.medicine<=0&&h.hp>0){
      h.medicine=25
      this.heal(this.rune(2)*.09)
    }
    if(h.song)h.hp=Math.min(this.hpMax,h.hp+dt*this.hpMax*.042)
    dec(h, dt, 'haste','fury','song', 'counter', 'invincible', 'attack', 'flash', 'awake')
    h.cd = h.cd.map((t) => timeDown(t, dt))
    h.mp = Math.min(this.mpMax, h.mp + dt * (this.meal(4)?1.5:1) * (this.badge===3?1.15:1) * (this.decisions[2]===1?1.25:1) * (this.passive==='mana'?1.6:1) * (this.event?.element === 'lunar' ? 15 : 7.5))
    const old={x:h.x,y:h.y}
    if (!this.field&&this.destination && distance(h, this.destination) < 8) this.destination = null
    h.move = !!(input.x || input.y || this.destination)
    if (h.dash > 0) {
      this.fx.push({
        kind: 'ghost',
        mount:riding(this.field)?this.field.ride:-1,
        x: h.x,
        y: h.y,
        face: h.face,
        student: h.student,
        max: 0.25,
        life: 0.25,
      })
      advance(h, h.dashDir, Math.min(h.dash, dt) * 1200)
      h.dash = timeDown(h.dash, dt)
    } else if (h.move) {
      const a = this.destination ? angle(h, this.destination) : Math.atan2(input.y, input.x)
      const step = dt*(this.field?this.field.speed:246)*(1+(this.meal(2)?.15:0)+this.gear(2)*.02+(this.badge===1?.12:0)+(this.decisions[0]===2?.08:0))*(h.haste?1.45:1)
      advance(h, a, this.destination ? Math.min(distance(h,this.destination),step) : step)
      h.walk += dt * 15
      if (Math.abs(Math.cos(a)) > 0.01 && !h.attack) h.face = Math.cos(a) > 0 ? 1 : -1
      h.back = Math.sin(a) < -0.87
    }
    if(this.field){
      this.field.nav.resolve(h,old)
      ridingStep(this.field,old)
      this.field.after(dt)
    }else constrain(h)
    this.petStep(dt)
    helperStep(this,dt)
    if (campus) {
      if (this.pending && distance(h, this.pending) < 105) this.interact(this.pending)
      return
    }
    for (const e of this.enemies) {
      if(this.field&&!this.field.wake(e,dt))continue
      const old={x:e.x,y:e.y}
      this.enemyStep(e, dt)
      for (const other of this.enemies) {
        if (other === e || e.charge || e.spell) continue
        const gap = (e.size + other.size) * 0.48 - distance(e, other)
        if (gap > 0) advance(e, angle(other, e), Math.min(98, gap * 5) * dt)
      }
      if(this.field)this.field.nav.resolve(e,old)
      else constrain(e)
    }
    this.fields(dt)
    if(this.sky)skyStep(this,dt)
    this.missionStep(dt)
    this.field?.finishFrame()
    this.enemies = this.enemies.filter((e) => e.hp > 0)
    if (!this.field&&!this.enemies.length && this.state === 'battle') {
      if(this.sky){
         if(!lessonComplete(this))return
      }else{
         this.remember()
         this.profile.harvest = 0
      }
      this.notify('save')
      this.state = 'clear'
      this.remaining = 1.1
      this.projectiles = []
      this.zones = []
      h.move = false
      this.notify('clear')
    }
  }
}
