import {pick} from './events.js'
export const categories=['교복','브로치','장화']
export const rarities=['일반','희귀','영웅','전설']
export const origins=['새내기','바람꽃','복사꽃','물거품','단풍잎','반딧불','눈송이','황금빛','잿불','별바다','해류','우편기사']
export const badges=[
  ['첫 등교','모험과 전투로 얻는 경험치 +12%','#74b3ff'],
  ['바람의 우편','이동 속도 +12%','#b2ef64'],
  ['꽃잠','기술과 물약으로 받는 회복량 +20%','#ff92aa'],
  ['물속의 숨','최대 마나 +20 · 마나 회복 속도 +15%','#65e4fb'],
  ['멈춘 시계','전직 기술 C와 X 대기 시간 −10%','#ff853a'],
  ['밤의 합창','마물에게 적중할 때 별빛 +2','#50f0ae'],
  ['겨울 깃발','받는 피해 −10%','#d4f5ff'],
  ['왕실 주화','마물을 쓰러뜨리면 골드 +20%','#ffd452'],
  ['불새의 깃','치명타 피해량 +25%','#ff6345'],
  ['열두 별자리','각성 시간 +1.5초','#ce90ff'],
  ['고래의 꿈','섬광 회피 시 8초마다 체력 5% 회복','#2dc9ec'],
  ['반송 불가','공격 배율 +12%','#ffbf77']
]
export const gearName=item=>origins[item.region]+' '+categories[item.slot]
export const gearValue=item=>item?(item.region+1+2*item.rarity):0
const score=item=>item?gearValue(item)*4+item.rarity:-1
export const gearStats=(slot,delta)=>['최대 체력','치명타','이동 속도'][slot]+' '+(delta>0?'+':'')+(delta*[12,1,2][slot])+(slot?'%':'')
export const gearDesc=item=>gearStats(item.slot,gearValue(item))
export const gearPrice=item=>10+gearValue(item)*6
const design=item=>item.region*3+item.slot
const has=(stamp,z)=>stamp[z*3]&&stamp[z*3+1]&&stamp[z*3+2]
export const completed=(t,z)=>!!has(t.patterns,z)
export const totalSets=t=>badges.reduce((n,_,z)=>n+Number(completed(t,z)),0)
export const bagSize=36

function validItem(i){
  return i&&[0,1,2].includes(i.slot)&&Number.isInteger(i.rarity)&&Number.isInteger(i.region)&&rarities[i.rarity]&&origins[i.region]
    ?{slot:i.slot,region:i.region,rarity:i.rarity}:null
}
function discover(patterns,item){
  const k=design(item)
  patterns[k]=Math.max(patterns[k],item.rarity+1)
}
export function equipmentData(t){
  const bag=Array.isArray(t.bag)?t.bag.slice(0,bagSize).map(validItem).filter(Boolean):[]
  const equipped=categories.map((_,i)=>t.equipped?.[i]?.slot===i?validItem(t.equipped[i]):null)
  const patterns=Array.from({length:3*origins.length},(_,i)=>{
    const n=t.patterns?.[i]
    return Number.isInteger(n)&&n>=0&&n<=rarities.length?n:0
  })
  for(const item of [...equipped,...bag])if(item)discover(patterns,item)
  const badge=Number.isInteger(t.badge)&&badges[t.badge]&&has(patterns,t.badge)?t.badge:-1
  return {bag,equipped,patterns,badge}
}
export function setBadge(p,z){
  const t=p.travel
  if(!Number.isInteger(z)||!badges[z]||!completed(t,z))return false
  t.badge=t.badge===z?-1:z
  return true
}
function keepBest(p,item){
  // Keep a strongest piece per slot even when the other two slots have much higher stats.
  const {equipped,bag}=p.travel
  const all=[item,...bag],best=equipped.slice()
  for(const x of all)if(score(best[x.slot])<score(x))best[x.slot]=x
  let sale
  for(const x of all)if(best[x.slot]!==x&&(!sale||score(x)<score(sale)))sale=x
  if(sale!==item)bag[bag.indexOf(sale)]=item
  p.gold+=gearPrice(sale)
  return sale
}
export function gearDrop(p,z,rare=0,rand=Math.random,slot=pick([0,1,2],rand)){
  const dice=rand()
  const item={slot,region:z,rarity:Math.max(rare,dice<.025?3:dice<.13?2:dice<.47?1:0)}
  const t=p.travel,{equipped,bag}=t
  const found=completed(t,z)
  discover(t.patterns,item)
  let sale
  if(!equipped[slot])equipped[slot]=item
  else if(bag.length<bagSize)bag.push(item)
  else sale=keepBest(p,item)
  const info=found||!completed(t,z)?'':'✦ '+badges[z][0]+' 문장 완성　'
  const receipt=sale?gearName(sale)+' 자동 판매 +'+gearPrice(sale)+' G':''
  return info+(item===sale?receipt:rarities[item.rarity]+' · '+gearName(item)+(equipped[slot]===item?' 장착':' 획득')+(sale?'　·　'+receipt:''))
}
export function handleGear(p,i,equip){
  const {equipped,bag}=p.travel
  if(!Number.isInteger(i)||!bag[i])return false
  const [item]=bag.splice(i,1)
  if(equip){
    const prev=equipped[item.slot]
    equipped[item.slot]=item
    if(prev)bag.splice(i,0,prev)
  }else p.gold+=gearPrice(item)
  return true
}
export function upgrades(p){
  const {equipped,bag}=p.travel
  const best=equipped.slice()
  for(const item of bag)if(score(item)>score(best[item.slot]))best[item.slot]=item
  return best.filter((x,i)=>x!==equipped[i])
}
export function outfit(p){
  const picks=upgrades(p)
  for(const item of picks)handleGear(p,p.travel.bag.indexOf(item),true)
  return picks.length
}
export function saleList(t){
  return t.bag.filter(x=>x.rarity<3&&score(x)<=score(t.equipped[x.slot]))
}
export const priceOf=list=>list.reduce((n,x)=>n+gearPrice(x),0)
export function liquidate(p){
  const t=p.travel,list=saleList(t)
  if(!list.length)return false
  p.gold+=priceOf(list)
  t.bag=t.bag.filter(x=>!list.includes(x))
  return true
}
export function temperCost(item){
  return item&&item.rarity<3?{gold:(1+item.rarity)*(90+15*item.region),crystals:2+item.rarity*2}:null
}
export function temper(p,slot){
  if(!Number.isInteger(slot))return false
  const t=p.travel,item=t.equipped[slot],cost=temperCost(item)
  if(!cost||p.gold<cost.gold||p.crystals<cost.crystals)return false
  p.gold-=cost.gold
  p.crystals-=cost.crystals
  item.rarity++
  discover(t.patterns,item)
  return true
}
export const pricePattern=z=>180+z*42
export function canTailor(t,z){
  if(z<9)return !!t.visited[z]
  if(z===9)return !!t.finale
  if(z===10)return t.tide.joined
  if(z===11)return t.tide.fin===2
  return false
}
export function tailor(p,k){
  const t=p.travel,z=Math.floor(k/3),slot=k%3,price=pricePattern(z)
  if(!Number.isInteger(k)||k<0||!canTailor(t,z)||t.patterns[k]||p.gold<price||p.crystals<2)return false
  if(t.equipped[slot]&&t.bag.length>=bagSize)return false
  p.gold-=price
  p.crystals-=2
  return gearDrop(p,z,1,()=>1,slot)
}
