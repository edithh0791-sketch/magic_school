import {trainButton} from './rail-panel.js'
import {modeButton} from './trial-panel.js'
import {W,H,zoneOrder,dist} from './atlas.js'
import {districts,oceanCreatures,timetable} from './nouvel-atlas.js'
import {gamePanel} from './tidal-games.js'
import {button as btn,row} from './ui.js'
import {flags} from './progress.js'
import {tides} from './tide-patterns.js'
import {seaSprite} from './sprites.js'
import {artClass} from './reader.js'
import {tactics} from './events.js'

export const oceanTitles={
  ferry:'두 번째 편지',port:'누벨 선착장',arrival:'첫 번째 방학',district:'역 개통',
  tideJournal:'내일을 빌린 왕국',captain:'통통 선장의 항해 수첩',ward:'시각의 수호자',
  chronometer:'여덟 시각의 문',stamp:'오늘의 기록',tideVictory:'끝장이 없는 책',tideEnd:'열아홉 번째 아침',
  tideGame:'누벨의 수업',orb:'달진주 공방',stars:'별자리 연구'
}
const picture=(art,sub,title)=>`<div class="libraryTop illustration ${artClass(art)}"><div><small>${sub}</small><h3>${title}</h3></div></div>`
const inline=(...items)=>`<div class="split">${items.join('')}</div>`
const miniature=(key,i)=>`<canvas width="200" height="200" data-sprite="${key} ${i}" class="smallArt"></canvas>`
const beast=i=>miniature(...seaSprite(i))
const guest=(art,name,detail)=>`<div class="line dialogue">${art}<div><h3>${name}</h3><p>${detail}</p></div></div>`
const instructions=[
  '왕립학당 앞에서 리엔을 만나세요.',
  '등대 세 곳을 밝히고 등대에서 뻗어 나오는 불꽃을 피하세요.',
  '어린 수련 주위로 세 번 마물이 몰려와요. 봉오리를 조사하면 시작됩니다.',
  '서가 곳곳에서 동화책의 조각을 세 개 찾은 후 제본대에서 이야기를 순서대로 엮으세요.',
  '오르간 건반을 때에 맞춰 눌러 범고래의 첫 소절을 완성하세요.',
  '아기 고래를 깨워 푸른 등불과 길잡이 등불을 지나 별무덤에 데려다주세요. 도중에 역을 이용하면 처음부터 다시 인도해야 해요.',
  '첫 샘에서 시작해 제한 시간 안에 물거품 네 곳을 통과하세요. 물거품에 오를 때마다 달리기가 빨라지고 회피를 바로 쓸 수 있어요.',
  '기찻길을 따라가며 세 역을 지키고, 열차를 습격하려는 마물을 물리치세요.',
  '거울을 돌려 빛이 지나갈 길을 만드세요. 잊힌 문장 한 줄이 드러날 거예요.'
]
function map(f){
  const z=f.selection,d=districts[z],s=f.sea,h=f.b.hero
  const goal=f.objective().target
  const targets=f.map.objects.filter(o=>o.region===z&&f.available(o)&&!['shell','way'].includes(o.kind))
  const meters=o=>Math.max(1,Math.round(dist(o,h)/10))+' m'
  return `<div class="maplayout"><div>
    <div class="chart"><canvas id="chart" width="900" height="675" aria-label="누벨에서 목적지를 선택하세요"></canvas>
    ${zoneOrder.map(i=>`<button class="pin ${i===z?'chosen':''} ${s.visited[i]?'lit':''}" data-act="pin-${i}" style="left:${districts[i].x/W*100}%;top:${districts[i].y/H*100}%">${s.stamps[i]?'✦ ':s.visited[i]?'◆ ':''}${districts[i].name}</button>`).join('')}
    ${f.pin?`<i class="flag" style="left:${f.pin.x/W*100}%;top:${f.pin.y/H*100}%">✦</i>`:''}</div>
    <small>개통한 역은 열차로 오갈 수 있어요. 금빛 별은 현재 목표, 파란 별은 내 위치입니다.</small>
    </div>
    <aside class="mapInfo">
    <div><h3>${d.name}</h3><small>제2권　·　${z?'권장 Lv. '+d.rank+' · '+(s.stamps[z]?'기록 완성':s.visited[z]?'개통':'미개통'):'리엔의 학교'}</small></div>
    ${f.pin?btn('표시한 곳으로 걷기　'+meters(f.pin),'walkpin',true):''}
    ${btn(!s.visited[z]?'역까지 걷기　'+meters(d):f.fighting?'전투가 끝나면 이용할 수 있어요':z?'열차로 이동':'왕립학당으로',s.visited[z]?'warp-'+z:'walk-way'+z,!f.pin,s.visited[z]&&f.fighting)}
    <small>${instructions[z]}</small>
    ${z&&s.joined&&!s.stamps[z]&&s.visited[z]?btn('이 지역 목표 추적','track-'+z):''}
    ${row('해류의 보석함',flags(s.boxes.slice(3*z,3*z+3))+' / 3')}
    <div class="sites">${targets.map(o=>btn(o.name,'walk-'+o.id)).join('')}</div>
    ${inline(btn('항해 수첩','captain'),btn('다음 목표','journey',true,!goal))}
    ${btn('아스텔로 돌아가기','surface',false,f.fighting)}
    </aside></div>`
}
function today(f){
  const s=f.sea
  return `<div class="tidelist">${timetable.map((entry,i)=>`<button data-act="read-${54+i}" ${f.t.chapters.includes(54+i)?'':'disabled'}>
    <i class="illustration ${artClass(20+i)}"></i>
    <small>${districts[i+1].name}</small><strong>${s.stamps[i+1]?entry:'미완성'}</strong>
  </button>`).join('')}</div>`
}
function journal(f){
  const q=f.objective(),s=f.sea,z=q.target?.region
  return `<div class="record"><small>제2권　·　누벨${q.target?'　'+Math.round(dist(f.b.hero,q.target)/10)+' m':''}</small><h3>${q.title}</h3><p>${q.detail}</p></div>
    ${btn(f.guardian||f.siege?'전투 계속하기':f.arrival?'길 안내 중지':'길 찾기',f.guardian||f.siege?'close':f.arrival?'stop':'navigate',true)}
    ${z&&!f.guardian?'<p>'+instructions[z]+'</p>':''}
    ${s.joined?btn('고민 우편함　·　돌발 의뢰와 동행','postal'):''}
    ${s.joined&&s.active&&f.t.mail.track?btn('본편으로 안내 전환','mainquest'):''}
    ${row('오늘의 기록',flags(s.stamps)+' / 8')}
    ${today(f)}
    <small>여덟 역에서 잃어버린 시각을 돌려받고 학당 남쪽의 시각의 문을 여세요.</small>
    ${inline(btn('지도','map'),btn('공방','orb'),btn('항해 수첩','captain'))}
    ${btn('아스텔로 돌아가기','surface',false,f.fighting)}`
}

export function oceanPanel(kind,f){
  const s=f.sea,z=f.current?.region,d=districts[z],b=f.b
  switch(kind){
    case 'map':return map(f)
    case 'tideJournal':case 'journey':return journal(f)
    case 'tideGame':return gamePanel(f.running)
    case 'port':
      return trainButton(f)+guest(miniature('tide-actors',3),'아스텔행 잠수정','아스텔 마법학교로 돌아갑니다. 누벨의 역과 오늘의 기록은 모두 보존됩니다.')+btn('잠수정 타기','surface',true,f.fighting)
    case 'arrival':
      return picture(29,'누벨 왕립학당','지금부터 나의 첫 방학')+guest(miniature('tide-actors',0),'리엔','“여덟 시각의 기억을 가져와 줘. 첫 배가 뜨고, 꽃이 피고…… 우리가 살지 못한 그날을 돌려받자.”')+btn('리엔과 함께하기','join',true)
    case 'district':
      return picture(z+19,d.name+'　·　권장 Lv. '+d.rank,d.title)+
        guest(beast(d.boss),d.keeper,instructions[z])+
        btn(s.joined?'목표 찾기':'먼저 리엔 만나기','navigate',true)+btn('여기서 둘러보기','close')
    case 'ward':case 'chronometer':{
      const final=kind==='chronometer',part=final?0:z
      if(final&&!f.canFinish)return guest(miniature('tide-actors',4),'멈춰 버린 괘종시계','여덟 역의 기억이 채워지면, 자정 너머로 문이 열립니다.')+today(f)+btn('다음 목표','journey',true)
      const [name,hint]=tides[part]
      return `${guest(beast(final?24:d.boss),final?'잉크의 황제 미오':d.keeper,final?'계약을 둘러싼 잉크의 결계를 끊어 주세요.':s.stamps[z]?'이미 기록한 시각입니다. 다시 만나 달진주와 장비를 얻을 수 있어요.':timetable[z-1]+'의 기억을 되찾으세요.')}
        <div class="record"><small>특수 공격</small><h3>${name}</h3><p>${hint}</p></div>
        ${btn(final?'잉크의 결계에 도전하기':'시각의 수호자에 도전하기','fight-'+(final?9:z),true)}${modeButton(b)}`
    }
    case 'stamp':{
      const i=f.lastSeal
      return picture(19+i,districts[i].name,timetable[i-1]+'의 기억')+
        row('오늘의 기록',flags(s.stamps)+' / 8')+today(f)+
        inline(btn('지도로','map'),btn('다음 목표 보기','journey',true))
    }
    case 'tideVictory':
      return guest(beast(24),'미오','“나도 내일…… 늦잠이라는 걸 자 봐도 될까?”')+
        row('완성한 하루',s.victories+'회')+
        btn(s.fin===1?'리엔에게 돌아가기':'계속 모험하기',s.fin===1?'homeend':'close',true)
    case 'tideEnd':
      return picture(31,'누벨 왕립학당 · 제2권 완결','처음 맞이한 내일')+
        '<p>달력이 두 번째 장으로 넘어갔습니다. 왕국의 마물과 보석함, 아직 개척하지 않은 길이 여러분을 기다립니다.</p>'+
        row('마지막 한 글자',s.choices[2]===1?'끝':'또')+row('완결 선물','기술 점수 +1　·　강화 결정 15개')+
        trainButton(f)+inline(btn('별의 서고','library'),btn('공방','orb'),btn('다시 모험으로','close',true))
    case 'guide':case 'captain':case 'record':
      return `${picture(28,'누벨　·　해저 왕국','통통 선장의 항해 수첩')}
        ${row('개통한 역',flags(s.visited)+' / 9')}${row('오늘의 기록',flags(s.stamps)+' / 8')}
        ${row('해류의 보석함',flags(s.boxes)+' / 27')}${row('달진주',s.pearls+'개')}
        ${inline(btn('왕립학당','warp-0',false,f.fighting),btn('달진주 공방','orb'),btn('해저 지도','map',true))}
        ${s.fin===2?btn('제2권 완결 기념','tideEnd'):''}
        ${row('바다 마물',flags(s.book)+' / 24')}
        <div class="compendium">${oceanCreatures.map(([name,tactic,line],i)=>`<article class="${s.book[i]?'known':''}">${beast(i)}<div>
         <h3>${name}</h3><small>${districts[Math.floor(i/3)+1].name} · ${tactics[tactic]}</small>
        ${s.book[i]?'<p>'+line+'</p><small>만남 '+s.book[i]+'회</small>':'<small>아직 기록하지 않았어요</small>'}</div></article>`).join('')}</div>
        ${inline(btn('학생 교대','student'),btn('도감과 지난 사건','log'))}
        ${btn('아스텔로 돌아가기','surface',false,f.fighting)}`
    case 'rescue':
      return guest(miniature('tide-actors',1),'선장 통통','기록을 모두 챙겨 왔어요. 왕립학당에서 잠깐 쉬었다 다시 나갑시다.')+btn('왕립학당에서 일어나기','resurrect',true)
  }
}

