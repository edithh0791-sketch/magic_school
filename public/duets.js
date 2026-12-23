import {pairOf,bondLevel,pairs} from './household.js'
import {pulse,soulColors} from './techniques.js'
import {dismount} from './mounts.js'
import {dist} from './atlas.js'

// The two movements have the colours and magical motifs of each student.
// Each friendship has an extra effect, even when cast with the other lead.
export const duets=[
 ['귀환의 별','dawn','bastion',1,166,235,'2초간 무적',b=>buff(b,'invincible',2)],
 ['딸기 유성군','suns','rain',4,47,295,'체력 12% 회복',b=>b.heal(.12)],
 ['열두 장의 초대','aurora','dirks',6,34,147,'3초간 치명타 확률 +45%',b=>buff(b,'fury',3)],
 ['찻잔의 고래','ice','tide',2,82,300,'빙결과 마나 최대 회복',b=>b.hero.mp=b.mpMax,{ice:true}],
 ['사흘 앞의 불꽃','dawn','flare',3,57,245,'Q와 E 즉시 재사용',b=>reset(b,1,2)],
 ['눈길의 발자국','scarlet','polaris',3,68,210,'기절과 6초간 가속',b=>buff(b,'haste',6),{stun:true}],
 ['왕관을 훔친 밤','crown','eclipse',3,79,240,'체력이 적을수록 강해짐',null,{risk:true}],
 ['방패의 자장가','bastion','hymn',2,75,325,'6초간 매초 체력 4.2% 회복',b=>buff(b,'song',6)],
 ['백은의 왈츠','crimson','fleet',3,67,190,'방어와 회피 즉시 재사용',b=>reset(b,3,5)],
 ['토끼 그림자극','bloom','mirror',5,38,225,'기절과 2초간 무적',b=>buff(b,'invincible',2),{stun:true}],
 ['별뿌리의 합창','brambles','chorus',4,44,240,'체력 16%와 마나 30 회복',b=>{b.heal(.16);b.hero.mp=Math.min(b.mpMax,b.hero.mp+30)}],
 ['제비의 항로','polaris','watch',3,55,268,'각성 게이지 +35',b=>b.hero.energy=Math.min(100,b.hero.energy+35)],
 ['가면 무도회','mirror','foam',2,89,254,'빙결과 4초간 가속',b=>buff(b,'haste',4),{ice:true}],
 ['진실의 태엽','flash','fortress',5,43,145,'4초간 치명타 확률 +45%',b=>buff(b,'fury',4)],
 ['두 번째 해돋이','hymn','flare',2,87,218,'C 즉시 재사용과 마나 최대 회복',b=>{reset(b,7);b.hero.mp=b.mpMax}],
].map(([name,a,b,n,power,r,detail,bonus,settings])=>({name,forms:[a,b],n,power,r,detail,bonus,settings}))
const buff=(b,key,t)=>b.hero[key]=Math.max(t,b.hero[key])
const reset=(b,...slots)=>slots.forEach(i=>b.hero.cd[i]=0)
export const harmony=12

export function ensemble(p){
  const d=p.travel.dorm,j=d.partner[p.student]
  if(j<0)return null
  const k=pairOf(p.student,j),rank=bondLevel(d,k)
  return rank?{j,k,rank,skill:duets[k]}:null
}
export function callFriend(b){
  const partner=ensemble(b.profile)
  if(!partner||!['battle','ready'].includes(b.state)||b.helper||b.hero.dash>0)return false
  const {j,k,rank,skill}=partner
  const fail=text=>{b.notify('hint',text);return false}
  if(b.hero.harmony<harmony)return fail('마물을 '+(harmony-b.hero.harmony)+'번 더 맞히면 공명해요')
  const target=b.aim(),h=b.hero
  if(!target||dist(h,target)>770)return fail('마물에게 가까이 다가가세요')
  if(target.lock)return fail('마법진의 봉인을 먼저 풀어 주세요')
  b.begin()
  if(b.field){dismount(b.field,true);b.field.cancel()}
  h.harmony=0
  h.attack=.38
  h.face=target.x<h.x?-1:1
  const factor=(1+.17*(rank-1))*(skill.settings?.risk?2-h.hp/b.hpMax:1)
  const scale=skill.power*factor/2
  for(const [i,student] of pairs[k].entries()){
    pulse(b,target,skill.n,scale,skill.r,soulColors[student],.36,
      {...skill.settings,follow:true,form:skill.forms[i],lag:i*.18})
  }
  skill.bonus?.(b)
  const d=b.profile.travel.dorm,prev=bondLevel(d,k)
  d.casts[k]=Math.min(999999,d.casts[k]+1)
  if(bondLevel(d,k)>prev)b.notify('news','우정 '+(prev+1)+'단계 · '+skill.name+' 강화!')
  b.helper={student:j,face:h.face,x:h.x-h.face*88,y:h.y-28,life:6,cd:.45,attack:.35,move:false,walk:0,rank}
  b.burst(b.helper,soulColors[j],127,'level')
  b.notify('duet',partner)
  b.notify('save')
  return true
}
export function helperStep(b,dt){
  const a=b.helper
  if(!a)return
  a.life-=dt
  if(a.life<=0||b.profile.travel.dorm.partner[b.profile.student]!==a.student){
    b.burst(a,soulColors[a.student],89)
    b.helper=null
    return
  }
  const h=b.hero,s=Math.min(1,dt*6),dx=h.x-h.face*84-a.x,dy=h.y-26-a.y
  a.x+=dx*s
  a.y+=dy*s
  a.move=Math.abs(dx)+Math.abs(dy)>32
  if(a.move)a.walk+=dt*10
  a.attack=Math.max(0,a.attack-dt)
  a.cd-=dt
  if(a.cd>0)return
  const aim=b.aim()
  if(!aim||aim.lock||dist(a,aim)>725||(b.field&&!aim.alert&&!aim.boss))return
  a.face=aim.x<a.x?-1:1
  a.cd=1.02
  a.attack=.29
  b.projectiles.push({x:a.x,y:a.y,a:Math.atan2(aim.y-a.y,aim.x-a.x),speed:830,aim,kind:'spark',
    color:soulColors[a.student],damage:11+a.rank*2,age:0,life:1.6,helper:true})
}
