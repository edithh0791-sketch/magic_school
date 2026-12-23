import {sealHint} from './sky-seals.js'
import {goals,weather} from './sky-battle.js'
import {schools,lines,marks,activeLine,bossSprite,canReturn,routeCount,nextStop,skyComplete} from './skyways.js'
import {artClass} from './reader.js'
import {button as btn,row} from './ui.js'
export const railTitles={
  rail:'하늘 열차　·　여섯 노선',railArrival:'수업 초대장',railBuff:'열차의 가호',railChoice:'답장 보내기',
  railInfo:'수업과 수호자',railVictory:'도착한 답장',railResult:'돌아오는 기차',railLoss:'잠시 정차합니다',railCancel:'수업 중단',boarding:'차표 확인 중'
}
export const trainButton=f=>f?.t.tide.fin===2?btn('제3권　·　하늘 열차　'+f.t.sky.order.length+' / 18','train',true,f.fighting):''
const picture=id=>`<canvas width="208" height="208" data-sprite="${bossSprite(id).join(' ')}"></canvas>`
const time=ticks=>(ticks/10).toFixed(1)+'초'
const track=(s,i)=>{
 const r=lines[i]
 const count=marks(s,i)
 const stops=schools.slice(i*3,i*3+3).map(sc=>{
   const done=s.stamps[sc.id]
   return `<button data-act="station-${sc.id}" class="station ${done?'posted':''}">
      <i class="illustration ${artClass(32+sc.id)}"></i>
      ${picture(sc.id)}<span>${sc.name}</span>${done?'<b>✓</b>':''}</button>`
 }).join('')
 return `<section style="--rail:${r.color}">
    <button class="trackLabel" data-act="railBuff"><strong>${r.name}선</strong>
    <small>${count>=2?'✦ ':''}${count} / 3</small></button>${stops}</section>`
}
function map(t){
 const s=t.sky,buff=activeLine(t)
 return `<div class="railChart">
    <div class="railTitle"><strong>${s.stamps[18]?skyComplete(s)?'모든 편지 배달 완료':'남겨진 승차권 찾기':'노선마다 답장을 두 통씩 모으세요'}</strong>
      <span>답장　${s.order.length} / 18</span></div>
    ${lines.map((_,i)=>track(s,i)).join('')}
    <div class="railActions">
      ${btn('가호　·　'+(buff?.skill??'선택하기'),'railBuff')}
      ${btn(s.stamps[18]?'반송국 다시 도전':'반송국행　'+routeCount(s)+' / 6','station-18',true,!canReturn(s))}
    </div>
  </div>`
}
function blessing(t){
 const s=t.sky
 return `<p>한 노선에서 두 학교를 마치면 가호가 열려요. 세 학교를 마치면 강화됩니다. 선택한 가호는 모든 전투에서 각성 [F]을 쓸 때 함께 발동해요.</p>
   ${lines.map((r,i)=>{
     const n=marks(s,i),used=i===s.line
     return `<div class="line"><div><small style="color:${r.color}">${r.name}선　·　${n} / 3</small><h3>${r.skill}${n===3?'　✦':''}</h3>
       <p>${r.description}</p><small>${n===3?'강화됨':'강화 시'}　·　${r.master}</small></div>
       ${btn(used?'적용 중':n<2?'잠김':'선택','bless-'+i,!used,used||n<2)}</div>`
   }).join('')}
   ${btn('노선표','rail',true)}`
}
function ticket(sc){
 return `<div class="schoolCard illustration ${artClass(32+sc.id)}">
   <div><small>${sc.id===18?'종착역':lines[sc.line].name+'선'}　·　${sc.host}</small>
     <h3>${sc.name}</h3></div>${picture(sc.id)}</div>`
}
export function railPanel(kind,b,result){
 const t=b.profile.travel,s=t.sky
 const id=b.sky?.id??s.dest,sc=schools[id],done=s.stamps[id],next=nextStop(s)
 const task=`<div class="record"><h3>1교시　·　${sc.task}</h3><p>${goals[sc.lesson]} 잉크 마물도 모두 물리쳐야 해요.</p>
   <small>목표 버튼 또는 V를 누르면 다음 위치로 이동해요.</small></div>`
 const boss=`<div class="record"><h3>2교시　·　${sc.boss}</h3><p>${sc.attack}　·　${sc.hint}</p><small>봉인　·　${sc.id===18?"가면, 바람의 문, 유성을 차례로 찾아가세요.":sealHint[sc.line]} 해제하면 각성이 충전돼요.</small></div>`
 const strategy=done===1?'소포':'손편지'
 switch(kind){
  case 'boarding':return '<p>차장이 노선표를 펼치고 있어요.</p>'
  case 'rail':return map(t)
  case 'railBuff':return blessing(t)
  case 'railArrival':return `${ticket(sc)}
    ${done?row((id===18?'종착역':strategy)+'　·　'+s.wins[id]+'회', '최단 '+time(s.times[id])):s.stamps[18]?'<small>남겨진 승차권으로 열차가 지나온 날의 기억을 따라갑니다.</small>':''}
    ${task}${boss}
    <small>${done?'처음 보낸 답장이 서고에 남습니다. 재도전 보상은 장비와 진주 1개예요.':'첫 승리　·　'+(id===18?'전설 장비와 진주 9개':'우편기사 장비와 진주 3개')}</small>
    <div class="split">${btn('노선표','rail')}${btn(done?'다시 도전':'수업 시작','board',true)}</div>`
  case 'railChoice':return `${ticket(sc)}${boss}
    <p>${id===18?'이레에게 건넬 마지막 답장입니다.':'답장에 힘을 담아 수호자에게 맞서세요.'} 별빛이 가득 차고 기술이 다시 준비됩니다.</p>
    <button data-act="reply-1" class="decision"><strong>작은 소포</strong><span>체력 전부 회복　·　받는 피해 30% 감소</span></button>
    <button data-act="reply-2" class="decision"><strong>손편지</strong><span>공격 배율 +25%　·　현재 체력으로 도전</span></button>`
  case 'railResult':{
    const gift=result?.id===id?result:null
    const n=marks(s,sc.line)
    return `${ticket(sc)}
       <h3>${id===18?'종착역　·　제3권 완결':sc.host+'의 '+strategy+'　·　'+s.order.length+' / 18'}</h3>
       ${gift?row('이번 운행',time(gift.ticks))+row('획득',gift.gold+' G　·　'+gift.exp+' XP　·　진주 '+gift.pearls)+'<p>'+gift.gear+'</p>':''}
       ${row('최단 시간',time(s.times[id]))}
       ${id!==18&&n>=2?btn(lines[sc.line].skill+'　·　'+(n>=3?'강화 완료':'가호 확인'),'railBuff'):''}
       ${next<0?'<p>모든 답장이 도착했습니다. 서고에서 열여덟 학교의 이야기와 후일담을 언제든지 읽을 수 있어요.</p>':btn('다음 추천　·　'+schools[next].name,'station-'+next,true)}
       <div class="split">${btn('노선표','rail')}${btn('필드로','close')}</div>`
  }
  case 'railLoss':return `${ticket(sc)}<p>열차로 돌아왔습니다. 같은 학교에서 새 수업을 시작하거나, 잠시 필드에 내려 장비와 기술을 점검하세요.</p>${boss}
      <div class="split">${btn('노선표','disembark')}${btn('다시 도전','board',true)}</div>`
  case 'railCancel':return `<p>이번 수업의 진행은 사라집니다. 얻은 경험치와 골드, 이미 보낸 답장은 그대로 남아요.</p>
       <div class="split">${btn('노선표로','disembark')}${btn('계속하기','close',true)}</div>`
  case 'railInfo':{
    const w=weather[b.sky.weather]
    return `${ticket(sc)}${row('오늘의 하늘',w[0])}<p>${w[1]}</p>${b.wave===1?task:boss}
      <div class="split">${btn('수업 중단','railCancel')}${btn('계속하기','close',true)}</div>`
  }
 }
}
