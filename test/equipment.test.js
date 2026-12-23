import assert from 'node:assert/strict'
import test from 'node:test'
import {loadProfile,Battle} from '../public/game.js'
import {gearDrop,gearValue,gearPrice,handleGear,liquidate,outfit,temper,temperCost,tailor,saleList,pricePattern,priceOf,totalSets,setBadge,completed,badges,origins} from '../public/equipment.js'
import {wardrobe} from '../public/wardrobe.js'
const reload=p=>loadProfile(JSON.parse(JSON.stringify(p)))
const drop=(p,z,rank,i)=>gearDrop(p,z,rank,()=>.9,i)
test('Old items unlock patterns on migration, forged ranks and badges do not',()=>{
  const p=loadProfile({travel:{equipped:[{region:6,slot:0,rarity:3}],bag:[{region:1,slot:2,rarity:1}],patterns:[99,-1,'3'],badge:5}})
  assert.equal(p.travel.patterns[18],4)
  assert.equal(p.travel.patterns[5],2)
  assert.deepEqual(p.travel.patterns.slice(0,3),[0,0,0])
  assert.equal(p.travel.badge,-1)
  assert.deepEqual(reload(p),p)
})
test('Overflow and bulk sales preserve the best items for each slot, including weak slots',()=>{
  const p=loadProfile(),t=p.travel
  drop(p,10,3,2)
  drop(p,0,0,1)
  for(let i=0;i<36;i++)drop(p,6,2,2)
  const gold=gearPrice(t.bag[0])
  drop(p,1,0,1)
  assert.equal(p.gold,gold)
  assert.ok(t.bag.some(item=>item.slot===1))
  drop(p,11,3,2)
  assert.equal(t.bag.length,36)
  assert.ok(t.bag.some(x=>x.region===11))
  assert.equal(p.gold,gold*2)
  assert.equal(outfit(p),2)
  assert.equal(outfit(p),0)
  assert.equal(gearValue(t.equipped[2]),18)
  const n=saleList(t).length
  assert.equal(n,35)
  const expected=p.gold+priceOf(saleList(t))
  assert.ok(liquidate(p))
  assert.equal(liquidate(p),false)
  assert.equal(t.bag.length,1)
  assert.equal(t.bag[0].rarity,3)
  assert.equal(p.gold,expected)
  assert.equal(handleGear(p,'0',false),false)
  assert.deepEqual(reload(p),p)
})
test('Tailoring requires travel and uncollected pieces. Upgrades are permanent and bounded',()=>{
  const p=loadProfile({gold:50000,crystals:500}),t=p.travel
  for(let k=3;k<36;k++)assert.equal(tailor(p,k),false)
  t.visited.fill(true)
  t.finale=2
  t.tide.joined=true
  t.tide.fin=2
  for(const z of origins.keys()){
    assert.equal(setBadge(p,z),false)
    const cash=p.gold
    for(let k=0;k<3;k++){
      assert.ok(tailor(p,z*3+k))
      assert.equal(tailor(p,z*3+k),false)
    }
    assert.equal(p.gold,cash-3*pricePattern(z))
    assert.equal(completed(t,z),true)
    assert.ok(setBadge(p,z))
  }
  assert.equal(totalSets(t),12)
  outfit(p)
  liquidate(p)
  assert.equal(t.badge,11)
  assert.equal(totalSets(t),12)
  const before=p.gold
  for(const slot of [0,1,2]){
    while(temper(p,slot)){}
    assert.equal(t.equipped[slot].rarity,3)
    assert.equal(temperCost(t.equipped[slot]),null)
    assert.equal(t.patterns[33+slot],4)
  }
  assert.ok(p.gold<before)
  assert.equal(setBadge(p,13),false)
  assert.deepEqual(reload(p),p)
  const b=new Battle(p)
  for(const panel of ['equipment','patterns','sewing'])assert.doesNotMatch(wardrobe(panel,b,'9'),/NaN|undefined/)
})
test('Each equipped badge changes combat or rewards. Removing it restores base rules',()=>{
  for(const z of badges.keys()){
    const p=loadProfile({level:12,travel:{patterns:Array(36).fill(1),paths:[3]}})
    const b=new Battle(p,()=>{},()=>.01)
    const h=b.hero,e=b.enemies[0]
    const max=b.mpMax,base=b.power,awake=b.awakeningTime
    b.begin()
    assert.ok(setBadge(p,z))
    assert.equal(b.badge,z)
    switch(z){
      case 0:b.reward(0,0,100);assert.equal(p.xp,112);break
      case 1:{
        const start=h.x
        b.update(.01,{x:1,y:0})
        assert.ok(h.x-start>2.7)
        break
      }
      case 2:h.hp=1;b.heal(.5);assert.equal(h.hp,1+Math.round(.6*b.hpMax));break
      case 3:assert.equal(b.mpMax,max+20);break
      case 4:assert.ok(b.cast(7));assert.equal(h.cd[7],9);break
      case 5:b.hit(e,1);assert.equal(h.energy,7);break
      case 6:b.hurt(100);assert.equal(h.hp,b.hpMax-90);break
      case 7:b.hit(e,e.max*100);assert.equal(p.gold,11);break
      case 8:e.hp=1e4;b.hit(e,100);assert.equal(e.hp,1e4-Math.round(base*185));break
      case 9:assert.equal(b.awakeningTime,awake+1.5);break
      case 10:h.hp=1;assert.ok(b.cast(5));assert.equal(h.hp,1+Math.round(.05*b.hpMax));break
      case 11:assert.ok(b.power>base);break
    }
    assert.ok(setBadge(p,z))
    assert.equal(b.badge,-1)
    assert.equal(b.mpMax,max)
    assert.equal(b.awakeningTime,awake)
    assert.equal(b.power,base)
  }
})
