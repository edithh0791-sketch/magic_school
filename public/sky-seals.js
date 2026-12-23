import {dist} from './atlas.js'
import {schools} from './skyways.js'

// Flight, herbcraft, sailing, smithing, theatre and astronomy have different counters.
// A missed seal releases on its own. Missing the timing should never trap a player.
const sealNames=['바람의 문','잎새 바꾸기','고요한 부표','불꽃 담금질','가면의 주인','유성 꼬리']
export const sealHint=[
 '활짝 열린 문을 차례로 통과하세요.',
 '초록 잎 안에서 회피를 쓰세요.',
 '부표에 1.4초간 머무르세요.',
 '멈춘 수호자를 여덟 번 맞히세요.',
 '호출된 가면과 같은 문양으로 이동하세요.',
 '움직이는 별을 따라잡으세요.'
]
const signs=['달','해','꽃']
export function sealInfo(lock){
 const {kind,progress}=lock
 return [
   '문을 차례로　'+progress+'/2',
   '잎 안에서 회피',
   '부표에 머물기　'+Math.min(100,Math.round(progress/1.4*100))+'%',
   '연속 공격　'+progress+'/8',
   '가면 찾기　【'+signs[lock.key]+'】',
   '흐르는 별 잡기'
 ][kind]
}
export function nextSeal(e){
 if(e.skyBoss===undefined)return 0
 if(e.skyBoss===18)return [.79,.49,.23][e.opened||0]??0
 return e.opened?0:.47
}
const gate=(x,y,label,r=75)=>({x,y,label,r})
export function beginSeal(b,e){
 const k=e.skyBoss===18?[4,0,5][e.opened||0]:schools[e.skyBoss].line
 const {x,y}=b.hero,side=x<720?1:-1
 const left=gate(425,439,'달'),right=gate(1015,439,'해')
 const first=side>0?right:left,second=side>0?left:right
 const spots=[
    [{...first,label:'1'},{...second,label:'2'}],
    [{...first,label:'잎',r:94}],
    [gate(720+side*157,532,'부표',99)],
    [],
    [left,right,gate(720,589,'꽃')],
    [gate(720+side*366,462,'별',63)]
 ][k]
 const time=(k===0?8:6)+[3,0,-1][b.difficulty]
 e.lock={kind:k,spots,progress:0,time,max:time,key:Math.floor(b.rand()*3),side}
 if(k===4&&dist(spots[e.lock.key],{x,y})<118)e.lock.key=(e.lock.key+1)%3
 e.opened=(e.opened||0)+1
 e.spell=null
 e.charge=e.freeze=e.stun=0
 e.special=2.2
 b.hero.cd[5]=0
 if(k===3){b.hero.cd[1]=b.hero.cd[2]=0;b.hero.mp=b.mpMax}
 b.destination=null
 b.burst(e,'#ffe59e',210,'shock')
 b.notify('hint',sealInfo(e.lock))
 b.notify('tone',5)
}
export function sealTarget(lock){
 return lock.spots[lock.kind===0?lock.progress:lock.kind===4?lock.key:0]
}
export function sealGoals(lock){
 return lock.spots.map((p,i)=>({...p,
   active:lock.kind!==0||i===lock.progress,
   charge:lock.kind===2?lock.progress/1.4:0
 })).filter((_,i)=>lock.kind!==0||i>=lock.progress)
}
export function stepSeal(b,e,dt){
 const lock=e.lock,h=b.hero,k=lock.kind
 lock.time-=dt
 const p=sealTarget(lock)
 let success=false
 if(k===5){
   const a=(lock.max-lock.time)*.77
   p.x=720+lock.side*Math.cos(a)*366
   p.y=462+Math.sin(a)*129
   if(lock.guiding&&b.destination)b.moveTo(p)
 }
 const inside=p&&dist(h,p)<=p.r
 if(k===0&&inside){
   success=++lock.progress===2
   if(!success){b.burst(p,'#ffffaa',85,'loot');b.notify('tone',4)}
 }
 if(k===1)success=inside&&h.dash>0
 if(k===2){
   lock.progress=inside?lock.progress+dt:0
   success=lock.progress>=1.4
 }
 if(k===3)success=lock.progress>=8
 if(k>=4)success=inside
 if(!success&&lock.time>0)return
 e.lock=null
 e.cd=.9
 const name=sealNames[k]
 if(success){
   e.stun=1.65
   e.exposed=4
   h.energy=100
   h.cd[4]=0
   b.burst(h,'#7affcc',280,'level')
   b.notify('hint',name+' 해제! 각성 [F] 준비 완료')
   b.notify('tone',7)
 }else{
   b.burst(e,'#ff6794',630,'shock')
   b.hurt(b.hpMax*[.08,.19,.29][b.difficulty])
   b.notify('hint',name+' 실패　·　다시 공격하세요')
 }
}
