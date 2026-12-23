// Replay the full journey through all three volumes. Only take ordinary movement,
// guide and combat actions so new content cannot rely on artificially raised stats.
import assert from 'node:assert/strict'
import {secondBook} from './second-book.js'
import {buildWorld} from '../public/atlas.js'
import {buildNouvel} from '../public/nouvel-atlas.js'
import {gearValue,handleGear} from '../public/progress.js'
import {study} from '../public/constellation.js'
import {canReturn,schools,railChapters,marks,skyComplete} from '../public/skyways.js'
import {embark,guideLesson,signReply} from '../public/sky-battle.js'
import {loadProfile} from '../public/game.js'
import {Reader} from '../public/reader.js'
import {seeded} from '../public/events.js'

export function thirdBook(student,world,sea,log=()=>{},branch=1+student%2){
 const {p,b,f}=secondBook(student,world,sea,()=>{},branch)
 b.rand=seeded(31+student+100*branch)
 const t=p.travel,s=t.sky,reader=new Reader(p)
 const route=[0,1,3,4,6,7,9,10,12,13,15,16,18,2,5,8,11,14,17].map(i=>i===18?18:(i+student*3)%18)
 let elapsed=0
 const read=ids=>{
   if(!reader.begin(ids,'rail'))return
   let next='story'
   for(let i=0;i<120&&next==='story';i++)next=reader.needsChoice?reader.pick(branch):reader.move('forward')
   assert.equal(next,'rail')
 }
 read(railChapters(t))
 function simulate(next){
   for(let i=0;i<60*135;i++){
     if(!(i%12)){
       if(b.hero.hp<b.hpMax*.42)b.cast(6)
       if(student===1||b.hero.hp<b.hpMax*.68)b.cast(3)
       for(const skill of [4,7,8,1,2])b.cast(skill)
       const lock=b.enemies[0]?.lock
       if(lock?.kind===1&&Math.hypot(b.hero.x-lock.spots[0].x,b.hero.y-lock.spots[0].y)<60)b.cast(5)
       else if((!b.enemies.length&&b.wave===1)||lock)guideLesson(b)
     }
     b.update(1/60,{fire:true,x:0,y:0})
     if(b.state===next)return
     if(b.state==='lost')break
   }
   const {wave,state,sky,hero}=b
   assert.fail('Failed journey '+JSON.stringify({state,wave,student,branch,level:p.level,wand:p.wand,potions:p.potions,hp:hero.hp,remaining:b.enemies.map(e=>e.hp),school:sky.id,progress:sky.lesson.progress,time:sky.elapsed}))
 }
 const solved=[]
 b.notify=(type,message)=>{
   if(type==='hint'&&message.endsWith('해제! 각성 [F] 준비 완료'))solved.push(message)
   if(type==='hint'&&message.includes('실패'))log('miss',student,branch,b.sky.id,message)
 }
 assert.equal(embark(b,18),false)
 for(const id of route){
    read([id===18?106:id+68])
    while(b.buy('wand')){}
    while(p.potions<8&&b.buy('potion')){}
    for(const i of [0,1,3,4,5,2])while(study(p,i)){}
    t.bag.forEach((piece,i)=>{if(gearValue(piece)>gearValue(t.equipped[piece.slot]))handleGear(p,i,true)})
    const line=schools[id].line
    if(line<6&&marks(s,line)>=2)s.line=line
    const first=t.tide.pearls
    assert.ok(embark(b,id))
    simulate('railChoice')
    assert.equal(signReply(b,b.hero.hp/b.hpMax<.7?1:branch),true)
    simulate('railVictory')
    elapsed+=b.sky.elapsed
    assert.ok(s.stamps[id])
    assert.equal(t.tide.pearls,first+(id===18?9:3))
    log(student,branch,id,p.level,Math.round(b.sky.elapsed),Math.round(100*b.hero.hp/b.hpMax))
    f.enter()
    read(railChapters(t))
    assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
    assert.equal(canReturn(s),s.order.length>=12)
    assert.equal(t.chapters.includes(109),s.order.length===18)
    if(id===18){
       assert.equal(s.order.length,12)
       assert.equal(s.answer,branch)
       assert.ok(t.chapters.includes(108))
    }
 }
 assert.ok(skyComplete(s))
 assert.equal(t.chapters.filter(id=>id>=67).length,43)
 assert.equal(solved.length,21,'Expected a counter for every seal on the route')
 log('final',student,branch,p.level,Math.round(elapsed),solved.length)
 return {p,b,f}
}
if(process.argv[1]?.endsWith('/third-book.js')){
 const world=buildWorld(),sea=buildNouvel()
 for(const branch of [1,2])for(let i=0;i<6;i++)thirdBook(i,world,sea,console.log,branch)
}
