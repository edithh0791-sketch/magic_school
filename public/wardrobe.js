import {button as btn,money,row} from './ui.js'
import {
  categories,rarities,origins,gearName,gearDesc,gearPrice,gearStats,gearValue,upgrades,temperCost,
  badges,completed,totalSets,bagSize,saleList,priceOf,pricePattern,canTailor
} from './equipment.js'
import {regions} from './atlas.js'

export const shopTitles={
  equipment:'장비 보관함',patterns:'교복 도감',sewing:'왕실 재봉실',
  offer:'장비 판매',upgrade:'장비 승급'
}
const icon=(z,i)=>`<i aria-hidden="true" class="garb garb${1+Math.floor(z/4)}" style="background-position:${(z%4)*100/3}% ${50*i}%"></i>`
const itemLine=(item,more='')=>`${icon(item.region,item.slot)}<div><strong class="r${item.rarity}">${gearName(item)}</strong><small>${rarities[item.rarity]} · ${gearDesc(item)}</small>${more}</div>`
const buttons=(...list)=>'<div class="split">'+list.join('')+'</div>'
const price=({gold,crystals})=>gold.toLocaleString()+' G · 결정 '+crystals+'개'
const inTown=b=>b.field&&!b.field.fighting
const empty=(i)=>`<i class="garb empty">+</i><div><strong>${categories[i]}</strong><small>비어 있음</small></div>`
function contents(b){
  const p=b.profile,t=p.travel,offers=saleList(t),n=upgrades(p).length
  const entries=t.bag.map((x,i)=>({x,i,n:gearValue(x)-gearValue(t.equipped[x.slot])})).sort((a,b)=>b.n-a.n||b.x.rarity-a.x.rarity)
  return `${money(p.gold,p.crystals)}
    <div class="split">${btn(n?'추천 장착　'+n+'개':'추천 장착 완료','outfit',true,!n)}
    ${btn('교복 도감　'+totalSets(t)+' / '+origins.length,'patterns')}</div>
    ${t.badge>=0?row(badges[t.badge][0]+' 문장',badges[t.badge][1]):'<small>같은 지역의 세 부위를 얻으면 교복 도감에서 문장을 선택할 수 있어요.</small>'}
    ${t.equipped.map((item,i)=>`<div class="line garment">${item?itemLine(item):empty(i)}
      ${item&&item.rarity<3?btn('승급','upgrade-'+i,false,!inTown(b)):''}</div>`).join('')}
    ${row('보관 장비',t.bag.length+' / '+bagSize)}
    ${offers.length?btn('낮은 장비 정리　'+offers.length+'개 · '+priceOf(offers)+' G','offer-all'):''}
    <small>빈 부위는 자동 장착해요. 공간이 없으면 부위별 최고 장비를 남기고 가장 약한 하나를 판매해요. 승급과 문장 교체는 필드에서 전투를 마친 뒤 가능합니다.</small>
    ${entries.map(({x,i,n})=>`<div class="line garment">
       ${itemLine(x,n?'<small class="'+(n>0?'better':'worse')+'">착용 시 '+gearStats(x.slot,n)+'</small>':'')}
       <div class="tradeActions">${btn('장착','equip-'+i,n>0)}${btn('판매','offer-'+i)}</div></div>`).join('')}
    ${btn('가방으로','bag')}`
}
function ledger(b){
  const p=b.profile,t=p.travel,active=t.badge
  return `${money(p.gold,p.crystals)}
    ${row('교복 완성',totalSets(t)+' / '+origins.length)}
    <p>교복, 브로치, 장화를 한 번씩 얻으면 문장이 열려요. 팔아도 기록이 남고, 고른 문장 한 개는 어떤 장비를 입어도 작동해요. 못 찾은 부위는 재봉실에서 만들 수 있습니다.</p>
    ${inTown(b)?'':'<small class="special">필드에서 전투를 끝낸 뒤 바꿀 수 있어요.</small>'}
    <div class="tailorGrid">${origins.map((name,z)=>{
      const [title,boon,color]=badges[z]
      const ready=completed(t,z)
      const part=t.patterns.slice(z*3,z*3+3)
      const region=z<9?regions[z].name:['월식의 틈','누벨 해저','제2권 완결'][z-9]
      const caption=!canTailor(t,z)&&!ready?region+'에서 발견':ready?name+' 교복 완성':region+'　'+part.filter(Boolean).length+' / 3'
      return `<article class="record ${active===z?'active':''}" style="--dye:${color}">
        <small>${caption}</small><h3>${title} 문장</h3>
        <div class="pieces">${part.map((rank,i)=>`<div class="${rank?'r'+(rank-1):'unseen'}">${icon(z,i)}
          <small>${rank?rarities[rank-1]:'미발견'}</small></div>`).join('')}</div>
        <p>${boon}</p>${btn(ready?active===z?'사용 중 · 해제':'문장 선택':'재봉실 열기',ready?'badge-'+z:'sewing-'+z,ready&&active!==z,!inTown(b)||!ready&&!canTailor(t,z))}
      </article>`
    }).join('')}</div>
    ${btn('보관함으로','equipment')}`
}
export function wardrobe(kind,b,state){
  const p=b.profile,t=p.travel
  switch(kind){
    case 'equipment':return contents(b)
    case 'patterns':return ledger(b)
    case 'offer':{
      const batch=state==='all',list=batch?saleList(t):[t.bag[Number(state)]].filter(Boolean)
      return `${money(p.gold,p.crystals)}
        <p>${batch?'착용 중인 것과 같거나 약한 보관 장비를 정리할까요? 전설 등급은 보관함에 남겨 둡니다.':'이 장비를 판매할까요? 도감의 수집 기록은 남습니다.'}</p>
        ${row('판매 금액',list.length+'개　·　'+priceOf(list)+' G')}
        ${buttons(btn('취소','equipment'),btn('판매 확정','confirmtrade',true,!list.length))}
        ${list.map(item=>`<div class="line garment">${itemLine(item)}<b>${gearPrice(item)} G</b></div>`).join('')}`
    }
    case 'upgrade':{
      const item=t.equipped[state],cost=temperCost(item)
      if(!cost)return btn('보관함으로','equipment')
      const better={...item,rarity:item.rarity+1}
      return `${money(p.gold,p.crystals)}
        <div class="line garment">${itemLine(item)}</div><h3>승급 후</h3>
        <div class="line garment">${itemLine(better)}</div>
        ${row('필요한 재료',price(cost))}
        ${buttons(btn('취소','equipment'),btn('승급하기','temper',true,!inTown(b)||p.gold<cost.gold||p.crystals<cost.crystals))}`
    }
    case 'sewing':{
      const z=Number(state),price=pricePattern(z)
      return `${money(p.gold,p.crystals)}
        <p>${origins[z]} 교복 세트의 미발견 부위만 한 번씩 만들 수 있어요. 희귀 등급으로 완성됩니다.</p>
        ${categories.map((name,slot)=>{
          const id=z*3+slot
          const seen=t.patterns[id],full=t.bag.length>=bagSize&&t.equipped[slot]
          return `<div class="line garment">${itemLine({region:z,slot,rarity:seen?seen-1:1})}
            ${btn(seen?'수집 완료':full?'공간 부족':'제작','tailor-'+id,true,seen||full||!inTown(b)||p.gold<price||p.crystals<2)}</div>`
        }).join('')}
        ${row('한 부위 제작 비용',price+' G　·　결정 2개')}
        ${buttons(btn('교복 도감','patterns',true),btn('장비 보관함','equipment'))}`
    }
  }
}
