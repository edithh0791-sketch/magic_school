// Follow the in-game quest guide, walk the entire critical path and fight with normal skills.
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {localEvent,seeded} from '../public/events.js'
import {learn,remainingSP} from '../public/progress.js'
import {dist} from '../public/atlas.js'
export function campaign(student,world,log=()=>{}){
  let menu
  const p=loadProfile({student})
  const b=new Battle(p,(e,info)=>{
    if(e==='campusMenu')menu=info
    if(e==='lost')throw new Error('Lost: '+JSON.stringify({student,step:f.objective().title,stage:b.stage,level:p.level,wand:p.wand,time:b.time,hp:b.hero.hp}))
  },seeded(512+student))
  const f=new Expedition(b,world),t=p.travel
  f.enter()
  let frames=0
  function play(fire=false,until=()=>!b.destination,ticks=5400){
    for(let i=0;i<ticks;i++){
      const moving=fire&&f.guardian&&f.guardian.final&&i%230<100
      const input={fire,x:moving?(Math.floor(i/230)%2?1:-1):0,y:0}
      if(i%13===0){
        if(b.hero.hp<b.hpMax*.38)b.cast(6)
        if(student===1&&fire||b.hero.hp<b.hpMax*.64)b.cast(3)
        if(fire){
          b.cast(4)
          b.cast(1)
          b.cast(2)
        }
      }
      b.update(1/60,input)
      frames++
      if(until())return
    }
    throw new Error(JSON.stringify({where:f.objective().title,h:b.hero.x,y:b.hero.y,dest:b.destination,path:f.route,menu}))
  }
  function level(){
    while(b.buy('wand')){}
    for(let i=0;i<4;i++)while(learn(p,i)){}
    assert.ok(!remainingSP(p)||b.rank.every(k=>k===5))
    if(p.potions<4)b.buy('potion')
  }
  const guide=()=>{
    menu=null
    const q=f.objective()
    assert.ok(q.target,q.title)
    log('walk',q.title,q.target.id??q.target.name,Math.round(dist(b.hero,q.target)))
    f.navigate()
    if(q.target.wild!=null)play(false,()=>dist(q.target,b.hero)<220||!f.arrival)
    else play()
    level()
    return menu
  }
  assert.equal(guide(),'prologue')
  f.enroll()
  for(let z=1;z<=8;z++){
    assert.equal(guide(),'chapter')
    assert.equal(t.tracking,z)
    for(let i=0;i<12;i++){
      const name=guide()
      if(name==='fishing'){
        assert.equal(f.catchFish(f.fishing.center),true)
        assert.equal(f.catchFish(f.fishing.center),false)
      }
      if(name==='challenge')break
      if(z===7&&t.progress[7]<5){
        const before=t.progress[7]
        play(true,()=>t.progress[7]>before)
      }
    }
    assert.equal(menu,'challenge')
    assert.ok(f.challenge(z))
    const start=b.time
    play(true,()=>menu==='seal')
    log('boss',z,p.level,Math.round(b.time-start),Math.round(b.hero.hp/b.hpMax*100)+'% hp',b.kills+' kills')
    assert.equal(t.seals[z],true)
    level()
  }
  for(let i=0;i<3;i++){
    assert.equal(guide(),'portal')
    assert.equal(f.current.stage,i)
    f.checkpoint()
    b.start(i)
    for(let wave=1;wave<=3;wave++){
      play(true,()=>['choice','won'].includes(b.state))
      if(wave<3){
        assert.equal(b.state,'choice')
        b.choose({event:localEvent(b.context()),source:'local'},'A')
      }
    }
    assert.equal(b.state,'won')
    level()
    f.enter()
  }
  assert.equal(guide(),'rift')
  assert.ok(f.canFinish)
  assert.ok(f.challenge(9))
  play(true,()=>menu==='finale')
  assert.equal(t.finale,1)
  log('final',p.level,Math.round(b.hero.hp/b.hpMax*100)+'% hp',Math.round(frames/60)+' sec')
  assert.ok(f.warp(0))
  assert.equal(guide(),'graduation')
  assert.equal(t.finale,2)
  f.checkpoint()
  assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))),p)
  return {p,f,b}
}
if(process.argv[1]?.endsWith('/campaign.js'))for(const i of [0,1,2,3,4,5])campaign(i,undefined,console.log)
