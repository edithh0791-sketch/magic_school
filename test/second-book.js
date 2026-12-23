// Real routes, normal attacks and player-facing progression. Do not move the actor
// or defeat enemies directly here, so a broken objective or an unreachable site fails.
import assert from 'node:assert/strict'
import { campaign } from './campaign.js'
import { loadProfile } from '../public/game.js'
import { buildWorld, dist } from '../public/atlas.js'
import { buildNouvel, districts } from '../public/nouvel-atlas.js'
import { swapRealm } from '../public/nouvel.js'
import { startSong, targetTime, advanceSong } from '../public/tidal-games.js'
import { promote } from '../public/classes.js'
import { engrave, study } from '../public/constellation.js'
import { decide } from '../public/chronicle.js'
import { Reader, scenesFor } from '../public/reader.js'
import { gearValue, handleGear } from '../public/progress.js'

export function secondBook(student, world, sea, log=()=>{}, branch=1+student%2) {
  const {p,f:surface,b}=campaign(student,world)
  const t=p.travel,s=t.tide,reader=new Reader(p)
  for(const [i,v] of [1,2,1,3].entries())assert.ok(decide(t,i,v))
  assert.ok(promote(p,branch))
  let menu, f=surface
  const start=t.time
  b.notify=(e,info)=>{
    if(e==='campusMenu')menu=info
    if(e==='lost')throw new Error('Lost: '+JSON.stringify({student,step:f.objective().title,level:p.level,wand:p.wand,time:t.time,hp:b.hero.hp}))
  }
  const read=kind=>{
    const chapters=scenesFor(kind,b,f)
    if(!reader.begin(chapters,kind))return
    let action='story'
    for(let i=0;i<60&&action==='story';i++)action=reader.needsChoice?reader.pick(branch):reader.move('next')
    assert.equal(action,kind)
  }
  function prepare(){
    while(b.buy('wand')){}
    if(p.potions<5)b.buy('potion')
    if(t.training[student]===3&&t.paths[student]<3)assert.ok(promote(p,branch+2))
    for(const i of [0,1,3,4])while(study(p,i)){}
    t.bag.forEach((x,i)=>{if(gearValue(x)>gearValue(t.equipped[x.slot]))handleGear(p,i,true)})
  }
  function play(battle=false,until=()=>!b.destination,ticks=7200){
    for(let i=0;i<ticks;i++){
      if(!(i%12)){
        if(b.hero.hp<b.hpMax*.38)b.cast(6)
        if(student===1&&battle||b.hero.hp<b.hpMax*.63)b.cast(3)
        if(battle)for(const skill of [4,7,8,1,2])b.cast(skill)
      }
      b.update(1/60,{fire:battle,x:0,y:0})
      if(until())return
    }
    throw new Error('Timed out: '+JSON.stringify({student,where:f.objective().title,h:b.hero.x,y:b.hero.y,enemies:b.enemies.map(e=>[e.name,e.hp,Math.round(dist(e,b.hero))]),dest:b.destination,menu}))
  }
  function guide(){
    menu=null
    assert.ok(f.navigate())
    play()
    prepare()
    if(menu)read(menu)
    return menu
  }
  assert.equal(guide(),'ferry')
  f=swapRealm(f,true,sea)
  f.enter()
  assert.equal(guide(),'arrival')
  s.joined=true
  for(let z=1;z<=8;z++){
    assert.equal(guide(),'district')
    assert.equal(s.tracking,z)
    for(let i=0;i<districts[z].goal;i++){
      const interaction=guide()
      if(interaction==='tideGame'){
        const a=f.running
        if(z===4){
          startSong(a)
          for(const key of [0,2,1,3,2,2,1,0,1,3,2,0]){
            advanceSong(a,targetTime(a,a.index)-a.clock)
            f.movePuzzle(key)
          }
          assert.equal(a.score,12)
        }else for(const key of z===3?[0,1,2,3]:[9,13,14,1])f.movePuzzle(key)
        assert.equal(a.done,true)
      }else if(f.siege)play(true,()=>!f.siege)
      assert.equal(s.steps[z],i+1,'No progress in '+districts[z].name+' at '+i)
    }
    assert.equal(guide(),'ward')
    assert.ok(f.challenge(z))
    const seconds=t.time
    play(true,()=>menu==='stamp')
    read('stamp')
    log(student,branch,districts[z].name,p.level,b.job??'',Math.round(t.time-seconds)+'s',Math.round(100*b.hero.hp/b.hpMax)+'%',b.kills)
    assert.ok(s.stamps[z])
    prepare()
    f.checkpoint()
    assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
  }
  assert.ok(f.canFinish)
  assert.ok(f.warp(0))
  assert.ok(engrave(p,1))
  assert.ok(engrave(p,2))
  assert.equal(guide(),'chronometer')
  assert.ok(f.challenge(9))
  const seconds=t.time
  play(true,()=>menu==='tideVictory')
  read('tideVictory')
  assert.equal(s.fin,1)
  assert.equal(s.victories,1)
  assert.equal(guide(),'tideEnd')
  assert.equal(s.fin,2)
  assert.deepEqual(s.choices,[branch,branch,branch])
  assert.equal(t.paths[student],branch+2)
  assert.equal(t.chapters.filter(i=>i>=44).length,23)
  log('ending',student,branch,p.level,Math.round(t.time-seconds)+'s',Math.round(t.time-start)+'s total')
  f=swapRealm(f,false,world)
  f.enter()
  assert.equal(s.active,false)
  assert.equal(f.z,0)
  assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
  return {p,b,f}
}
if(process.argv[1]?.endsWith('/second-book.js')){
  const world=buildWorld(),sea=buildNouvel()
  for(const branch of [1,2])for(let i=0;i<6;i++)secondBook(i,world,sea,console.log,branch)
}
