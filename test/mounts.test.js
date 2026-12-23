import assert from 'node:assert/strict'
import test from 'node:test'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {Nouvel} from '../public/nouvel.js'
import {ride,riding,dismount,stableData,activeMount,mounts,rideSpeed,ridingStep,trust,chargeAt} from '../public/mounts.js'

const allOpen=t=>{
  t.enrolled=true
  t.memories[1]=3
  t.seals.fill(true,1)
  t.exams.fill(true)
  t.tide.stamps.fill(true,1)
  t.sky.answer=2
}
const scenario=(World=Expedition)=>{
  const b=new Battle(loadProfile(),()=>{},()=>.81)
  const f=new World(b)
  f.enter()
  return {b,f,t:f.t,h:b.hero}
}
test('A first mount joins on enrollment. Later appearances depend on specific story milestones',()=>{
  const {f,t,b}=scenario()
  assert.equal(activeMount(t),-1)
  assert.equal(ride(f),false)
  f.enroll()
  assert.equal(activeMount(t),0)
  for(const i of [-1,1,2,3,4,5,999,{},NaN])assert.equal(ride(f,i),false)
  assert.ok(ride(f))
  assert.ok(riding(f))
  assert.equal(f.speed,354*1.7)
  assert.ok(ride(f))
  assert.equal(riding(f),false)
  assert.deepEqual(stableData({selected:'5',mileage:[NaN,'3',-1,2e15]}),stableData())
  allOpen(t)
  for(let i=0;i<mounts.length;i++){
    assert.ok(ride(f,i))
    assert.equal(f.ride,i)
    assert.equal(activeMount(t),i)
    assert.equal(f.charge,0)
  }
  const p=loadProfile(JSON.parse(JSON.stringify(b.profile)))
  assert.equal(activeMount(p.travel),5)
  b.start(0)
  assert.equal(ride(f,1),false)
})
test('Only travelled ground advances trust, in both realms. Sprinting stays mounted, casting dismounts',()=>{
 for(const World of [Expedition,Nouvel]){
  const {b,f,t,h}=scenario(World)
  allOpen(t)
  f.all=[]
  assert.ok(ride(f,3))
  ridingStep(f,{x:h.x-7531,y:h.y})
  assert.equal(f.charge,0)
  f.warp(0)
  assert.equal(t.stable.mileage[3],0)
  const move={x:-1,y:0,fire:false}
  assert.ok(b.cast(5,move))
  for(let j=0;j<36;j++)b.update(1/60,move)
  assert.equal(f.ride,3)
  assert.ok(t.stable.mileage[3]>220)
  for(let j=0;j<680;j++)ridingStep(f,{x:h.x-50,y:h.y})
  assert.equal(trust(t,3),5)
  assert.equal(rideSpeed(t,3),2.1)
  assert.equal(trust(t,1),1)
  assert.equal(f.charge,chargeAt)
  assert.equal(b.cast(1),false)
  assert.equal(f.ride,3)
  const foe=f.create(1,0,{x:h.x-101,y:h.y})
  f.all=[foe]
  f.activeMobs()
  f.truce=0
  assert.equal(f.wake(foe,.1),false)
  assert.equal(foe.alert,false)
  assert.ok(b.cast(0))
  assert.equal(f.ride,-1)
  assert.equal(f.charge,0)
  assert.ok(h.invincible>=3)
  f.provoke(foe)
  assert.equal(ride(f,3),false)
  assert.equal(trust(loadProfile(b.profile).travel,3),5)
 }
})
test('Combat consumes a charged mount gift once. Manual dismount and short rides grant nothing',()=>{
 const {b,f,t,h}=scenario()
 allOpen(t)
 for(const i of mounts.keys()){
   const reset=()=>{
     h.cd[1]=4;h.cd[2]=6;h.energy=0;h.fury=0;h.invincible=0
     h.mp=h.hp=10
   }
   const buffed=()=>[h.cd[1]===0&&h.cd[2]===0,h.hp>10,h.fury===6,h.invincible>=3,h.mp===b.mpMax,h.energy===45]
   reset()
   ride(f,i)
   f.charge=chargeAt-1
   assert.ok(dismount(f,true))
   assert.ok(!buffed().some(Boolean))
   ride(f,i)
   f.charge=chargeAt
   assert.ok(dismount(f))
   assert.ok(!buffed().some(Boolean))
   ride(f,i)
   f.charge=chargeAt
   assert.ok(dismount(f,true))
   assert.ok(buffed()[i])
   assert.equal(buffed().filter(Boolean).length,1)
   assert.equal(dismount(f,true),false)
 }
})
