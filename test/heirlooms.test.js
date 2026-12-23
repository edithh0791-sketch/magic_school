import test from 'node:test'
import assert from 'node:assert/strict'
import {memories,attuned,trackMemory,rivalBattle,trialInfo,trialFactor} from '../public/heirlooms.js'
import {Battle,loadProfile,students} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {buildWorld,dist,regionAt} from '../public/atlas.js'
import {promote} from '../public/classes.js'
import {Reader,scenesFor} from '../public/reader.js'
import {seeded} from '../public/events.js'
const world=buildWorld()
for(const [student,s] of students.entries()){
  test(s.name+' can learn a personal technique and keep a unique heirloom without repeated rewards',()=>{
    const p=loadProfile({student,level:5,wand:3})
    const panels=[],reader=new Reader(p)
    const b=new Battle(p,(type,info)=>{
      if(type==='campusMenu'){
        panels.push(info)
        const chapters=scenesFor(info,b,f)
        if(chapters.length){
          reader.begin(chapters,info)
          while(reader.move('skip')==='story'){}
        }
      }
    },seeded(424+student))
    const f=new Expedition(b,world),t=f.t,q=memories[student]
    f.enter()
    assert.equal(trackMemory(f),false)
    assert.ok(promote(p,1))
    assert.ok(trackMemory(f))
    const site=f.objective().target
    assert.equal(site.kind,'memory')
    assert.equal(regionAt(site),q.region)
    assert.equal(t.memories[student],1)
    assert.ok(!rivalBattle(f))
    f.navigate()
    for(let i=0;i<6000&&b.destination;i++)b.update(1/60,{})
    assert.ok(dist(b.hero,site)<150)
    assert.equal(t.memories[student],2)
    assert.ok(rivalBattle(f))
    assert.ok(!f.available(site))
    const enemy=f.guardian
    assert.equal(enemy.name,q.boss)
    assert.ok(trialFactor(enemy)<1)
    assert.match(trialInfo(enemy),/0 \/ /)
    let chain=false
    for(let i=0;i<5800&&f.guardian;i++){
      if(student===1&&enemy.spell&&enemy.spell.life<.16)b.cast(3)
      if(student===3&&i%12===0)b.cast(3)
      b.cast(0)
      if(i%9===0){
        b.cast(1)
        b.cast(2)
        if(student===4||student!==1&&b.hero.hp<b.hpMax*.7)b.cast(3)
        if(b.hero.hp<b.hpMax*.4)b.cast(6)
        b.cast(7)
        if(enemy.progress===q.goal){
          assert.equal(trialFactor(enemy),1.45)
          chain=true
          b.cast(4)
        }
      }
      b.update(1/60,{})
      assert.notEqual(b.state,'lost',q.boss+' hp '+enemy.hp)
    }
    assert.equal(chain,true,q.hint)
    assert.equal(f.guardian,null)
    assert.deepEqual(panels,['memory','trial','heirloom'])
    assert.equal(attuned(p),true)
    assert.equal(t.followMemory,false)
    assert.equal(trackMemory(f),false)
    assert.deepEqual(t.chapters,[26+student*3,27+student*3,28+student*3])
    assert.ok(attuned(loadProfile(JSON.parse(JSON.stringify(p)))))
    Object.assign(b.hero,f.nav.nearest(site))
    const gold=p.gold
    assert.ok(rivalBattle(f))
    b.hit(f.guardian,999999)
    assert.ok(p.gold-gold<200)
    assert.deepEqual(t.seals,Array(9).fill(false))
    assert.ok(!t.book.some(Boolean))
  })
}
