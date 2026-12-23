import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {buildWorld,dist} from '../public/atlas.js'
import {buildNouvel} from '../public/nouvel-atlas.js'
import {Nouvel,swapRealm} from '../public/nouvel.js'
import {bondLevel,couriers,interval,stampGame,pressStamp} from '../public/couriers.js'
import {seeded} from '../public/events.js'
const surface=buildWorld(),sea=buildNouvel()
function setup(submerged=false,seed=20){
  let menu
  const p=loadProfile({student:2,level:22,wand:10,travel:{mail:{seed},finale:2,enrolled:true,
    paths:[0,0,3],tide:{active:submerged,joined:true}}})
  const b=new Battle(p,(action,info)=>{
    if(action==='campusMenu')menu=info
  },seeded(seed))
  const f=submerged?new Nouvel(b,sea):new Expedition(b,surface)
  f.enter()
  const m=f.mail
  const walk=()=>{
    for(let k=0;b.destination&&k<3300;k++)b.update(1/60,{})
    assert.equal(b.destination,null,'failed to walk')
    assert.notEqual(b.state,'lost')
  }
  const open=o=>{
    Object.assign(b.hero,{x:o.x,y:o.y})
    assert.ok(f.interact(o))
    assert.equal(menu,'postcard')
    assert.ok(m.begin(o.letterId))
  }
  return {p,f,t:f.t,m,b,walk,open,menu:()=>menu}
}
test('Every post has walkable routes, generous relay timing, and no duplicate visitors in a shift',()=>{
  for(const submerged of [false,true]){
    const {m,f,t}=setup(submerged)
    const visitors=new Set()
    for(let k=0;k<4;k++){
      t.time=k*interval
      m.refresh()
      assert.equal(m.hosts.length,3)
      assert.equal(new Set(m.table.map(x=>x.region)).size,3)
      for(const o of m.hosts)visitors.add(o.guest)
    }
    assert.equal(visitors.size,12)
    for(let z=1;z<=8;z++){
      const points=m.sites(z)
      assert.equal(points.length,10)
      for(const [i,from] of points.entries()){
        let at=from,n=0
        for(let k=1;k<=4;k++){
          const before=at
          for(const next of f.nav.path(at,points[(i+3*k)%10])){n+=dist(at,next);at=next}
          assert.ok(dist(before,at)>175)
        }
        assert.ok(n/271<26)
      }
    }
  }
})
test('An accepted letter survives travel, changing shifts, interruption, save and reload. Declining removes it',()=>{
  const {b,m,t,p,f,open}=setup()
  const initial=m.hosts[0]
  assert.equal(initial.letterId,0)
  open(initial)
  assert.equal(m.step,1)
  assert.equal(m.select(1),false)
  const dest=m.target
  t.time=interval*11+4
  m.refresh()
  assert.deepEqual(dest,m.target)
  assert.equal(m.current.id,0)
  f.checkpoint()
  const restored=loadProfile(JSON.parse(JSON.stringify(p)))
  assert.deepEqual(restored,p)
  const g=new Expedition(new Battle(restored),surface)
  g.enter()
  assert.equal(g.mail.current.id,0)
  assert.equal(g.mail.step,0)
  assert.deepEqual(g.mail.target,initial)
  const next=swapRealm(f,true,sea)
  next.enter()
  assert.equal(b.field,next)
  assert.equal(next.mail.local,false)
  assert.equal(next.mail.select(next.mail.hosts[0].letterId),false)
  assert.equal(m.select(0),false)
  assert.ok(next.mail.cancel())
  assert.equal(t.mail.accepted,null)
  assert.equal(next.mail.cancel(),false)
})
test('The stamp table has winnable opening moves, rejects illegal marks and permits retries',()=>{
  for(let i=0;i<6;i++){
    const game=stampGame(i)
    assert.equal(pressStamp(game,4),false)
    while(!game.won){
      const best=(game.target-game.count)%4
      assert.ok(best>0)
      pressStamp(game,best)
    }
    assert.equal(game.count,game.target)
    assert.equal(pressStamp(game,1),false)
    const loss=stampGame(i)
    pressStamp(loss,loss.target%4===1?2:1)
    for(let k=0;k<6&&!loss.lost;k++)pressStamp(loss,1)
    assert.ok(loss.lost)
  }
})
for(const ocean of [false,true])for(let kind=0;kind<4;kind++){
  test((ocean?'Nouvel':'Astel')+' courier errand '+kind+' completes with normal skills, rewards once and unlocks a new follower',()=>{
    const {f,m,b,t,p,open,walk,menu}=setup(ocean,20+(kind+4-Number(ocean))%4)
    const x=m.table[0]
    assert.equal(x.kind,kind)
    open(m.hosts[0])
    const active=m.current
    if(!kind){
      walk()
      assert.equal(menu(),'recipient')
      assert.ok(m.handOver(1))
      assert.equal(m.handOver(2),false)
    }else if(kind===1){
      assert.ok(m.elapsed)
      m.before(80)
      assert.equal(m.step,0)
      assert.ok(m.begin(active.id))
      for(let i=0;i<5&&m.current;i++){
        if(!b.destination)assert.ok(f.navigate())
        walk()
      }
    }else if(kind===2){
      assert.equal(f.guardian.courier,x.guest)
      assert.equal(m.cancel(),false)
      for(let i=0;i<3600&&f.guardian;i++){
        if(i%20===0)for(const key of [7,8,4,1,2])b.cast(key)
        b.update(1/60,{fire:true})
      }
      assert.equal(f.guardian,null)
      assert.ok(!t.trophies.some(v=>v.rank))
      assert.ok(!t.seals.some(Boolean))
      assert.ok(!t.tide.stamps.some(Boolean))
    }else{
      while(m.game)m.play((m.game.target-m.game.count)%4)
    }
    assert.equal(menu(),'posted')
    assert.equal(m.finish(),false)
    assert.equal(m.select(x.id),false)
    assert.equal(t.mail.bonds[x.guest],1)
    assert.equal(m.data.accepted,null)
    assert.equal(m.befriend((x.guest+1)%12),false)
    assert.ok(m.befriend(x.guest))
    assert.equal(b.pet.courier,x.guest)
    assert.equal(b.pet.event.element,couriers[x.guest].element)
    assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
    const e=f.create(1,0,{x:b.hero.x+113,y:b.hero.y})
    e.alert=true
    b.enemies=[e]
    b.target=e
    b.pet.cd=0
    b.petStep(.1)
    const base=b.projectiles.at(-1).damage
    assert.equal(b.pet.cd,4)
    t.mail.bonds[x.guest]=6
    b.petStep(5)
    assert.equal(bondLevel(6),3)
    assert.ok(b.projectiles.at(-1).damage>base)
    assert.ok(b.pet.cd<3)
    assert.ok(m.befriend(x.guest))
    assert.equal(b.pet,null)
  })
}
