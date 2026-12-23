// Fixed indices let a save keep its records even when display names change.
export const trophyCount=46
export const difficultyNames=['이야기','모험','시련']
export function changeDifficulty(b,n){
  if(!b.field||b.field.fighting||![0,1,2].includes(n))return false
  b.profile.travel.difficulty=n
  return true
}
export function bossIndex(b,e){
  if(e.skyBoss!==undefined)return 27+e.skyBoss
  if(e.rival!==undefined)return 18+e.rival
  if(!b.field)return 24+b.stage
  return (b.field.ocean?9:0)+(e.final?8:e.region-1)
}
export function prepareEnemy(b,e){
  if(e.boss&&b.field&&e.rival===undefined){
    // Give even a well equipped player a chance to see the region's signature attack.
    if(e.ocean||b.difficulty===2||b.profile.level>=12)e.special=Math.min(e.special,e.final?3:1.95)
    if(e.ocean&&b.difficulty===1&&!e.final)e.hp=e.max=Math.round(e.max*1.26)
  }
  if(b.difficulty!==2)return e
  const p=b.profile
  if(!e.boss){
    if(!b.field)e.hp=e.max=Math.max(Math.round(e.max*1.24),130+48*p.level+16*p.wand)
    return e
  }
  const floor=(8300+p.level*1130)*(1+p.wand*.045)*(p.level>=12?1.16:1)*(b.field?1:.68)
  e.hp=e.max=Math.round(Math.max(e.hp*1.63,floor))
  e.damage=Math.max(e.damage,Math.round(b.hpMax*.118))
  if(e.courier!==undefined)return e
  e.cup={id:bossIndex(b,e),start:b.time,hits:0}
  e.ward=e.rival===undefined?'ready':'spent'
  e.vulnerable=0
  return e
}
export function recordWin(b,e){
  if(!e.cup)return
  const {id,start,hits}=e.cup,t=b.profile.travel
  const rank=hits===0?3:hits<=3?2:1
  const ticks=Math.max(1,Math.round((b.time-start)*10))
  const best=t.trophies[id]
  if(!best.rank){
    b.reward(140,3,90)
  }
  best.rank=Math.max(rank,best.rank)
  best.ticks=best.ticks?Math.min(best.ticks,ticks):ticks
  b.notify('news','시련 '+('★'.repeat(rank))+'　·　'+(ticks/10).toFixed(1)+'초　·　피격 '+hits+'회')
}
export const barrierActive=e=>e.ward==='casting'
export function challengeStep(b,e,dt){
  if(!e.cup)return false
  e.vulnerable=Math.max(0,e.vulnerable-dt)
  if(e.ward==='ready'&&e.hp/e.max<=.64){
    e.ward='casting'
    e.needed=10
    e.wardTime=5
    e.spell=null
    e.charge=0
    e.freeze=e.stun=0
    b.notify('hint','결계 영창! 5초 안에 열 번 맞히세요.')
    b.notify('tone',1)
  }
  if(!barrierActive(e))return false
  e.wardTime-=dt
  if(e.wardTime<=0){
    e.ward='spent'
    b.burst(e,'#ef6882',544,'shock')
    b.hurt(Math.round(b.hpMax*.28))
  }
  return true
}
export function barrierHit(b,e){
  if(!barrierActive(e))return
  if(--e.needed>0)return
  e.ward='spent'
  e.stun=2
  e.vulnerable=4
  b.hero.mp=b.mpMax
  b.burst(e,'#83ffe0',190,'level')
  b.notify('hint','결계 파괴! 4초 동안 피해 +30%')
  b.notify('tone',7)
}
export const wardFactor=e=>barrierActive(e)?.24:e.vulnerable>0?1.3:1
export function perfectDodge(b){
  const h=b.hero
  if(!(h.grace>0&&h.invincible>0))return false
  h.grace=0
  h.focus=2.5
  h.mp=Math.min(b.mpMax,h.mp+18)
  h.energy=Math.min(100,h.energy+18)
  for(const i of [1,2])h.cd[i]=Math.max(0,h.cd[i]-1)
  b.profile.travel.dodges++
  b.burst(h,'#83ffed',155,'shock')
  b.float(h,'정밀 회피!','#70ffed',true)
  b.notify('tone',6)
  return true
}
