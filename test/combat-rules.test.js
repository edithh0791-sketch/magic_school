import assert from 'node:assert/strict'
import test from 'node:test'
import {Battle,loadProfile} from '../public/game.js'
import {buildWorld} from '../public/atlas.js'
import {Expedition} from '../public/expedition.js'
import {barrierActive,bossIndex,changeDifficulty,challengeStep,perfectDodge} from '../public/combat-rules.js'
import {localEvent,seeded} from '../public/events.js'
const world=buildWorld()
const field=(difficulty=1)=>{
  const p=loadProfile({level:18,student:3,wand:8,travel:{enrolled:true,difficulty}})
  const b=new Battle(p,()=>{},seeded(247))
  const f=new Expedition(b,world)
  f.enter()
  f.t.visited[1]=true
  f.t.progress[1]=1
  Object.assign(b.hero,f.nav.nearest(world.byId.guard1))
  b.hero.invincible=0
  return {p,b,f,h:b.hero,t:f.t}
}
test('Perfect dodge rewards only an actual hit in the first 220 ms, once per dash',()=>{
  const {b,h,t}=field()
  const base=b.critChance
  h.mp=50;h.cd[1]=2.1;h.cd[2]=.5
  assert.equal(perfectDodge(b),false)
  assert.ok(b.cast(5))
  b.hurt(100)
  assert.equal(t.dodges,1)
  assert.equal(h.hp,b.hpMax)
  assert.equal(h.energy,18)
  assert.equal(h.mp,68)
  assert.equal(h.cd[1],1.1)
  assert.equal(h.cd[2],0)
  assert.equal(b.critChance,base+.15)
  b.hurt(100)
  assert.equal(t.dodges,1)
  assert.equal(h.hp,b.hpMax)
  for(let i=0;i<160;i++)b.update(1/60,{})
  assert.equal(b.critChance,base)
  assert.ok(b.cast(5))
  for(let i=0;i<18;i++)b.update(1/60,{})
  b.hurt(300)
  assert.equal(t.dodges,1)
  assert.equal(h.hp,b.hpMax)
})
test('Story assistance can be changed in the field, never during a fight or a dungeon',()=>{
  const {b,h,f}=field()
  const base=b.power
  assert.equal(changeDifficulty(b,-1),false)
  assert.ok(changeDifficulty(b,0))
  assert.equal(b.power,base*1.25)
  b.hurt(100)
  assert.equal(h.hp,b.hpMax-55)
  assert.ok(f.challenge(1))
  assert.equal(changeDifficulty(b,2),false)
  assert.ok(!f.guardian.cup)
  b.start(0)
  assert.equal(changeDifficulty(b,2),false)
})
test('Ten hits cancel a ritual, restore mana and open a punishment window. Late attempts take damage',()=>{
  const {b,h,f}=field(2)
  assert.ok(f.challenge(1))
  const e=f.guardian
  assert.ok(e.max>30000)
  e.hp=e.max*.63
  h.mp=1
  b.enemyStep(e,.01)
  assert.ok(barrierActive(e))
  for(let i=0;i<9;i++)b.hit(e,1)
  assert.equal(e.needed,1)
  b.hit(e,1)
  assert.equal(barrierActive(e),false)
  assert.equal(h.mp,b.mpMax)
  assert.equal(e.vulnerable,4)
  assert.equal(e.stun,2)
  f.clearBoss()
  assert.ok(f.challenge(1))
  const other=f.guardian
  other.hp=other.max*.63
  challengeStep(b,other,5.01)
  assert.equal(barrierActive(other),false)
  assert.ok(h.hp<.65*b.hpMax)
  assert.equal(other.cup.hits,1)
})
test('Guardian trophies retain fastest time and fewest hits separately. First-clear gift cannot repeat',()=>{
  const {b,f,p,t}=field(2)
  assert.ok(f.challenge(1))
  b.time+=44
  b.hit(f.guardian,1e6)
  assert.deepEqual(t.trophies[0],{rank:3,ticks:440})
  b.field.finishFrame()
  assert.ok(f.challenge(1))
  const crystals=p.crystals
  b.hero.invincible=0
  b.hurt(10)
  b.time+=12.45
  b.hit(f.guardian,1e6)
  assert.ok(p.crystals<=crystals+1)
  assert.deepEqual(t.trophies[0],{rank:3,ticks:125})
  assert.equal(bossIndex(b,{rival:3}),21)
  assert.equal(bossIndex(b,{final:true}),8)
  f.checkpoint()
  assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
  b.start(0)
  const ev=localEvent(b.context())
  b.spawn(3,ev)
  assert.equal(b.enemies.find(e=>e.boss).cup.id,24)
})
