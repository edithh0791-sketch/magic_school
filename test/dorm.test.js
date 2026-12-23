import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {Reader,chaptersIn,shelve} from '../public/reader.js'
import {
  rooms,ingredients,furniture,plantedLimit,plant,grow,harvest,feedBeds,bake,taste,
  invite,pairs,friendCount,bondLevel,pairOf,setPartner,acquire,place,renovate,dormData
} from '../public/household.js'
import {duets,callFriend,ensemble,harmony} from '../public/duets.js'
import {dormPanel,dormTitles} from '../public/dorm-panel.js'

const roundtrip=p=>loadProfile(JSON.parse(JSON.stringify(p)))
const idle={x:0,y:0}
const eat=(p,j)=>{
  const d=p.travel.dorm
  if(!d.pantry[j]){
    assert.ok(plant(d,j))
    grow(d,90)
    assert.ok(harvest(d))
  }
  assert.ok(bake(d,j))
  return invite(p,j)
}

test('Three rooms and all eighteen pieces of furniture are saved without double spending or duplicate placements',()=>{
  const p=loadProfile({gold:3000}),t=p.travel,d=t.dorm
  assert.equal(plantedLimit(d),3)
  assert.ok(renovate(t,0))
  assert.ok(!renovate(t,1)&&!renovate(t,2))
  assert.equal(acquire(p,11),false)
  assert.equal(place(d,11,3),false)
  assert.ok(!place(d,0,24))
  assert.equal(d.plan[0],1)
  assert.equal(d.plan[3],0)
  assert.ok(place(d,0,0))
  assert.equal(d.plan[0],0)
  assert.equal(d.plan[3],1)
  assert.ok(place(d,3,-1))
  assert.equal(d.plan[3],-1)
  assert.equal(d.plan[5],-1)
  t.finale=t.tide.fin=2
  t.tide.joined=true
  t.sky.stamps.fill(1)
  t.sky.order=Array.from({length:18},(_,i)=>i)
  t.sky.answer=1
  t.memories[4]=3
  d.bonds.fill(1)
  for(const i of rooms.keys())assert.ok(renovate(t,i))
  for(const [i,v] of furniture.entries()){
    const before=p.gold,owned=d.owned[i]
    assert.equal(acquire(p,i),!owned)
    assert.equal(acquire(p,i),false)
    assert.equal(p.gold,before-v.price)
    assert.ok(place(d,i,i))
  }
  assert.equal(new Set(d.plan).size,18)
  assert.equal(plantedLimit(d),6)
  assert.deepEqual(roundtrip(p).travel.dorm,d)
  const f=new Expedition(new Battle(p))
  f.enter()
  for(const kind of Object.keys(dormTitles)){
    assert.doesNotMatch(dormPanel(kind,f),/undefined|NaN/)
  }
})

test('Six crops, planting capacity, accelerated ripening and kitchen inventories survive reloading',()=>{
  let p=loadProfile({flowers:1}),d=p.travel.dorm
  for(const i of [0,1,2])assert.ok(plant(d,i))
  assert.equal(plant(d,3),false)
  grow(d,58.25)
  p=roundtrip(p)
  d=p.travel.dorm
  assert.equal(harvest(d),0)
  assert.equal(grow(d,.75),1)
  assert.equal(grow(d,.75),0)
  assert.equal(harvest(d),2)
  assert.equal(d.pantry[2],3)
  assert.ok(feedBeds(p))
  assert.equal(p.flowers,0)
  assert.ok(!feedBeds(p))
  assert.equal(harvest(d),4)
  assert.equal(harvest(d),0)
  for(const i of [3,4,5])assert.ok(plant(d,i))
  assert.ok(!feedBeds(p))
  assert.equal(grow(d,87),3)
  assert.equal(harvest(d),6)
  for(const i of ingredients.keys()){
    assert.equal(d.pantry[i],3)
    assert.equal(taste(d,i),false)
    assert.ok(bake(d,i))
    assert.ok(taste(d,i))
    assert.equal(d.meals[i],0)
    assert.equal(d.dish,i)
    assert.equal(d.pantry[i],2)
    grow(d,31)
    assert.equal(d.remaining,449)
    assert.deepEqual(roundtrip(p).travel.dorm,d)
  }
  grow(d,449)
  assert.equal(d.dish,-1)
  assert.equal(d.remaining,0)
})

test('Meals affect actual combat damage, mana, cooldowns, critical chance and distance, then expire',()=>{
  function run(dish){
    const p=loadProfile(),d=p.travel.dorm,b=new Battle(p)
    b.begin()
    if(dish>=0){bake(d,dish);taste(d,dish)}
    const h=b.hero
    const power=b.power,crit=b.critChance
    b.hurt(100)
    const hurt=b.hpMax-h.hp
    assert.ok(b.cast(1))
    h.mp=1
    const x=h.x
    b.update(.05,{x:1,y:0})
    const result={x:h.x-x,cd:h.cd[1],mp:h.mp,hurt,power,crit}
    grow(d,480)
    assert.equal(d.dish,-1)
    return result
  }
  const normal=run(-1)
  assert.ok(run(0).power>normal.power)
  assert.equal(run(1).hurt,86)
  assert.ok(run(2).x>normal.x)
  assert.ok(run(3).crit>normal.crit)
  assert.ok(run(4).mp>normal.mp)
  assert.ok(run(5).cd<normal.cd)
})

test('All fifteen dinners unlock a shared archive, and the last invitation resumes inside the finale',()=>{
  let p=loadProfile()
  const all=[]
  assert.ok(!invite(p,0))
  assert.ok(!invite(p,1))
  assert.ok(!setPartner(p,1))
  for(const [k,[i,j]] of [...pairs.entries()].reverse()){
    p.student=j
    const ids=eat(p,i)
    assert.deepEqual(ids,k?[k+110]:[110,125])
    assert.equal(ensemble(p).j,i)
    assert.equal(pairOf(j,i),k)
    let r=new Reader(p)
    assert.ok(r.begin(ids,'table'))
    assert.equal(shelve(r.id),4)
    all.push(r.id)
    r.move('forward')
    const text=r.page.text
    p=roundtrip(p)
    r=new Reader(p)
    assert.ok(r.resume())
    assert.equal(r.page.text,text)
    if(!k){
      assert.equal(r.move('skip'),'story')
      assert.equal(r.id,125)
      all.push(r.id)
      r.move('forward')
      p=roundtrip(p)
      r=new Reader(p)
      assert.ok(r.resume())
      assert.equal(r.chapter.title,'첫 기숙사의 별')
    }
    assert.equal(r.move('skip'),'table')
    assert.ok(setPartner(p,i)&&!ensemble(p))
    p.student=i
    assert.deepEqual(eat(p,j),[])
    assert.equal(ensemble(p).rank,2)
  }
  assert.deepEqual(chaptersIn(p,4),all)
  assert.equal(friendCount(p.travel),15)
  assert.equal(acquire(p,16),true)
})

test('Both members of every duet charge, honour seals, assist and increase their shared rank without recursing',()=>{
  const names=new Set()
  for(const [k,team] of pairs.entries()){
    const p=loadProfile()
    for(const [n,i] of team.entries()){
      const other=team[1-n]
      p.student=i
      if(!n)assert.ok(eat(p,other))
      const d=p.travel.dorm,b=new Battle(p,()=>{},()=>.8)
      b.begin()
      const h=b.hero,e=b.enemies[0]
      Object.assign(e,{x:h.x+140,y:h.y,hp:100000,max:100000,stun:50})
      b.enemies=[e]
      assert.equal(ensemble(p).j,other)
      assert.equal(ensemble(p).k,k)
      assert.equal(callFriend(b),false)
      for(let i=0;i<harmony;i++)b.hit(e,1)
      assert.equal(h.harmony,harmony)
      e.lock={kind:0}
      assert.equal(callFriend(b),false)
      e.lock=null
      const before=e.hp
      assert.equal(callFriend(b),true)
      assert.equal(callFriend(b),false)
      assert.equal(h.harmony,0)
      assert.equal(b.helper.student,other)
      assert.equal(b.zones.length,duets[k].n*2)
      names.add(duets[k].name)
      for(let j=0;j<310;j++)b.update(1/60,idle)
      assert.ok(e.hp<before-115)
      assert.equal(h.harmony,0)
      assert.ok(b.helper)
      for(let j=0;j<64;j++)b.update(1/60,idle)
      assert.equal(b.helper,null)
      assert.equal(d.casts[k],n+1)
      assert.deepEqual(roundtrip(p).travel.dorm,d)
    }
    const d=p.travel.dorm
    d.casts[k]=3
    assert.equal(bondLevel(d,k),2)
    d.casts[k]=12
    assert.equal(bondLevel(d,k),5)
    assert.ok(!eat(p,team[0]))
    assert.equal(d.meals[team[0]],1)
  }
  assert.equal(names.size,15)
})

test('On a field checkpoint resonance follows the active student. Malformed dorm saves stay playable',()=>{
  const p=loadProfile(),b=new Battle(p),f=new Expedition(b)
  eat(p,1)
  f.enter()
  b.hero.harmony=9
  f.checkpoint()
  p.student=1
  f.enter()
  assert.equal(b.hero.harmony,0)
  b.hero.harmony=7
  f.checkpoint()
  const next=new Battle(roundtrip(p))
  next.profile.student=0
  new Expedition(next,f.map).enter()
  assert.equal(next.hero.harmony,9)
  const d=dormData({plan:[0,0,29],room:8,resonance:[50,NaN],bonds:[-1],partner:[1,1],dish:7,remaining:211,beds:[{seed:10,left:1}]})
  assert.equal(d.room,0)
  assert.deepEqual(d.plan.slice(0,3),[0,-1,-1])
  assert.ok(d.resonance.every(v=>v===0)&&d.partner.every(v=>v===-1))
  assert.equal(d.remaining,0)
  assert.equal(d.beds[0],null)
})
