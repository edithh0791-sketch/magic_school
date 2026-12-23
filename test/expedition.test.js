import test from 'node:test'
import assert from 'node:assert/strict'
import {buildWorld,home,regions,dist,regionAt,inside} from '../public/atlas.js'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition,jobs} from '../public/expedition.js'
import {seeded} from '../public/events.js'
import {learn,respec,handleGear,gearPrice,gearDrop,remainingSP} from '../public/progress.js'
import {Navigation} from '../public/navigation.js'
import {campaign} from './campaign.js'
import {insideZone,guardianMove} from '../public/patterns.js'

const world=buildWorld()
const make=(raw={})=>{
  let opened=''
  const p=loadProfile(raw)
  const b=new Battle(p,(event,info)=>{if(event==='campusMenu')opened=info},seeded(112))
  const f=new Expedition(b,world)
  f.enter()
  const at=id=>{
    const o=world.byId[id]
    assert.ok(o,id)
    Object.assign(b.hero,f.nav.nearest(o))
    return f.interact(o)
  }
  return {b,f,p,t:f.t,at,panel:()=>opened}
}
function tick(b,seconds,input={}){
  for(let i=0;i<60*seconds;i++)b.update(1/60,input)
}
test('all landmark routes are executable without crossing collision cells at varying frame steps',()=>{
  const nav=new Navigation(world)
  assert.equal(world.dens.length,324)
  assert.equal(world.roads.length,12)
  assert.equal(new Set(world.objects.map(o=>o.id)).size,world.objects.length)
  assert.equal(world.objects.filter(o=>o.kind==='box').length,36)
  assert.equal(world.objects.filter(o=>o.kind==='node').length,171)
  for(const [i,reg] of regions.entries())assert.equal(regionAt(reg),i)
  const rand=seeded(1)
  for(const dest of world.objects){
    const h={...home}
    const path=nav.path(h,dest)
    assert.ok(path.length,dest.id)
    for(const p of path){
      assert.ok(nav.sight(h,p),dest.id)
      for(let i=0;i<7600&&dist(h,p)>.00001;i++){
        const step=Math.min(dist(h,p),3+rand()*5)
        const a=Math.atan2(p.y-h.y,p.x-h.x)
        h.x+=Math.cos(a)*step
        h.y+=Math.sin(a)*step
        assert.ok(nav.free(h),dest.id)
      }
      assert.ok(dist(h,p)<.001,dest.id)
    }
    assert.ok(dist(h,dest)<90,dest.id)
  }
  for(const pond of world.ponds){
    assert.equal(nav.free(pond),false)
    assert.ok(!inside(nav.nearest(pond),pond))
  }
})
test('direct movement cancels auto navigation. Coins, herbs and chests persist across revisits',()=>{
  const {b,f,t,at,p}=make()
  f.navigate()
  tick(b,.1,{x:1,y:0})
  assert.ok(!b.destination&&!f.arrival&&!f.guide)
  at('node0-0')
  assert.equal(at('node0-0'),false)
  assert.equal(p.flowers,1)
  at('box0-0')
  const gold=p.gold
  assert.equal(at('box0-0'),false)
  const other=make(JSON.parse(JSON.stringify(p)))
  assert.equal(other.at('node0-0'),false)
  assert.equal(other.at('box0-0'),false)
  assert.equal(other.p.gold,gold)
  tick(b,66)
  assert.equal(at('node0-0'),true)
  assert.equal(at('box0-0'),false)
  assert.equal(t.harvests,2)
  assert.equal(b.state,'battle')
})
test('bells enforce sequence. The timed relay expires and cancels on travel',()=>{
  const {f,t,at}=make()
  at('way5')
  at('tower1-5')
  assert.equal(t.progress[5],0)
  for(let i=0;i<3;i++)at('tower'+i+'-5')
  assert.ok(f.available(world.byId.guard5))
  at('way6')
  at('tower0-6')
  f.before(41)
  assert.equal(t.progress[6],0)
  at('tower0-6')
  at('tower1-6')
  assert.ok(t.timer>0)
  assert.ok(f.warp(5))
  assert.equal(t.timer,0)
  assert.equal(t.progress[6],0)
  assert.equal(f.warp(8),false)
  assert.equal(f.challenge(9),false)
})
test('catch, cook and redeem a job once. Misses require another cast.',()=>{
  const {f,b,t,at}=make()
  at('way3')
  at('fish3')
  assert.equal(f.catchFish(0),false)
  assert.equal(f.catchFish(f.fishing.center),false)
  for(const z of [3,4,6]){
    at('fish'+z)
    assert.equal(f.catchFish(f.fishing.center),true)
    assert.equal(f.catchFish(f.fishing.center),false)
  }
  const old=b.power
  assert.ok(f.cook())
  assert.ok(b.power>old)
  assert.equal(t.fish,2)
  assert.equal(t.progress[3],1)
  assert.equal(f.job(1),true)
  assert.equal(f.job(1),true)
  const gold=b.profile.gold
  assert.equal(f.job(1),false)
  assert.equal(b.profile.gold,gold)
  assert.ok(t.equipped[2])
  assert.equal(jobs[1].progress(t),3)
})
test('talents and gear modify combat, respect inventory bounds, and cannot grant extra currency',()=>{
  const {p,b,t}=make({level:8})
  for(let i=0;i<5;i++)assert.ok(learn(p,0))
  assert.equal(learn(p,0),false)
  assert.equal(remainingSP(p),2)
  respec(p)
  assert.equal(remainingSP(p),7)
  const hp=b.hpMax
  gearDrop(p,1,1,b.rand,0)
  assert.ok(b.hpMax>hp)
  for(let i=0;i<36;i++)gearDrop(p,5,2,b.rand,0)
  assert.ok(handleGear(p,0,true))
  assert.equal(t.equipped[0].region,5)
  const value=gearPrice(t.bag[0])
  assert.ok(handleGear(p,0,false))
  assert.equal(p.gold,value)
  assert.equal(handleGear(p,40,false),false)
  for(let i=0;i<3;i++)gearDrop(p,4,1,b.rand,0)
  assert.equal(t.bag.length,36)
  assert.ok(p.gold>value)
})
test('overworld spells have fixed reach, recovery works without enemies, and mobs respawn',()=>{
  const {f,b,t,at}=make()
  b.hero.hp=60
  assert.equal(b.cast(3),true)
  assert.ok(b.hero.hp>60)
  const e=f.all[20]
  assert.equal(e.region,1)
  Object.assign(b.hero,e.home)
  f.activeMobs()
  b.hit(e,e.max*4)
  assert.equal(t.book[e.wild],1)
  assert.equal(e.hp,0)
  t.time=e.respawn+1
  f.activeMobs()
  assert.equal(e.hp,e.max)
  at('way0')
  b.target=e
  assert.equal(b.aim(),undefined)
  assert.equal(b.cast(1),false)
})
test('guardian patterns cover beams, rings and safe circles. Death and escape are recoverable',()=>{
  const {b,t,f,at}=make()
  assert.equal(insideZone({x:0,y:80},{x:0,y:0,kind:'beam',angle:Math.PI/2,width:50,r:400}),true)
  assert.equal(insideZone({x:0,y:80},{x:0,y:0,kind:'beam',angle:0,width:50,r:400}),false)
  const ring={x:0,y:0,kind:'ring',r:200,inner:80}
  assert.equal(insideZone({x:1,y:3},ring),false)
  assert.equal(insideZone({x:140,y:3},ring),true)
  assert.equal(insideZone({x:0,y:0},{...ring,kind:'shelter'}),false)
  const shapes=new Set()
  for(let i=1;i<=9;i++){
    const e=f.create(i===9?8:i,i===9?24:regions[i].boss,b.hero,true)
    b.zones=[]
    guardianMove(f,e);guardianMove(f,e)
    assert.ok(b.zones.length)
    b.zones.forEach(z=>{assert.ok(Number.isFinite(z.x+z.y+z.r+z.damage));shapes.add(z.kind)})
  }
  assert.equal(shapes.size,4)
  at('way1')
  t.progress[1]=1
  at('guard1')
  assert.ok(f.challenge(1))
  assert.equal(f.warp(0),false)
  Object.assign(b.hero,home)
  tick(b,.1)
  assert.ok(!f.guardian)
  b.hero.invincible=0
  b.hurt(b.hpMax+1)
  assert.equal(b.state,'lost')
  f.enter(true)
  assert.equal(b.hero.hp,b.hpMax)
  assert.equal(f.z,0)
  assert.equal(t.progress[1],1)
})
test('invalid travel data and old saves receive safe defaults',()=>{
  const {f,t}=make({travel:{x:-4,y:'<text>',hp:NaN,boxes:['box1-0','xxx','box1-0'],
    gathered:{'node0-0':'Infinity'},skills:[[5,5,5,5]],equipped:[{region:22,slot:0,rarity:2}],
    bag:[{name:'<html>'}],timer:500,progress:[0,0,2,1,4,2,1]}})
  assert.equal(f.z,0)
  assert.deepEqual(t.boxes,['box1-0'])
  assert.equal(t.bag.length,0)
  assert.equal(t.progress[6],0)
  assert.equal(t.equipped[0],null)
  assert.deepEqual(t.gathered,{})
  assert.deepEqual(t.skills[0],[0,0,0,0])
})
for(const i of [0,1,2,3,4,5])test('student '+i+' walks all eight regions, clears all exams, saves and graduates',()=>campaign(i,world))

