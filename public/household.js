// A room belongs to the whole class. A published seating plan and a planted crop
// are plain save data, independent of the browser and the current party leader.
export const ingredients=[
 ['하늘딸기','날개 케이크','공격 배율 +11%',65],
 ['별꿀호박','기사단 스튜','받는 피해 −14%',78],
 ['여우꼬리밀','달토끼 빵','이동 속도 +15%',59],
 ['꿈잎차','자정의 홍차','치명타 확률 +12%',73],
 ['진주콩','산호 푸딩','마나 회복 속도 +50%',86],
 ['태엽레몬','톱니 레모네이드','Q · E 대기 시간 −15%',81]
].map(([name,dish,effect,time])=>({name,dish,effect,time}))

export const rooms=[
  ['아스텔 다락방','입학 첫날부터',()=>true],
  ['누벨 유리 온실','누벨에 도착',t=>t.tide.joined],
  ['은하 침대차','하늘 학교 한 곳에 답장',t=>t.sky.order.length>0]
]
const all=()=>true
export const furniture=[
  ['별이불 침대',0],['깃펜 책상',0],['단풍 안락의자',0],
  ['일곱 칸 책장',0],['달빛 가로등',0],['사시사철 벚나무',145],
  ['성좌 양탄자',0],['오후 네 시 식탁',120],['항해 망원경',250],
  ['조수의 하프',160,'누벨에 도착',rooms[1][2]],['조개 소파',220,'누벨에 도착',rooms[1][2]],
  ['작은 산호초',270,'누벨의 내일 되찾기',t=>t.tide.fin===2],
  ['장미목 피아노',230,'하늘 학교 한 곳에 답장',rooms[2][2]],['느린 추시계',290,'하늘 학교 한 곳에 답장',rooms[2][2]],
  ['은하 기관차',380,'열차 종점에 도착',t=>!!t.sky.answer],
  ['추억 상자',0,'세 쌍과 식사',t=>friendCount(t)>=3],
  ['날개 달린 우정상',0,'열다섯 쌍과 식사',t=>friendCount(t)===15],
  ['잠꾸러기 베개',0,'학생 외전 한 편 완결',t=>t.memories.includes(3)]
].map(([name,price,how='',ready=all])=>({name,price,how,ready}))

export const columns=8, cells=columns*3
const starter=[1,5,14,0,7,-1,11]
const index=(n,length)=>Number.isInteger(n)&&n>=0&&n<length?n:-1
const count=(n,max=9999)=>Number.isInteger(n)&&n>=0&&n<=max?n:0
const clock=(n,max)=>Number.isFinite(n)&&n>0&&n<=max?n:0
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export const plantedLimit=d=>Math.min(6,3+Math.floor((d.owned.filter(Boolean).length-6)/3))
export const hasMeal=(t,i)=>t.dorm.dish===i&&t.dorm.remaining>0
export const friendCount=t=>t.dorm.bonds.filter(Boolean).length

// Pair number is also used by the archive, combat arts and table stories.
// Every pair shares progress regardless of which of the two is controlled.
export const pairs=[]
for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)pairs.push([a,b])
export function pairOf(a,b){
  if(index(a,6)<0||index(b,6)<0||a===b)return -1
  return pairs.findIndex(([x,y])=>(x===a&&y===b)||(x===b&&y===a))
}
export const bondLevel=(d,k)=>!d.bonds[k]?0:Math.min(5,d.bonds[k]+Math.floor(d.casts[k]/3))
export function dormData(raw){
  const data=raw||{}
  const owned=furniture.map((_,i)=>starter[i]>=0||data.owned?.[i]===true)
  const positions=new Set()
  const plan=owned.map((yes,i)=>{
    const n=index(Array.isArray(data.plan)?data.plan[i]:starter[i],cells)
    if(!yes||n<0||positions.has(n))return -1
    positions.add(n)
    return n
  })
  const plots=plantedLimit({owned})
  const bonds=list(15,i=>count(data.bonds?.[i],5))
  const remaining=clock(data.remaining,480)
  const dish=remaining?index(data.dish,6):-1
  return {
    room:count(data.room,2),owned,plan,
    resonance:list(6,i=>count(data.resonance?.[i],12)),
    // A new student receives one ingredient for each of the six special dishes.
    pantry:list(6,i=>Array.isArray(data.pantry)?count(data.pantry[i]):1),
    meals:list(6,i=>count(data.meals?.[i])),
    made:list(6,i=>count(data.made?.[i],999999)),
    beds:list(6,i=>{
      const bed=data.beds?.[i],seed=index(bed?.seed,6)
      if(i>=plots||seed<0||!Number.isFinite(bed.left)||bed.left<0||bed.left>ingredients[seed].time)return null
      return {seed,left:bed.left}
    }),
    dish,remaining:dish<0?0:remaining,
    bonds,casts:list(15,i=>bonds[i]?count(data.casts?.[i],999999):0),
    partner:list(6,i=>{
      const j=index(data.partner?.[i],6)
      return bonds[pairOf(i,j)]?j:-1
    })
  }
}
export function grow(d,dt){
  if(d.remaining>0){
    d.remaining=Math.max(0,d.remaining-dt)
    if(!d.remaining)d.dish=-1
  }
  let ready=0
  for(const bed of d.beds){
    if(!bed||!bed.left)continue
    bed.left=Math.max(0,bed.left-dt)
    if(!bed.left)ready++
  }
  return ready
}
export function plant(d,seed){
  if(index(seed,6)<0)return false
  const n=d.beds.indexOf(null)
  if(n<0||n>=plantedLimit(d))return false
  d.beds[n]={seed,left:ingredients[seed].time}
  return true
}
export function harvest(d){
  let n=0
  for(const [i,bed] of d.beds.entries()){
    if(bed&&!bed.left&&d.pantry[bed.seed]<9998){
      d.pantry[bed.seed]+=2
      d.beds[i]=null
      n+=2
    }
  }
  return n
}
export function feedBeds(p){
  const growing=p.travel.dorm.beds.filter(bed=>bed?.left>0)
  if(!growing.length||p.flowers<1)return false
  p.flowers--
  for(const bed of growing)bed.left=0
  return true
}
export function bake(d,i){
  if(index(i,6)<0||!d.pantry[i]||d.meals[i]>=9999)return false
  d.pantry[i]--
  d.meals[i]++
  d.made[i]=Math.min(999999,d.made[i]+1)
  return true
}
export function taste(d,i){
  if(index(i,6)<0||!d.meals[i])return false
  d.meals[i]--
  d.dish=i
  d.remaining=480
  return true
}
export function setPartner(p,j){
  const i=p.student,d=p.travel.dorm,k=pairOf(i,j)
  if(k<0||!d.bonds[k])return false
  d.partner[i]=d.partner[i]===j?-1:j
  return true
}
export function invite(p,j){
  const i=p.student,d=p.travel.dorm,k=pairOf(i,j)
  if(k<0||!d.meals[j]||bondLevel(d,k)===5)return false
  d.meals[j]--
  d.bonds[k]++
  d.partner[i]=j
  if(d.partner[j]<0)d.partner[j]=i
  const ids=d.bonds[k]===1?[110+k]:[]
  if(friendCount(p.travel)===15&&!p.travel.chapters.includes(125))ids.push(125)
  return ids
}
export function renovate(t,i){
  if(index(i,3)<0||!rooms[i][2](t))return false
  t.dorm.room=i
  return true
}
export function acquire(p,i){
  const v=furniture[i],t=p.travel
  if(index(i,furniture.length)<0||t.dorm.owned[i]||p.gold<v.price||!v.ready(t))return false
  p.gold-=v.price
  t.dorm.owned[i]=true
  return true
}
export function place(d,i,cell){
  if(index(i,furniture.length)<0||!d.owned[i]||(cell!==-1&&index(cell,cells)<0))return false
  const former=cell<0?-1:d.plan.indexOf(cell)
  if(former>=0)d.plan[former]=d.plan[i]
  d.plan[i]=cell
  return true
}
