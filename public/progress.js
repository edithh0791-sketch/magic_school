import {availableSP,spentStars} from './constellation.js'
import {oceanData} from './nouvel-atlas.js'
import {chapterCount,isChapter,bookmark} from './chapters.js'
import {W,H,home,regions} from './atlas.js'
import {pick} from './events.js'
export const flags = (list) => list.filter(Boolean).length
export const categories=['교복','브로치','장화']
export const rarities=['일반','희귀','영웅','전설']
export const origins=['새내기','바람꽃','복사꽃','물거품','단풍잎','반딧불','눈송이','황금빛','잿불','별바다']
export const remainingSP=availableSP
export function learn(p,i){
  const skills=p.travel.skills[p.student]
  if(remainingSP(p)<=0||skills[i]>=5||!(i>=0&&i<4))return false
  skills[i]++
  return true
}
export function respec(p){
  p.travel.skills[p.student].fill(0)
}
export const gearName=item=>origins[item.region]+' '+categories[item.slot]
export const gearValue=item=>item?(item.region+1+2*item.rarity):0
export const gearDesc=item=>['최대 체력 +'+gearValue(item)*12,'치명타 확률 +'+gearValue(item)+'%','이동 속도 +'+gearValue(item)*2+'%'][item.slot]
export const gearPrice=item=>10+gearValue(item)*6
export function gearDrop(p,z,rare=0,rand=Math.random,slot=pick([0,1,2],rand)){
  const dice=rand()
  const item={slot,region:z,rarity:Math.max(rare,dice<.025?3:dice<.13?2:dice<.47?1:0)}
  const {equipped,bag}=p.travel
  if(!equipped[slot])equipped[slot]=item
  else if(bag.length<36)bag.push(item)
  else {p.gold+=gearPrice(item);return gearName(item)+' 자동 판매 · +'+gearPrice(item)+' 골드'}
  return rarities[item.rarity]+' · '+gearName(item)+(equipped[slot]===item?' 장착':' 획득')
}
export function handleGear(p,i,equip){
  const {equipped,bag}=p.travel
  if(!bag[i])return false
  const [item]=bag.splice(i,1)
  if(equip){
    const prev=equipped[item.slot]
    equipped[item.slot]=item
    if(prev)bag.splice(i,0,prev)
  }else p.gold+=gearPrice(item)
  return true
}
export const fishNames=['잉크 붕어','구름 송사리','복숭아 잉어','유리 해마','단풍 금붕어','달빛 가오리','수정 빙어','황금 메기','용암장어']
function validItem(i){
  return i&&[0,1,2].includes(i.slot)&&rarities[i.rarity]&&origins[i.region]&&Number.isInteger(i.rarity)&&Number.isInteger(i.region)
    ?{slot:i.slot,region:i.region,rarity:i.rarity}:null
}
const bound=(n,max=999999,def=0)=>Number.isFinite(n)&&n>=0&&n<=max?n:def
const integer=(n,max,def=0)=>Number.isInteger(n)?bound(n,max,def):def
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export function travelData(data,p){
  const t=data||{}
  const seals=list(9,i=>i>0&&t.seals?.[i]===true)
  const visited=list(9,i=>!i||seals[i]||t.visited?.[i]===true)
  const exams=list(3,i=>i<p.unlocked||t.exams?.[i]===true)
  const spent=p.level-1+flags(seals)+flags(exams)+Number(t.tide?.fin===2)
  const skills=list(6,i=>{
    const rank=list(4,k=>integer(t.skills?.[i]?.[k],5))
    return rank.reduce((a,b)=>a+b,0)>spent?[0,0,0,0]:rank
  })
  const stars=list(6,i=>{
    const tree=list(6,k=>p.level>=10?integer(t.stars?.[i]?.[k],10):0)
    return spentStars(tree)+skills[i].reduce((a,b)=>a+b,0)<=spent?tree:[0,0,0,0,0,0]
  })
  const runes=list(6,i=>t.finale===2?integer(t.runes?.[i],3):0)
  const socket=Array.isArray(t.socket)?[...new Set(t.socket.filter(i=>Number.isInteger(i)&&runes[i]))].slice(0,2):[]
  const bag=Array.isArray(t.bag)?t.bag.slice(0,36).map(validItem).filter(Boolean):[]
  const time=bound(t.time,1e10)
  const gathered={}
  for(const [k,v] of Object.entries(t.gathered||{})){
    if(/^node[0-8]-(?:[0-9]|1[0-8])$/.test(k)&&v>time&&bound(v,time+180))gathered[k]=v
  }
  const boxes=Array.isArray(t.boxes)?Array.from(new Set(t.boxes.filter(id=>/^box[0-8]-[0-3]$/.test(id)&&typeof id==='string'))):[]
  const chapters=Array.isArray(t.chapters)?Array.from(new Set(t.chapters.filter(isChapter))):[]
  const progress=list(9,i=>seals[i]?regions[i].goal:integer(t.progress?.[i],regions[i].goal||0))
  if(progress[6]<3&&!bound(t.timer,40))progress[6]=0
  return {
    stars,runes,socket,
    tide:oceanData(t.tide,t.finale===2),
    x:bound(t.x,W,home.x),y:bound(t.y,H,home.y),time,offset:bound(t.offset,1440),
    hp:bound(t.hp,10000),mp:bound(t.mp,300,150),energy:bound(t.energy,100),
    decisions:list(4,i=>integer(t.decisions?.[i],i===3?3:2)),
    endings:list(3,i=>t.endings?.[i]===true),
    chapters,bookmark:bookmark(t.bookmark,chapters),
    narrator:list(chapterCount,i=>integer(t.narrator?.[i],5,p.student)),
    memories:list(6,i=>integer(t.memories?.[i],3)),
    followMemory:t.followMemory===true,
    paths:list(6,i=>integer(t.paths?.[i],p.level<5?0:p.level<12?2:4)),
    training:list(6,i=>integer(t.training?.[i],3)),
    enrolled:t.enrolled===true,visited,seals,exams,progress,skills,
    tracking:integer(t.tracking,8,1),timer:bound(t.timer,40),
    escort:!progress[1]&&t.escort===true,
    boxes,gathered,book:list(24,i=>integer(t.book?.[i])),
    caught:list(9,i=>integer(t.caught?.[i])),fish:integer(t.fish),food:bound(t.food,900),
    bag,equipped:list(3,i=>t.equipped?.[i]?.slot===i?validItem(t.equipped[i]):null),
    finale:integer(t.finale,2),timesWon:integer(t.timesWon),
    favors:list(9,i=>integer(t.favors?.[i],2)),
    side:integer(t.side,8),post:integer(t.post,7),cubs:integer(t.cubs,7),rescued:integer(t.rescued,3),
    friend:integer(t.friend,8),
    jobs:list(5,i=>integer(t.jobs?.[i],2)),kills:integer(t.kills),harvests:integer(t.harvests),cooked:integer(t.cooked)
  }
}
