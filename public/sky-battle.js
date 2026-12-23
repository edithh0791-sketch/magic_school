import {sealTarget,stepSeal,sealInfo,sealGoals} from './sky-seals.js'
import {dist,wildlife} from './atlas.js'
import {gearDrop} from './equipment.js'
import {prepareEnemy} from './combat-rules.js'
import {schools,canReturn,recordReply} from './skyways.js'
import {pattern} from './sky-patterns.js'

export const weather=[
 ['유성우','6초마다 떨어지는 유성을 피하면 그 자리에 회복 꽃이 남습니다.'],
 ['꽃구름','6초마다 꽃이 내려와요. 가까이 가면 체력을 15% 회복해요.'],
 ['금빛 바람','가끔 이동 속도가 45% 빨라지고 회피 대기 시간이 초기화됩니다.'],
 ['자줏빛 북극광','6초마다 마나 30과 별빛 12를 얻어요.'],
 ['소나기','간헐적으로 번개가 떨어져요. 번개가 그치면 Q, E가 다시 준비됩니다.']
]
export const goals=[
 '금빛 표식을 번호 차례로 밟으세요.',
 '흩어진 다섯 조각을 원하는 순서로 모으세요.',
 '파란 물건을 한 번에 하나씩 중앙으로 운반하세요.',
 '금빛 원마다 1.6초 동안 머무르세요.',
 '초록 원 안에서 수레를 따라 종점까지 가세요.',
 '상단의 순서를 보고 맞는 기호를 밟으세요. 틀리면 한 칸 뒤로 가요.'
]
const symbols=['해','달','별','꽃']
const point=(x,y)=>({x,y})
const anchors=[point(324,389),point(661,309),point(1070,368),point(949,575),point(481,585)]
const center=point(720,455)
const escortPath=[point(294,454),point(500,325),point(905,344),point(1113,506),point(761,597)]
const shuffle=(list,rand)=>{
 const out=[...list]
 for(let i=out.length-1;i>0;i--){
    const k=Math.floor(rand()*(i+1))
    const v=out[i]
    out[i]=out[k]
    out[k]=v
 }
 return out
}
function lesson(sc,rand){
 const k=sc.lesson,goal=[4,5,3,3,4,5][k]
 const escort=k===4
 const points=escort?escortPath.slice(1):k===5?[anchors[0],anchors[2],anchors[3],anchors[4]]:shuffle(anchors,rand).slice(0,goal)
 const order=shuffle([0,1,2,3],rand)
 order.push((order[3]+1+Math.floor(rand()*3))%4)
 return {kind:k,goal,points,progress:0,bag:false,index:-1,charge:0,order,cart:{...escortPath[0]},collected:[]}
}
export function embark(b,id){
 const p=b.profile,t=p.travel,s=t.sky,sc=schools[id]
 if(!Number.isInteger(id)||!sc||t.tide.fin!==2||id===18&&!canReturn(s)||b.field?.fighting)return false
 b.field?.checkpoint()
 b.field?.cancel()
 b.start(0)
 s.dest=id
 const w=Math.floor(b.rand()*weather.length)
 b.sky={id,weather:w,timer:4,strategy:0,lesson:lesson(sc,b.rand),elapsed:0}
 const pack=shuffle(wildlife.map((_,i)=>i),b.rand)
 b.enemies=b.enemies.map((e,i)=>{
   const wild=i%2?pack[i]:sc.wild
   const [name,tactic,size]=wildlife[wild]
   const hp=1800+Math.min(18,s.order.length)*84+Math.round(300*b.rand())
   return prepareEnemy(b,{...e,name:'잉크빛 '+name,type:wild+6,wild,speed:105+i*6,
     damage:51+Math.min(18,s.order.length),max:hp,hp,size,tactic})
 })
 b.hero.energy=35
 return true
}
export function signReply(b,strategy){
 if(!b.sky||b.state!=='railChoice'||![1,2].includes(strategy))return false
 const s=b.sky,t=b.profile.travel,sc=schools[s.id],final=s.id===18
 s.strategy=strategy
 s.timer=5
 b.spawn(1)
 b.wave=2
 b.buffs.push(strategy===1?'guard':'power')
 if(strategy===1)b.heal(1)
 b.hero.x=490
 b.hero.energy=100
 b.hero.mp=b.mpMax
 const hp=final?133000:57400+Math.min(12,t.sky.order.length)*2290
 const boss={...b.enemies[0],boss:true,skyBoss:s.id,name:sc.boss,type:6,wild:sc.wild,
   x:935,y:475,size:final?214:174,face:-1,cd:1.65,tactic:sc.tactic,
   max:hp,hp,speed:final?100:84,damage:final?152:105+Math.min(18,t.sky.order.length)*1.7,stage:0,special:1.15}
 b.enemies=[prepareEnemy(b,boss)]
 b.total=1
 return true
}
function finishVisit(b){
 const {id,strategy,elapsed}=b.sky,t=b.profile.travel
 const first=recordReply(t,id,strategy,Math.max(1,Math.round(elapsed*10)))
 const final=id===18
 const gear=gearDrop(b.profile,11,first?(final?3:2):1,b.rand)
 const pearls=first?(final?9:3):1
 t.tide.pearls=Math.min(999999,t.tide.pearls+pearls)
 b.sky.reward={gear,first,pearls}
 b.reward(first?(final?990:360):145,first?5:2,first?(final?1640:630):197)
}
export function skyTransition(b){
 b.state=b.wave===1?'railChoice':'railVictory'
 if(b.wave===2)finishVisit(b)
 b.notify(b.state)
}
export function lessonTarget(b){
 if(b.wave===2&&b.enemies[0]?.lock)return sealTarget(b.enemies[0].lock)
 const m=b.sky?.lesson
 if(!m||b.wave!==1||m.progress>=m.goal)return null
 if(m.kind===4)return m.cart
 if(m.kind===5)return m.points[m.order[m.progress]]
 if(m.kind===0)return m.points[m.progress]
 if(m.kind===2&&m.bag)return center
 let best=null
 for(const pt of m.points)if(!m.collected.includes(pt)&&(!best||dist(b.hero,pt)<dist(b.hero,best)))best=pt
 return best
}
export function guideLesson(b){
 const target=lessonTarget(b)
 if(!target||!['ready','battle'].includes(b.state))return false
 if(b.wave===2&&b.enemies[0]?.lock?.kind===5)b.enemies[0].lock.guiding=true
 b.moveTo(target)
 return true
}
export function orderText(m){
 return m.order.map((i,j)=>j<m.progress?'✓':j===m.progress?'【'+symbols[i]+'】':symbols[i]).join(' › ')
}
export function lessonTitle(b){
 const {id,lesson:m}=b.sky,sc=schools[id]
 if(b.wave===2&&b.enemies[0]?.lock)return sealInfo(b.enemies[0].lock)
 if(b.wave===2)return sc.attack+'　·　'+sc.hint
 if(m.progress>=m.goal)return b.enemies.length?'남은 잉크 마물 물리치기　'+b.enemies.length+'마리':'수업 완료'
 const desc=[sc.object+' '+(m.progress+1)+'번 밟기',sc.object+' 모으기',m.bag?'가운데로 운반':sc.object+' 가져오기',sc.object+' 옆에서 머물기',sc.object+' 수레 따라가기',orderText(m)]
 return desc[m.kind]+'　'+m.progress+' / '+m.goal
}
export function visibleGoals(b){
 const {lesson:m}=b.sky
 if(b.wave===2&&b.enemies[0]?.lock)return sealGoals(b.enemies[0].lock)
 if(m.progress>=m.goal||b.wave!==1)return []
 if(m.kind===4)return [{...m.cart,r:122,active:true,cart:true,label:'수레'}]
 if(m.kind===2&&m.bag)return [{...center,r:72,active:true,label:'내려놓기'}]
 const list=[]
 m.points.forEach((pt,i)=>{
   if(m.collected.includes(pt)||m.kind===0&&i<m.progress)return
   const active=m.kind!==0||i===m.progress
   const label=m.kind===5?symbols[i]:m.kind===0?String(i+1):schools[b.sky.id].object
   list.push({...pt,label,r:m.kind===3?87:54,active,charge:m.kind===3&&m.index===i?m.charge/1.6:0})
 })
 return list
}
function stepLesson(b,dt){
 const m=b.sky.lesson,h=b.hero
 if(m.progress>=m.goal)return
 if(m.kind===4){
   if(dist(h,m.cart)>122)return
   const stop=m.points[m.progress],d=dist(stop,m.cart)
   if(d>4){
     m.cart.x+=(stop.x-m.cart.x)*dt*142/d
     m.cart.y+=(stop.y-m.cart.y)*dt*142/d
     return
   }
 }else if(m.kind===5){
   const k=m.points.findIndex(pt=>dist(pt,h)<54)
   if(k<0){m.index=-1;return}
   if(k===m.index)return
   m.index=k
   if(k!==m.order[m.progress]){
     m.progress=Math.max(0,m.progress-1)
     b.notify('hint','한 박자 뒤로! '+symbols[m.order[m.progress]]+'부터 다시')
     return
   }
 }else{
   const pt=lessonTarget(b)
   if(dist(pt,h)>(m.kind===3?87:m.bag?72:54)){
      m.charge=Math.max(0,m.charge-dt)
      return
   }
   if(m.kind===3){
     if(m.index!==m.points.indexOf(pt)){m.charge=0;m.index=m.points.indexOf(pt)}
     m.charge+=dt
     if(m.charge<1.6)return
     m.charge=0
   }
   if(!m.bag)m.collected.push(pt)
   if(m.kind===2){
     m.bag=!m.bag
     if(m.bag){b.notify('pickup');b.float(h,'운반 중','#ffe58c');return}
   }
 }
 m.progress++
 b.burst(h,'#9efffa',68,'loot')
 b.notify('tone',m.progress)
 h.energy=Math.min(100,h.energy+12)
 if(m.progress===m.goal)b.notify('hint',b.enemies.length?'수업 완료! 남은 잉크 마물을 물리치세요.':'수업 완료!')
}
function skyWeather(b,dt){
 const s=b.sky,h=b.hero
 if((s.timer-=dt)>0)return
 s.timer=6
 const flower=()=>b.flowers.push({...anchors[Math.floor(b.rand()*5)],life:8})
 if(s.weather===1)flower()
 if(s.weather===2){h.haste=3;h.cd[5]=0}
 if(s.weather===3){h.mp=Math.min(b.mpMax,h.mp+30);h.energy=Math.min(100,h.energy+12)}
 if(s.weather===0||s.weather===4){
    if(b.zones.some(z=>z.kind==='shelter'))return
    const strike=s.weather===4,life=strike?1.2:1.75
    b.zones.push({x:h.x,y:h.y,r:strike?75:101,life,max:life,kind:'lava',damage:strike?74:60,weather:s.weather})
 }
}
export function skyStep(b,dt){
 if(b.state!=='battle')return
 b.sky.elapsed+=dt
 if(b.wave===1)stepLesson(b,dt)
 else{
   const e=b.enemies[0]
   if(e?.lock)return stepSeal(b,e,dt)
   if(e&&e.hp>0&&e.ward!=='casting'&&!e.stun&&!e.freeze&&(e.special-=dt)<=0){
     pattern(b,e)
     e.special=e.phase?5.2:6.3
   }
 }
 if(b.enemies.some(e=>e.hp>0))skyWeather(b,dt)
}
export const lessonComplete=b=>b.wave===2||b.sky.lesson.progress>=b.sky.lesson.goal

