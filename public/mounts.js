import {dist} from './atlas.js'
import {button as btn} from './ui.js'

export const mounts=[
 {name:'포롱',kind:'우편 그리핀',color:'#ffc561',how:'오르 교수에게 입학 신고',ready:t=>t.enrolled,
  tale:'첫 편지가 너무 무거워 하늘에서 떨어진 날, 여섯 학생이 편지 속 주소를 한 줄씩 나눠 들었어.',
  gift:'바람개비',ability:'기본 기술 Q와 E의 대기 시간 초기화'},
 {name:'복실',kind:'벚꽃 여우',color:'#ffaccb',how:'지상 음표 2개 복원',ready:t=>t.seals.filter(Boolean).length>=2,
  tale:'골짜기에 두 번째 봄이 올 때만 볼 수 있는 여우. 발밑에 흩어진 꽃잎을 모으면 한 송이씩 거꾸로 핀대.',
  gift:'화관',ability:'체력 25%를 즉시 회복'},
 {name:'레오',kind:'여명의 사자',color:'#ff9163',how:'학교 실습 던전 3개 완료',ready:t=>t.exams.every(Boolean),
  tale:'늦잠을 자면 아침 해가 뜨지 않을까 봐 밤마다 꼬리 끝에 작은 불을 켜 놓고 자.',
  gift:'갈기의 불씨',ability:'6초간 치명타 확률을 크게 높임'},
 {name:'몽야',kind:'꿈나래 고양이',color:'#c091ff',how:'학생 외전 하나 완결',ready:t=>t.memories.includes(3),
  tale:'베개 밑에 숨긴 꿈이 먼지가 되기 전, 날개로 쓸어 모아 제 주인에게 돌려주는 고양이야.',
  gift:'꿈의 장막',ability:'3초간 모든 피해 방어'},
 {name:'푸푸',kind:'산호등 고래',color:'#5ff1ee',how:'누벨 시각의 기록 2개 완성',ready:t=>t.tide.stamps.filter(Boolean).length>=2,
  tale:'노래를 배 속에 잠시 넣어 두었다가 먼바다에서 들려주지. 같은 노래를 두 번 부르면 간지러워해.',
  gift:'고래의 숨결',ability:'마나를 전부 회복'},
 {name:'하람',kind:'구름길 비룡',color:'#71ef98',how:'하늘 열차 종점에 답장',ready:t=>!!t.sky.answer,
  tale:'아직 역 이름을 얻지 못한 작은 별들을 따라 날았어. 등에 적힌 여섯 줄은 없어진 철도 노선이야.',
  gift:'여섯 갈래 빛',ability:'각성 별빛 45% 충전'}
]
// Distance is measured in field units. Ten units appear as one metre on the map.
export const mileposts=[0,3500,9200,18700,32000]
export const chargeAt=1600
export function stableData(raw){
  const read=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max?n:0
  return {
    selected:Number.isInteger(raw?.selected)?read(raw.selected,mounts.length-1):0,
    mileage:mounts.map((_,i)=>read(raw?.mileage?.[i],1e10))
  }
}
export const riding=f=>!!f&&Number.isInteger(f.ride)&&f.ride>=0
export const trust=(t,i)=>mileposts.filter(n=>t.stable.mileage[i]>=n).length
export const rideSpeed=(t,i)=>(16+trust(t,i))/10
export const activeMount=t=>mounts[t.stable.selected].ready(t)?t.stable.selected:mounts.findIndex(o=>o.ready(t))
export function ride(f,i=activeMount(f.t)){
  if(!f.active||f.b.state!=='battle'||f.fighting||f.siege||f.b.hero.awake>0||f.b.hero.dash>0||!Number.isInteger(i)||!mounts[i]?.ready(f.t))return false
  if(f.ride===i){dismount(f);return true}
  const chosen=mounts[i]
  f.b.target=null
  f.ride=i
  f.charge=0
  f.t.stable.selected=i
  f.b.burst(f.b.hero,chosen.color,107)
  f.hint(chosen.name+' 탑승　·　'+Math.round(rideSpeed(f.t,i)*100)+'% 속도')
  f.save()
  return true
}
export function dismount(f,battle=false){
  if(!riding(f))return false
  const {b,ride:i}=f, h=b.hero,animal=mounts[i]
  f.ride=-1
  if(battle&&f.charge>=chargeAt){
    switch(i){
      case 0:h.cd[1]=0;h.cd[2]=0;break
      case 1:b.heal(.25);break
      case 2:h.fury=Math.max(6,h.fury||0);break
      case 3:h.invincible=Math.max(h.invincible,3);break
      case 4:h.mp=b.mpMax;break
      case 5:h.energy=Math.min(100,h.energy+45);break
    }
    f.say(animal.name+'의 선물 · '+animal.gift)
    b.burst(h,animal.color,162,'level')
  }else b.burst(h,animal.color,88)
  f.charge=0
  return true
}
export function ridingStep(f,old){
  if(!riding(f))return
  const {ride:i,b,t}=f
  const d=dist(old,b.hero)
  if(!d||d>65)return
  const rank=trust(t,i)
  t.stable.mileage[i]=Math.min(1e10,t.stable.mileage[i]+d)
  f.charge=Math.min(chargeAt,f.charge+d)
  if(trust(t,i)>rank){
    f.hint(mounts[i].name+'와의 교감 Lv.'+(rank+1))
    b.burst(b.hero,mounts[i].color,156,'level')
    b.notify('tone',6)
    f.save()
  }
}


export function stable(f){
 const t=f.t,selected=activeMount(t),count=mounts.filter(animal=>animal.ready(t)).length
 const blocked=f.fighting||f.b.hero.awake>0||f.b.hero.dash>0
 const progress=riding(f)?Math.floor(100*f.charge/chargeAt):0
 return `<div class="stableHeader"><strong>여행 친구　${count} / 6</strong>
     ${riding(f)?`<span>${mounts[f.ride].gift}　${progress}%</span>`:'<span>Shift로 타고 내리기</span>'}</div>
   <p>타고 다니면 교감이 깊어져 더 빨라져요. 160m를 달린 뒤 공격하거나 수호자전에 들어가면 내리면서 선물을 받아요. 달리는 동안에는 야생 마물이 먼저 덤비지 않아요.</p>
   ${blocked?'<small>전투와 각성, 회피가 끝나면 탈 수 있어요.</small>':''}
   <div class="stableList">${mounts.map((animal,i)=>{
    const rank=trust(t,i),known=animal.ready(t),next=mileposts[rank],current=t.stable.mileage[i]
    const meter=next?Math.floor(current/10)+' / '+(next/10)+' m':'최고 단계'
    return `<article class="${i===selected?'chosen':''} ${known?'':'waiting'}">
       <div class="saddleView" style="--glow:${animal.color}"><canvas width="280" height="280" data-sprite="mounts ${i}"></canvas></div>
       <small>${animal.kind}</small><h3>${animal.name}${i===selected?' ✦':''}</h3>
       <p>${known?animal.tale:'함께하는 조건 · '+animal.how}</p>
       <strong>${animal.gift}</strong>
       <small>${animal.ability}</small>
       ${known?`<div class="rideDetails">교감 Lv.${rank}　·　속도 ${Math.round(rideSpeed(t,i)*100)}%<small>${meter}</small></div>`:'<div class="rideDetails">아직 만나지 못했어요</div>'}
       ${btn(known?f.ride===i?'내리기':'탑승':'잠김','mount-'+i,i===selected,!known||blocked)}
    </article>`
   }).join('')}</div>`
}
