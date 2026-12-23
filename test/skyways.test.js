import assert from 'node:assert/strict'
import test from 'node:test'
import {loadProfile,Battle} from '../public/game.js'
import {skyData,canReturn,recordReply,marks,lines,skyComplete,activeLine,nextStop,railChapters,schools} from '../public/skyways.js'
import {embark,guideLesson,signReply,lessonTarget} from '../public/sky-battle.js'
import {buildWorld} from '../public/atlas.js'
import {buildNouvel} from '../public/nouvel-atlas.js'
import {episode} from '../public/chronicle.js'
import {Reader} from '../public/reader.js'
import {pattern} from '../public/sky-patterns.js'
import {thirdBook} from './third-book.js'

const base=()=>loadProfile({level:35,travel:{finale:2,tide:{fin:2},chapters:[67]}})
const reload=p=>loadProfile(JSON.parse(JSON.stringify(p)))

test('An invitation needs volume two, the post office needs two different replies per route',()=>{
 const b=new Battle(loadProfile())
 assert.equal(embark(b,0),false)
 const t=base().travel,s=t.sky
 assert.equal(nextStop(s),0)
 for(let i=0;i<12;i++){
   recordReply(t,i,1,111)
   recordReply(t,i,2,222)
   assert.equal(s.stamps[i],1)
   assert.equal(s.wins[i],2)
   assert.equal(s.times[i],111)
 }
 assert.equal(canReturn(s),false)
 assert.equal(nextStop(s),12)
 for(const i of [12,13,15,16])recordReply(t,i,2,401)
 assert.equal(marks(s,5),2)
 assert.ok(canReturn(s))
 assert.equal(nextStop(s),18)
 recordReply(t,18,2,11)
 assert.equal(nextStop(s),14)
 assert.equal(skyComplete(s),false)
 for(const i of [14,17])recordReply(t,i,2,33)
 assert.equal(nextStop(s),-1)
 assert.deepEqual(skyData({...s,order:[...s.order,999,'1',14,null]}),s)
 assert.equal(s.order.length,18)
})

test('Repeated encounters preserve the original reply, the first passenger and the bookmarks on either shore',()=>{
 for(const active of [false,true]){
   const p=base(),t=p.travel
   t.tide.active=active
   const reader=new Reader(p)
   for(let i=17;i>=0;i--){
     const before=episode(p,i+86).pages[1].text
     recordReply(t,i,2,152)
     const first=episode(p,i+86).pages[1].text
     assert.notEqual(first,before)
     recordReply(t,i,1,79)
     assert.equal(episode(p,i+86).pages[1].text,first)
     assert.equal(t.sky.times[i],79)
   }
   assert.match(episode(p,104).pages[0].text,/모래시계 학교/)
   t.chapters.push(...railChapters(t),106)
   recordReply(t,18,1,13)
   assert.deepEqual(railChapters(t),[107,108,109])
   assert.ok(reader.begin(railChapters(t),'railResult'))
   reader.move('skip')
   assert.ok(reader.needsChoice)
   const q=reload(p),again=new Reader(q)
   assert.ok(again.resume())
   assert.ok(again.needsChoice)
   assert.equal(again.pick(1),'story')
   assert.equal(again.move('skip'),'story')
   assert.equal(again.id,108)
   assert.equal(again.move('skip'),'story')
   assert.equal(again.id,109)
   assert.equal(again.move('skip'),'railResult')
   assert.equal(q.travel.sky.answer,1)
   assert.ok(skyComplete(q.travel.sky))
   assert.deepEqual(railChapters(q.travel),[])
 }
})

test('A mastered line enhances F and only one line may be used in battle',()=>{
 for(const i of lines.keys()){
   const p=base(),t=p.travel
   recordReply(t,i*3,1,45)
   assert.equal(activeLine(t),null)
   recordReply(t,i*3+1,1,55)
   assert.equal(activeLine(t),lines[i])
   recordReply(t,i*3+2,1,66)
   const b=new Battle(reload(p)),h=b.hero
   h.hp=30
   h.mp=10
   h.cd[8]=10
   h.energy=100
   const normal=b.awakeningTime
   assert.ok(b.cast(4))
   switch(i){
     case 0:assert.equal(h.hp,30+Math.round(b.hpMax*.36));assert.equal(h.invincible,3.6);break
     case 1:assert.equal(h.mp,b.mpMax);assert.ok(b.enemies.some(e=>e.freeze===3));break
     case 2:assert.equal(h.cd[8],0);break
     case 3:assert.equal(b.zones.length,10);break
     case 4:assert.equal(h.fury,10);assert.equal(h.haste,10);break
     case 5:assert.equal(h.energy,32);assert.equal(h.awake,normal+3);break
   }
 }
})

test('All schools have a playable local objective and a telegraphed signature attack',()=>{
 const attacks=new Set()
 for(const {id,attack} of schools){
    const b=new Battle(base()),t=b.profile.travel
    t.difficulty=2
    if(id===18)for(let k=0;k<18;k++)recordReply(t,k,2,10)
    assert.ok(embark(b,id))
    assert.equal(b.event,null)
    assert.ok(lessonTarget(b))
    assert.ok(guideLesson(b))
    assert.equal(signReply(b,1),false)
    b.state='railChoice'
    assert.equal(signReply(b,3),false)
    assert.ok(signReply(b,1))
    assert.equal(b.wave,2)
    const e=b.enemies[0]
    assert.equal(e.cup.id,27+id)
    for(let j=0;j<3;j++){
      b.zones=[]
      e.phase=j>0
      pattern(b,e)
      assert.ok(b.zones.length>0)
      for(const z of b.zones){
        assert.ok(['beam','lava','ring','shelter'].includes(z.kind))
        assert.ok(z.life>0&&z.life===z.max&&z.damage>0&&z.r>0)
        assert.ok(Number.isFinite(z.x+z.y))
      }
    }
    attacks.add(attack)
 }
 assert.equal(attacks.size,19)
})

test('Even a single devastating blow must release a seal and the enemy recovers if time runs out',()=>{
 const b=new Battle(base())
 embark(b,0)
 b.state='railChoice'
 signReply(b,2)
 b.begin()
 const e=b.enemies[0]
 b.hit(e,1e9)
 assert.ok(e.lock&&e.hp>0)
 const hp=e.hp
 b.hit(e,1e9)
 assert.equal(e.hp,hp)
 for(let i=0;i<530;i++)b.update(1/60,{})
 assert.equal(e.lock,null)
 assert.ok(b.hero.hp<b.hpMax)
 b.hit(e,1e9)
 assert.equal(e.hp,0)
})

test('All six seals can be countered through the complete three-volume journey',()=>{
 const world=buildWorld(),sea=buildNouvel()
 for(const i of [0,3])thirdBook(i,world,sea)
})
