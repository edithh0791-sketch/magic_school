import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {study,availableSP,spentStars,stars} from '../public/constellation.js'
import {engrave,socket,runeRank} from '../public/constellation.js'
import {learn,respec} from '../public/progress.js'
const again=p=>loadProfile(JSON.parse(JSON.stringify(p)))

test('Skill ranks and constellations share a per-student budget, with a higher price after five',()=>{
  const p=loadProfile({level:9})
  assert.equal(study(p,0),false)
  p.level=10
  assert.equal(study(p,-1),false)
  for(let n=0;n<6;n++)assert.ok(study(p,1))
  assert.equal(spentStars(stars(p)),7)
  assert.equal(availableSP(p),2)
  assert.ok(learn(p,1))
  assert.equal(study(p,1),false)
  assert.ok(study(p,3))
  assert.equal(availableSP(p),0)
  p.student=4
  assert.equal(availableSP(p),9)
  assert.equal(stars(p)[1],0)
  assert.deepEqual(again(p),p)
  p.student=0
  respec(p)
  assert.equal(availableSP(p),1)
  p.travel.stars[0][1]=10
  assert.equal(spentStars(stars(again(p))),0)
  p.level=99
  assert.equal(study(p,1),false)
  p.travel.tide.fin=2
  assert.equal(availableSP(p),83)
  const b=new Battle(p)
  b.reward(1,1,7000)
  assert.equal(p.xp,0)
  assert.deepEqual(again(p),p)
})
test('Rune inscriptions, upgrades, sockets, resource limits and save validation',()=>{
  const p=loadProfile({crystals:50}),t=p.travel
  t.tide.pearls=100
  assert.equal(engrave(p,0),false)
  t.finale=2
  for(let i=0;i<3;i++)assert.ok(engrave(p,0))
  assert.equal(engrave(p,0),false)
  assert.equal(t.tide.pearls,64)
  assert.equal(p.crystals,44)
  for(const i of [4,5])assert.ok(engrave(p,i))
  assert.deepEqual(t.socket,[0,4])
  assert.equal(runeRank(p,5),0)
  assert.equal(socket(p,5),false)
  assert.equal(socket(p,1),false)
  assert.ok(socket(p,4))
  assert.ok(socket(p,5))
  assert.equal(runeRank(p,5),1)
  assert.deepEqual(again(p),p)
  t.socket=[0,0,12,5,4]
  assert.deepEqual(again(p).travel.socket,[0,5])
  p.crystals=1
  assert.equal(engrave(p,1),false)
  p.crystals=3;t.tide.pearls=5
  assert.equal(engrave(p,1),false)
})
test('Ranks and all six runes influence actual combat only while equipped',()=>{
  const p=loadProfile({level:40,travel:{finale:2,stars:[[1,1,2,3,4,5]],runes:[3,3,3,3,3,3],socket:[0,2],paths:[1]}})
  const b=new Battle(p,()=>{},()=>0)
  const h=b.hero
  b.begin()
  assert.equal(b.mpMax,166)
  assert.equal(b.awakeningTime,10)
  assert.ok(Math.abs(b.critChance-.18)<1e-6)
  b.hurt(100)
  assert.equal(h.hp,b.hpMax-43)
  h.invincible=0
  b.hurt(100)
  assert.equal(h.hp,b.hpMax-43-94)
  h.hp=12
  b.update(.01,{})
  assert.equal(h.hp,12+Math.round(.27*b.hpMax))
  assert.ok(h.medicine>24)
  p.travel.socket=[1,4]
  h.cd[1]=4
  assert.ok(b.cast(7))
  assert.equal(h.cd[7],7.6)
  assert.ok(b.cast(5))
  assert.ok(Math.abs(h.cd[1]-1.9)<1e-6)
  p.travel.socket=[3,5]
  b.reward(1,1,100)
  assert.equal(p.xp,136)
  const e=b.enemies[0]
  e.hp=1e5
  b.hit(e,100)
  assert.equal(e.hp,1e5-Math.round(b.power*100*1.96))
})
