import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile,students} from '../public/game.js'
import {promote,discipline,paths} from '../public/classes.js'
import {signatures} from '../public/techniques.js'
import {contextOf,promptFor} from '../server/director.js'
const reload=p=>loadProfile(JSON.parse(JSON.stringify(p)))
const dummy=b=>{
  const target=Object.assign(b.enemies[0],{x:b.hero.x+82,y:b.hero.y,hp:1000000,max:1000000,damage:0,cd:150,speed:0,boss:true})
  b.enemies=[target]
  return target
}
const elapse=(b,s)=>{for(let i=0;i<60*s;i++)b.update(1/60,{fire:false,x:0,y:0})}
const spellsInFlight=b=>[...b.zones,...b.projectiles,...b.devices,...b.fx].map(item=>item.form).filter(Boolean)
test('All 24 career techniques have their own combat visual and do not alter save records',()=>{
  assert.equal(new Set(signatures.flat()).size,24)
  for(const [student,forms] of signatures.entries()){
    const p=loadProfile({level:20,student}),b=new Battle(p)
    for(const branch of [1,2]){
      b.start(0)
      dummy(b)
      promote(p,branch)
      p.travel.training[student]=3
      promote(p,branch+2)
      const before=JSON.stringify(p)
      for(const i of [7,8]){
        assert.ok(b.cast(i))
        assert.ok(spellsInFlight(b).includes(forms[2*(branch-1)+i-7]),b.title)
      }
      assert.equal(JSON.stringify(p),before)
      elapse(b,10)
      assert.deepEqual(spellsInFlight(b),[])
    }
  }
})
for(const [student,s] of students.entries()){
  for(const [index,job] of paths[student].entries()){
    test(s.name+' · '+job.name+' → '+job.master+' · promotion, training and both live skills',()=>{
      const branch=index+1,p=loadProfile({student,level:4})
      const b=new Battle(p,()=>{},()=>.93),e=dummy(b)
      assert.equal(promote(p,branch),false)
      assert.equal(b.skill(7),undefined)
      assert.equal(b.cast(7),false)
      b.reward(0,0,160)
      assert.equal(p.level,5)
      assert.ok(promote(p,branch))
      assert.equal(discipline(p),job)
      assert.equal(b.title,job.name)
      assert.equal(b.skill(7),job.c)
      assert.equal(b.cast(8),false)
      assert.equal(promote(p,branch+2),false)
      b.hero.mp=10
      assert.equal(b.cast(7),false)
      assert.equal(p.travel.training[student],0)
      b.hero.mp=b.mpMax
      for(let i=1;i<=3;i++){
        const before=e.hp
        assert.equal(b.cast(7),true)
        assert.equal(b.cast(7),false)
        assert.ok(b.hero.cd[7]>0)
        assert.equal(p.travel.training[student],i)
        assert.ok(promptFor(contextOf(b.context())).includes(job.c.name))
        elapse(b,10.2)
        assert.ok(e.hp<before,job.c.name)
        assert.ok(Number.isFinite(e.hp)&&Number.isFinite(b.hero.hp))
      }
      assert.equal(promote(p,branch+2),false)
      p.level=12
      assert.equal(promote(p,branch===1?4:3),false)
      assert.ok(promote(p,branch+2))
      assert.equal(b.title,job.master)
      assert.equal(b.skill(8),job.x)
      const before=e.hp
      b.hero.hp=180
      assert.ok(b.cast(8))
      assert.equal(b.cast(8),false)
      if(job.x.heal)assert.ok(b.hero.hp>180)
      if(job.x.guard)assert.ok(b.hero.invincible>=job.x.guard)
      if(job.x.mana)assert.equal(b.hero.mp,b.mpMax)
      const prompt=promptFor(contextOf(b.context()))
      for(const part of [s.name,job.master,job.x.name])assert.ok(prompt.includes(part))
      elapse(b,9.5)
      assert.ok(e.hp<before,job.x.name)
      assert.equal(b.devices.length,0)
      assert.deepEqual(reload(p),p)
      assert.ok(promote(p,branch===1?2:1))
      assert.equal(b.skill(8),undefined)
      assert.equal(p.travel.training[student],0)
    })
  }
}
test('Defensive and melee class techniques cannot be trained out of range or without a target',()=>{
  const p=loadProfile({student:1,level:12})
  const b=new Battle(p)
  assert.ok(promote(p,1))
  b.enemies=[{hp:1,x:b.hero.x+480,y:b.hero.y,size:85}]
  assert.equal(b.cast(7),false)
  b.enemies=[]
  assert.equal(b.cast(7),false)
  assert.equal(b.hero.mp,b.mpMax)
  assert.equal(b.hero.cd[7],0)
  assert.equal(p.travel.training[1],0)
})
test('Class, current skill and level must agree in the battle context',()=>{
  const b=new Battle(loadProfile({level:12,student:5}))
  const ctx=b.context()
  for(const bad of [{path:3,level:5},{path:1,spell:8},{path:5},{path:'1'},{spell:6},{spell:7}]){
    assert.equal(contextOf({...ctx,...bad}),null)
  }
})
