import {button,row,icon} from './ui.js'

export const courses=[
  ['마력 응축','전직 기술 C의 피해',6,'%'],
  ['성좌 해석','상위 기술 X의 피해',7,'%'],
  ['깊은 샘','최대 마나',8,''],
  ['소행성 띠','받는 피해 감소',2,'%'],
  ['혜성 관측','치명타 확률',1,'%'],
  ['긴 여름밤','각성 지속 시간',.4,'초']
]
export const need=rank=>rank<5?1:2
export const spentStars=stars=>stars.reduce((sum,n)=>sum+n+Math.max(0,n-5),0)
export const stars=p=>p.travel.stars[p.student]
export const availableSP=p=>{
  const t=p.travel
  const earned=p.level-1+t.seals.filter(Boolean).length+t.exams.filter(Boolean).length+Number(t.tide.fin===2)
  return earned-t.skills[p.student].reduce((a,b)=>a+b,0)-spentStars(stars(p))
}
export function study(p,i){
  const tree=stars(p)
  if(!Number.isInteger(i)||!courses[i]||p.level<10||tree[i]>=10||availableSP(p)<need(tree[i]))return false
  tree[i]++
  return true
}
export function starPanel(b){
  const p=b.profile,tree=stars(p),points=availableSP(p)
  return `<div class="line"><i class="student student${p.student}"></i><div><small>심화 마법　·　Lv. 10</small><h3>${b.student.name}의 별자리</h3></div></div>
  <p>마법서의 기본 기술과 점수를 함께 써요. 5단계까지는 1점, 이후에는 2점씩 필요합니다. 아직 배우지 않은 기술은 전직 후 강화 효과가 적용돼요.</p>
  ${row('남은 기술 점수',points+' SP')}
  ${courses.map(([name,desc,k,unit],i)=>{
    const n=tree[i],cost=need(n)
    return `<div class="line">${icon([6,4,2,8,5,7][i])}<div><strong>${name}　${n} / 10</strong>
     <small>${desc}　+${Math.round(k*n*10)/10}${unit}${n<10?' → +'+Math.round(k*(n+1)*10)/10+unit:''}</small></div>
     ${button(n===10?'완성':cost+' SP','study-'+i,true,n===10||points<cost||p.level<10)}</div>`
  }).join('')}
  <div class="split">${button('심화 점수 회수','unstudy',false,!spentStars(tree))}${button('마법서로','book',true)}</div>`
}

export const runes=[
  ['등불','보호받는 동안 첫 피격 피해 감소',18,'%'],
  ['영창','전직 기술 C의 대기 시간 감소',8,'%'],
  ['응급 처치','체력 35% 이하일 때 25초마다 자동 회복',9,'%'],
  ['기억','전투와 모험에서 얻는 경험치 증가',12,'%'],
  ['밀물','섬광 회피 시 Q 대기 시간 단축',.7,'초'],
  ['쇠뿔','치명타 피해량 증가',12,'%']
]
export const runeRank=(p,i)=>p.travel.socket.includes(i)?p.travel.runes[i]:0
export function socket(p,i){
  const t=p.travel
  if(!Number.isInteger(i)||!runes[i]||!t.runes[i])return false
  if(t.socket.includes(i)){t.socket.splice(t.socket.indexOf(i),1);return true}
  if(t.socket.length>=2)return false
  t.socket.push(i)
  return true
}
export const runeCost=rank=>6*(1+rank)
export function engrave(p,i){
  const t=p.travel,n=t.runes[i],cost=runeCost(n)
  if(t.finale!==2||!Number.isInteger(i)||!runes[i]||n>=3||t.tide.pearls<cost||p.crystals<2)return false
  t.tide.pearls-=cost
  p.crystals-=2
  t.runes[i]++
  if(!n&&t.socket.length<2)socket(p,i)
  return true
}
export function pearlShop(b){
  const p=b.profile,t=p.travel,s=t.tide
  const resting=b.field&&!b.field.fighting
  const forge=resting&&b.field.ocean&&b.field.z===0
  return `<div class="line"><canvas class="smallArt" data-sprite="tide-garden 3" width="200" height="200"></canvas>
    <div><small>달진주 ${s.pearls}개　·　강화 결정 ${p.crystals}개</small>
    <h3>${t.socket.map(i=>runes[i][0]).join(' · ')||'비어 있는 룬 두 자리'}</h3></div></div>
    <p>${forge?'결정 2개와 달진주로 룬을 새겨요. 빈자리에 자동 장착되고 두 세계에서 효력이 이어집니다.':'누벨 왕립학당에서 룬을 새길 수 있어요. 얻은 룬은 전투 중이 아닐 때 두 개까지 골라 쓸 수 있습니다.'}</p>
    ${runes.map(([name,desc,k,unit],i)=>{
      const n=t.runes[i],cost=runeCost(n),wearing=t.socket.includes(i)
      const extra=i===0?'　·　10초마다 충전':''
      const next=Math.round(k*(n+1)*10)/10
      return `<div class="record"><h3>${name}의 룬　${'◆'.repeat(n)+'◇'.repeat(3-n)}</h3>
        <p>${desc} ${n?Math.round(k*n*10)/10+unit:'0'}${n<3?' → '+next+unit:''}${extra}</p>
        <div class="split">${n?button(wearing?'장착 해제':'장착','socket-'+i,wearing,!resting||!wearing&&t.socket.length>=2):''}
        ${n<3?button((n?'강화':'각인')+' · '+cost+' 진주','etch-'+i,!n,!forge||s.pearls<cost||p.crystals<2):''}</div></div>`
    }).join('')}
    ${button('가방으로','bag')}`
}
