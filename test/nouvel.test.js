import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {buildWorld,home,dist} from '../public/atlas.js'
import {buildNouvel,oceanData,districts} from '../public/nouvel-atlas.js'
import {tidePattern} from '../public/tide-patterns.js'
import {Expedition} from '../public/expedition.js'
import {swapRealm,Nouvel} from '../public/nouvel.js'
import {oceanGame,startSong,moveGame,lightPath,advanceSong,targetTime} from '../public/tidal-games.js'
import {seeded} from '../public/events.js'
import {secondBook} from './second-book.js'
const surface=buildWorld(),world=buildNouvel()
function play(){
  const p=loadProfile({level:19,travel:{finale:2,enrolled:true,tide:{active:true,joined:true}}})
  const b=new Battle(p,()=>{},seeded(73))
  const f=new Nouvel(b,world)
  f.enter()
  const at=id=>{
    const o=world.byId[id]
    assert.ok(o,id)
    Object.assign(b.hero,f.nav.nearest(o))
    return f.interact(o)
  }
  return {p,b,f,s:f.sea,at}
}
test('All undersea landmarks, railways, creature habitats and treasure chests are reachable',()=>{
  const {f,b,s,at}=play()
  assert.equal(world.dens.length,288)
  assert.equal(new Set(world.dens.map(d=>d.type)).size,24)
  assert.equal(world.objects.length,72)
  assert.equal(new Set(world.objects.map(o=>o.id)).size,world.objects.length)
  for(const dest of world.objects){
    let loc=home
    const path=f.nav.path(loc,dest)
    assert.ok(path.length,dest.id)
    for(const pt of path){assert.ok(f.nav.sight(loc,pt),dest.id); loc=pt}
    assert.ok(dist(loc,dest)<f.reach(dest),dest.id)
    if(dest.kind==='shell'){
      const n=s.pearls
      assert.ok(at(dest.id))
      assert.equal(at(dest.id),false)
      assert.equal(s.pearls,n+3)
    }
  }
  assert.equal(s.boxes.filter(Boolean).length,27)
  assert.equal(b.profile.travel.boxes.length,0)
  for(const e of f.all)assert.ok(f.nav.free(e))
})
test('Crossings require graduation and idle combat. Reviving inside a defence restarts that wave',()=>{
  const initial=new Battle(loadProfile())
  const campus=new Expedition(initial,surface)
  campus.enter()
  assert.equal(swapRealm(campus,true,world),null)
  const {b,f,s,at}=play()
  assert.ok(at('way2'))
  assert.ok(at('task2-0'))
  assert.equal(f.fighting,true)
  assert.equal(f.warp(0),false)
  assert.equal(swapRealm(f,false,surface),null)
  assert.equal(at('task2-0'),false)
  b.hero.invincible=0
  b.hurt(3000)
  assert.equal(b.state,'lost')
  f.checkpoint()
  assert.equal(f.t.hp,0)
  f.enter(true)
  assert.equal(f.z,0)
  assert.equal(b.hero.hp,b.hpMax)
  assert.equal(s.steps[2],0)
  assert.equal(s.visited[2],true)
  assert.equal(f.siege,null)
  assert.ok(f.warp(2))
  at('task2-0')
  assert.ok(f.siege)
  Object.assign(b.hero,home)
  b.update(1/60,{})
  assert.equal(f.siege,null)
  assert.ok(!b.enemies.some(e=>e.raid))
  const academy=swapRealm(f,false,surface)
  academy.enter()
  assert.equal(s.active,false)
  assert.equal(f.active,false)
  assert.equal(swapRealm(f,false,surface),null)
  assert.equal(academy.active,true)
})
test('Interrupted escorts, timing out, reloading and warping never leave an unwinnable relay',()=>{
  const {p,f,b,s,at}=play()
  for(const z of [5,6]){
    at('way'+z)
    assert.ok(at('task'+z+'-0'))
    assert.equal(s.steps[z],1)
    assert.equal(loadProfile(JSON.parse(JSON.stringify(p))).travel.tide.steps[z],0)
    if(z===6){
      f.seconds=.04
      for(let i=0;i<5;i++)b.update(1/60,{})
      assert.equal(s.steps[z],0)
      assert.ok(at('task6-0'))
      assert.ok(f.seconds>25)
    }else assert.ok(f.soul)
    assert.ok(f.warp(0))
    assert.equal(s.steps[z],0)
    assert.equal(f.soul,null)
    assert.equal(f.seconds,0)
    for(let i=0;i<4;i++)assert.ok(at('task'+z+'-'+i))
    assert.ok(f.complete(z))
    assert.equal(f.soul,null)
    assert.equal(f.seconds,0)
    assert.ok(f.warp(0))
    assert.equal(s.steps[z],4)
    assert.equal(oceanData(s,true).steps[z],4)
  }
})
test('The organ scores real beats once, forgives misses, and slows down on retry',()=>{
  const a=oceanGame(4)
  startSong(a)
  const speed=a.rate
  assert.equal(moveGame(a,0),false)
  assert.equal(a.index,0)
  advanceSong(a,30)
  assert.equal(a.playing,false)
  assert.equal(a.done,false)
  startSong(a)
  assert.ok(a.rate>speed)
  for(const k of [0,2,1,3,2,2,1,0]){
    advanceSong(a,targetTime(a,a.index)-a.clock)
    moveGame(a,k)
    moveGame(a,k)
  }
  assert.equal(a.score,8)
  assert.equal(a.index,8)
  advanceSong(a,8)
  assert.ok(a.done)
  assert.equal(a.playing,false)
  assert.equal(moveGame(a,0),false)
})
test('Story fragments and reflections require valid moves and grant a single reward',()=>{
  const {f,s,at}=play()
  at('way3')
  for(let i=0;i<4;i++)at('task3-'+i)
  assert.equal(f.movePuzzle(3),false)
  assert.equal(f.running.score,0)
  for(let i=0;i<4;i++)assert.equal(f.movePuzzle(i),i===3)
  assert.equal(s.pearls,2)
  assert.equal(f.finishPuzzle(),false)
  at('way8')
  at('task8-0')
  assert.equal(lightPath(f.running.board).escaped,false)
  assert.equal(f.movePuzzle(2),false)
  for(const i of [9,13,14,1])f.movePuzzle(i)
  assert.equal(s.pearls,4)
  assert.equal(f.running,null)
  assert.ok(f.complete(8))
})
test('Every guardian has a telegraph. Defeat and fleeing leave it available',()=>{
  const {f,b,s,at}=play(),all=new Set()
  for(let z=1;z<=9;z++){
    const e=f.create(z%9,z===9?24:districts[z].boss,b.hero,true)
    b.zones=[]
    for(let n=0;n<3;n++){e.phase=!!n;tidePattern(f,e)}
    assert.ok(b.zones.length)
    for(const a of b.zones){
      all.add(a.kind)
      assert.ok(Number.isFinite(a.x+a.y+a.r+a.life+a.damage))
      if(a.kind==='shelter')assert.ok(f.nav.free(a))
    }
  }
  assert.equal(all.size,4)
  assert.equal(f.challenge(9),false)
  at('way1')
  s.steps[1]=3
  at('ward1')
  assert.ok(f.challenge(1))
  Object.assign(b.hero,home)
  b.update(1/60,{})
  assert.equal(f.guardian,null)
  assert.equal(s.stamps[1],false)
  at('ward1')
  assert.ok(f.challenge(1))
  b.hero.invincible=0
  b.hurt(3000)
  f.enter(true)
  assert.equal(f.z,0)
  assert.equal(f.guardian,null)
  assert.equal(s.steps[1],3)
})
for(let i=0;i<6;i++)test('Student '+i+' graduates, masters a profession and completes the second book on foot',()=>secondBook(i,surface,world))
