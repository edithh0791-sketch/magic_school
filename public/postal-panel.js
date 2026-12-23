import {dispatch,interval,couriers,bondLevel} from './couriers.js'
import {button as btn,row} from './ui.js'
import {bondEffects,elements} from './events.js'
import {dist} from './atlas.js'

export const postalTitles={
  postal:'고민 우편함',postcard:'배달부의 부탁',posted:'답장이 도착했어요',
  recipient:'어떤 편지로 전할까요?',stamps:'마지막 도장',club:'마물 우편단'
}
const portrait=(i)=>`<canvas class="smallArt" width="210" height="210" data-sprite="couriers ${i}"></canvas>`
const say=(i,quote)=>`<div class="line dialogue">${portrait(i)}<div><h3>${couriers[i].name}</h3><p>“${quote}”</p></div></div>`
const buttons=(...list)=>'<div class="split">'+list.join('')+'</div>'
const stars=n=>'★'.repeat(bondLevel(n))+'☆'.repeat(3-bondLevel(n))
const ability=i=>elements[couriers[i].element][0]+' · '+bondEffects[couriers[i].element]
function board(f){
  const {mail:m}=f,d=m.data
  if(!m.enabled)return '<p>'+(f.ocean?'왕립학당의 리엔과 만나면':'오르 교수에게 첫 모험을 받으면')+' 배달부들이 나타나요.</p>'+btn('다음 목표','journey',true)
  m.refresh()
  const seconds=Math.ceil(interval-f.t.time%interval)
  const blocked=f.guardian||f.siege
  const taken=d.accepted!==null
  return `${row('다음 배달부 도착',seconds+'초 뒤')}
    <small>지도에서 분홍색 별을 찾아보세요. 시간이 흘러도 수락한 의뢰는 남아 있어요. 재접속이나 전이 후에는 물건을 다시 받아야 합니다.</small>
    ${taken&&!m.local?'<p>다른 세계에서 진행 중인 의뢰가 있어요. 그곳으로 돌아가거나 의뢰를 취소하세요.</p>':''}
    ${m.table.map(x=>{
      const mine=x.id===d.accepted,target=m.hosts.find(o=>o.letterId===x.id)
      const name=mine&&m.step?target.name:x.letter.name
      return `<div class="line mailing">${portrait(x.guest)}
        <div><small>${f.areas[x.region].name}　·　${Math.round(dist(f.b.hero,target)/10)} m</small>
        <h3>${mine?'✦ ':''}${x.title}</h3><p>${name}　${stars(d.bonds[x.guest])}</p></div>
        ${btn(mine?'계속하기':'편지 읽기',(mine?'followpost-':'preview-')+x.id,mine||!taken,!!blocked)}</div>`
    }).join('')}
    ${!m.table.length?'<p>이번에 도착한 편지를 모두 전했습니다. 잠시 뒤에 다시 만나요.</p>':''}
    ${taken?buttons(btn(d.track&&m.local?'안내 잠시 끄기':'본편 보기','mainquest'),btn('의뢰 취소','droporder',false,!!blocked)):''}
    ${buttons(btn('우편단 동행　'+d.bonds.filter(Boolean).length+' / 12','club',true),btn('지도','map'))}`
}
function letter(f){
  const m=f.mail,x=dispatch(m.data.seed,m.selected)
  const o=m.hosts.find(s=>s.letterId===m.selected)
  const here=o&&dist(o,f.b.hero)<=f.reach(o)
  const taken=m.data.accepted!==null&&x.id!==m.data.accepted
  const help=['짐을 받을게요','별비를 불러요','대련 시작','한 판 해요'][x.kind]
  return `${say(x.guest,x.letter.opening)}
    <div class="record"><small>${f.areas[x.region].name} · 마물 우편단</small><h3>${x.title}</h3>
      <p>${x.instructions}</p>
      ${x.kind===0?row('받는 이',couriers[x.recipient].name):''}
      ${x.kind===1?row('제한 시간',(f.b.difficulty===0?52:33)+'초'):''}</div>
    ${row('보상',95+x.region*16+' G · 결정 · 장비 · 친밀도')}
    <small>첫 부탁을 들어주면 이 마물을 동료로 맞이할 수 있어요.</small>
    ${btn(taken?'다른 의뢰를 진행 중이에요':here?help:'수락하고 찾아가기','followpost-'+x.id,true,taken||!o||!!f.guardian)}
    ${btn('다른 편지 보기','postal')}`
}
function stamps(f){
  const g=f.mail.game,x=f.mail.current
  const results=g.turns.map((n,i)=>`<span class="postmark ${i%2?'other':''}">${'✦'.repeat(n)}</span>`).join('')
  return `${say(x.guest,'한 번에 한 개, 두 개, 세 개까지. '+g.target+'번째 우표를 찍는 사람이 이기는 거야!')}
    <small>금색은 내 도장, 분홍색은 마물의 도장이에요. 남은 수보다 많이 찍을 수 없어요.</small>
    <div class="record">
    ${row('남은 우표',g.target-g.count+'장')}
    <div class="postmarks">${results}</div>
    ${g.turns.length?row(x.letter.name,g.turns.at(-1)+'개를 찍었어요'):''}
    </div>
    ${g.lost?'<p>한 번 더 해 볼까요? 내 차례를 끝낼 때 남는 우표를 4의 배수로 맞춰 보세요.</p>'+btn('다시 도전','followpost-'+x.id,true)
      :buttons(...[1,2,3].map(n=>btn(n+'개','pressstamp-'+n,true,g.count+n>g.target)))}`
}
function club(f){
  const d=f.mail.data
  return `${row('우편단 친구',d.bonds.filter(Boolean).length+' / 12')}
    <p>첫 의뢰를 마친 배달부와 함께 싸울 수 있어요. 세 번과 여섯 번 도와주면 공격력이 35%씩 오르고 공격 간격이 0.6초씩 짧아져요.</p>
    <div class="compendium postfriends">${couriers.map(({name},i)=>{
      const n=d.bonds[i],on=d.partner===i
      return `<article class="${n?'known':''}">${portrait(i)}<div>
        <h3>${name}</h3><small>${stars(n)}　${n}회</small>
        <p>${ability(i)}</p>${btn(on?'동행 해제':n?'동행하기':'아직 만나지 못했어요','mailpet-'+i,!on&&!f.fighting,!n||f.fighting)}</div>
      </article>`
    }).join('')}</div>
    ${btn('고민 우편함으로','postal')}`
}
export function postalPanel(kind,f){
  const m=f.mail
  switch(kind){
    case 'postal':return board(f)
    case 'postcard':return letter(f)
    case 'stamps':return stamps(f)
    case 'club':return club(f)
    case 'recipient':{
      const x=m.current
      return `${say(x.recipient,'나를 찾아왔어? 설마…… '+x.letter.parcel+'!')}
        <p>어떤 방법으로 마음을 전할까요?</p>
        ${btn('정성껏 포장해서 전하기 · 골드 +70','deliver-1')}
        ${btn('손으로 쓴 안부를 더하기 · 결정 +2','deliver-2')}`
    }
    case 'posted':{
      const {x,option,gold,gems,gear,pearls}=m.reward,n=m.data.bonds[x.guest]
      return `${say(x.guest,x.letter.closing)}
        ${option?'<small>'+(option===1?'수취인은 포장지를 곱게 접어 책갈피로 삼았어요.':'수취인은 쑥스러운 얼굴로 답장을 부탁했어요.')+'</small>':''}
        ${row('답례',gold+' G　·　결정 '+gems+'개'+(pearls?' · 달진주 '+pearls+'개':''))}
        <p>${gear}</p>
        <div class="record"><h3>${n===1?'새 동료　·　':''}${x.letter.name}</h3>
        <small>${stars(n)}　·　함께한 의뢰 ${n}회</small><p>${ability(x.guest)}</p></div>
        ${m.data.partner!==x.guest?btn('함께 가자!','mailpet-'+x.guest,true,f.fighting):''}
        ${buttons(btn('우편단 보기','club'),btn('모험으로','close'))}`
    }
  }
}
