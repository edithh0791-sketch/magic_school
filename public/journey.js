import {starPanel,pearlShop} from './constellation.js'
import {oceanTitles,oceanPanel} from './nouvel-panel.js'
import {memoryFor,memories} from './heirlooms.js'
import {button as btn,row,icon,money} from './ui.js'
import {materials,materialNames,regions,zoneOrder,dist,notes,wildlife,bossNames,clockText,W,H} from './atlas.js'
import {flags,rarities,categories,gearName,gearDesc,gearPrice,fishNames} from './progress.js'
import {locations,tactics} from './events.js'
import {activity,talk,friends,thankYou} from './resident-panel.js'
import {villagers} from './residents.js'
import {patterns} from './patterns.js'
import {jobs} from './expedition.js'
import {art} from './art.js'

export const worldTitles={
  ...oceanTitles,crossing:'항해 준비',
  memory:'학생 외전',trial:'기억의 시련',heirloom:'소중한 기념품',activity:'마을 이야기',resident:'마을 주민',friendship:'새로운 친구',prologue:'소리가 사라진 아침',faculty:'오르 교수의 연구실',journey:'별의 악보',chapter:'전이석의 기억',
  map:'아스텔 전도',challenge:'지역 수호자',seal:'되찾은 음표',rift:'월식의 틈',finale:'월식의 노래',
  graduation:'아스텔 졸업식',equipment:'장비 보관함',guide:'마물과 물고기',hall:'별빛 기숙사',jobs:'교내 의뢰',
  fishing:'낚시터',portal:'실습 던전',rest:'기숙사',rescue:'학원으로 귀환',return:'필드로 돌아가기',
  controls:'모험 안내',record:'모험 기록',notes:'작은 연주회'
}
const mini=(key,i)=>`<canvas width="200" height="200" data-sprite="${key} ${i}" class="smallArt"></canvas>`
const beast=i=>mini(i===24?'boss':i>=12?'wild2':'wild',i%12)
const inline=(...buttons)=>`<div class="split">${buttons.join('')}</div>`
const dialog=(image,name,words)=>`<div class="line dialogue">${image}<div><h3>${name}</h3><p>${words}</p></div></div>`
const npc=(i,name,words)=>dialog(mini('campus-sprites',i),name,words)
const photo=key=>`<img class="scene" alt="" src="${art[key]?.src}">`
const distances=(b,p)=>Math.max(1,Math.round(dist(b.hero,p)/10))+' m'
function score(t){
  return `<div class="score">${notes.map((name,i)=>`<button data-act="play-${i}" class="${t.seals[i+1]?'found':''}" ${t.seals[i+1]?'':'disabled'}><b>${t.seals[i+1]?'♪':'·'}</b><span>${name}</span></button>`).join('')}</div>`
}
function map(f){
  const {b,t,selection:z}=f
  const reg=regions[z]
  const way=f.byId['way'+z]
  const pin=f.pin
  const dungeons=flags(t.exams)
  const current=f.objective(z)
  const nearest=materials.map(material=>f.map.objects.filter(o=>o.region===z&&o.material===material&&f.available(o)).sort((a,b1)=>dist(b.hero,a)-dist(b.hero,b1))[0])
  const sites=f.map.objects.filter(o=>o.region===z&&
    ['memory','resident','ferry','prof','student','alchemy','hall','school','portal','guard','fish','rift','mill'].includes(o.kind)&&f.available(o))
  return `<div class="maplayout"><div>
    <div class="chart"><canvas id="chart" width="900" height="675" aria-label="지도에서 목적지를 선택하세요"></canvas>
    ${zoneOrder.map(i=>`<button class="pin ${i===z?'chosen':''} ${t.visited[i]?'lit':''}" data-act="pin-${i}" style="left:${regions[i].x/W*100}%;top:${regions[i].y/H*100}%">${t.seals[i]?'♪ ':t.visited[i]?'◆ ':''}${regions[i].name}</button>`).join('')}
    ${pin?`<i class="flag" style="left:${pin.x/W*100}%;top:${pin.y/H*100}%">✦</i>`:''}</div>
    <small>파란 별은 내 위치, 금빛 별은 다음 목표예요. 지도의 빈 땅을 누르면 목적지를 정할 수 있어요.</small>
    </div>
    <aside class="mapInfo"><div><h3>${reg.name}</h3><small>${z?'권장 Lv. '+reg.rank+'　·　'+(t.seals[z]?'악보 복원':t.visited[z]?'전이석 활성화':'미발견'):'귀환 지점　·　실습 '+dungeons+' / 3'}</small></div>
    ${pin?btn('표시한 곳으로 걷기 · '+distances(b,pin),'walkpin',true):''}
    ${btn(!t.visited[z]?'전이석까지 걷기 · '+distances(b,way):f.fighting?'전투 중에는 전이 불가':z?'전이석으로 순간이동':'학원으로 귀환',t.visited[z]?'warp-'+z:'walk-way'+z,!pin,t.visited[z]&&f.fighting)}
    ${z&&t.enrolled&&!t.seals[z]&&t.visited[z]?btn('목표 추적 · '+current.title,'track-'+z):''}
    ${z&&t.visited[z]&&!t.seals[z]?`<small>${reg.story}</small>`:''}
    ${row('별무리 상자',t.boxes.filter(k=>k.startsWith('box'+z+'-')).length+' / 4')}
    <small>가고 싶은 곳까지 걸어가요</small>
    <div class="sites">${sites.map(o=>btn(o.name,'walk-'+o.id)).join('')}</div>
    <small>가장 가까운 채집물 찾기</small><div class="sites resources">${materialNames.map((name,i)=>btn(name,'walk-'+nearest[i]?.id,false,!nearest[i])).join('')}</div>
    ${inline(btn('모험 기록','record'),btn('악보','journey'))}
    ${t.finale===2?btn('누벨행 잠수정 찾기','walk-ferry',true):''}
    </aside></div>`
}
function gear(item){
  return `<div><strong class="r${item.rarity}">${gearName(item)}</strong><small>${rarities[item.rarity]} · ${gearDesc(item)}</small></div>`
}
export function worldPanel(kind,b){
  const f=b.field,p=b.profile,t=p.travel,o=f?.current,z=o?.region,r=regions[z]
  if(f?.ocean){
    const menu=oceanPanel(kind,f)
    if(menu!==undefined)return menu
  }
  switch(kind){
    case 'crossing':return '<p id="sailStatus">해저 항로를 준비하고 있어요.</p>'
    case 'ferry':return `<div class="libraryTop illustration part8 cell0"><div><small>제2권</small><h3>내일을 빌린 왕국</h3></div></div>
      ${dialog(mini('tide-actors',1),'선장 통통','“첫 정거장은 누벨 왕립학당입니다. 다시 아스텔로 가려면 잠수정을 찾거나 지도를 열어요.”')}
      <p>레벨, 기술과 장비는 이어집니다. 진행 중인 호위와 이어 달리기는 처음부터 다시 시작해요.</p>
      ${btn('누벨 왕국으로 출항','dive',true,f.fighting||t.finale!==2)}`
    case 'orb':return pearlShop(b)
    case 'stars':return starPanel(b)
    case 'memory':{
      const m=memoryFor(f)
      return `${dialog(mini('rivals',p.student),m.title,'기억의 주인 · '+m.boss)}
        <small>${b.student.name} 외전　·　${regions[m.region].name}</small>
        <h3>${m.site} 찾아가기</h3>
        <div class="record"><strong>${m.prize}</strong><p>${m.gift}</p></div>
        ${btn('길 찾기','navigate',true)}${btn('세계 지도','map')}`
    }
    case 'trial':{
      const m=memoryFor(f)
      return `${dialog(mini('rivals',p.student),m.boss,m.site+' · '+b.student.name+'의 기억')}
        <div class="record"><small>기억의 결계</small><h3>${m.lesson}</h3><p>${m.hint}</p></div>
        <p>결계를 풀면 잠시 상대가 움직이지 못하고, 받는 피해가 커져요. 내 마나와 별빛도 가득 차요.</p>
        ${t.memories[p.student]<3?row('첫 승리 보상',m.prize):'<small>기념품은 이미 받았어요.</small>'}
        ${btn('시련 시작','duel',true)}${btn('나중에 올게요','close')}`
    }
    case 'heirloom':{
      const m=memoryFor(f)
      return `<div class="libraryTop illustration part${4+Math.floor(p.student/4)} cell${p.student%4}"><div><small>${b.student.name} 외전　·　완료</small><h3>${m.title}</h3></div></div>
        ${row('기념품',m.prize)}
        <div class="record"><small>${b.student.name} 전용 상시 효과</small><h3>${m.gift}</h3></div>
        ${row('첫 승리','500 골드 · 결정 6개 · EXP 240')}
        ${inline(btn('학생 교대','student'),btn('모험 계속하기','close',true))}`
    }
    case 'resident':return talk(f)
    case 'activity':return activity(f)
    case 'friendship':return thankYou(f)
    case 'equipment':
      return `${money(p.gold,p.crystals)}
        <h3>착용 중</h3>
        ${t.equipped.map((item,i)=>`<div class="line">${icon([8,4,0][i])}${item?gear(item):'<div><strong>'+categories[i]+'</strong><small>비어 있음</small></div>'}</div>`).join('')}
        ${row('보관 장비',t.bag.length+' / 36')}
        <small>상자와 마물에서 장비를 얻을 수 있어요. 빈 부위에는 자동으로 장착해요. 보관함이 가득 차면 새로 얻는 장비는 골드로 교환돼요.</small>
        ${t.bag.map((item,i)=>`<div class="line">${gear(item)}${btn('장착','equip-'+i,true)}${btn(gearPrice(item)+' G 판매','sell-'+i)}</div>`).join('')}
        ${btn('가방으로','bag')}`
    case 'guide':
      return `<h3>마을의 친구들 · ${t.favors.filter(n=>n===2).length} / 8</h3><small>지역마다 전이석 동쪽에서 주민과 대화해 부탁을 들어주세요.</small>${friends(t)}${row('야생 마물',flags(t.book)+' / 24')}
        <div class="compendium">${wildlife.map(([name,tactic,size,line],i)=>{
          const region=regions.find((o,j)=>j&&(o.beasts.includes(i)||o.boss===i))
          const n=t.book[i]
          return `<article class="${n?'known':''}">${beast(i)}<div><h3>${name}</h3><small>${region.name} · ${tactics[tactic]}</small>${n?`<p>${line}</p><small>만남 ${n}회</small>`:'<small>아직 기록하지 않았어요</small>'}</div></article>`
        }).join('')}</div>
        ${row('낚시 수첩',flags(t.caught)+' / 9')}
        ${fishNames.map((s,i)=>row(regions[i].name,t.caught[i]?s+' × '+t.caught[i]:'???')).join('')}
        ${btn('사건 일지와 동행 마물','log')}`
    case 'map':return map(f)
    case 'record':
      return `${row('탐험 시간',Math.floor(t.time/60)+'분')}
      ${row('현재 시각',clockText(f.date))}
      ${row('활성화한 전이석',flags(t.visited)+' / 9')}
      ${row('연 별무리 상자',t.boxes.length+' / 36')}
      ${row('마물 도감',flags(t.book)+' / 24')}
      ${row('낚시 수첩',flags(t.caught)+' / 9')}
      ${row('학생 외전',t.memories.filter(v=>v===3).length+' / 6')}
      ${row('완료한 의뢰',t.jobs.filter(n=>n===2).length+' / '+jobs.length)}
      ${row('졸업',t.finale===2?'완료 · 월식 '+t.timesWon+'회 정화':'수업 중')}
      ${score(t)}
      ${inline(btn('도감','guide'),btn('의뢰','jobs'),btn('지도','map',true))}
      ${t.finale===2?btn('졸업식 다시 보기','graduation'):''}`
    case 'prologue':
      return `${npc(1,'오르 교수','기숙사 창가에 작은 새가 앉았단다. 열심히 지저귀는데 한 소절도 들리지 않았어. 학교 종도 마찬가지야.')}
      <p>“어젯밤 월식이 끝날 무렵, 하늘고래 아리아가 하늘에서 사라졌지. 남긴 건 여덟 조각으로 흩어진 악보뿐이야.”</p>
      <div class="record"><h3>첫 번째 음표 · 바람꽃 초원</h3><p>서쪽 초원의 전이석을 깨우고 길 잃은 달걀콩을 찾아주세요. 어느 지역부터 탐험해도 좋아요.</p></div>
      ${btn('악보를 찾아볼게요','enroll',true)}${btn('다른 학생으로 시작하기','student')}`
    case 'faculty':
      return `${npc(1,'오르 교수','수호자들이 지키던 여덟 음표를 모으고 실습 던전 세 곳을 통과하면 월식의 틈이 열릴 거야. 그 안에 아리아가 기다리고 있단다.')}
      ${score(t)}${inline(btn('실습 던전','school',true),btn('진행 중인 모험','journey'))}
      ${inline(btn('교내 의뢰','jobs'),btn('학생 교대','student'))}`
    case 'journey':{
      const q=f.objective()
      const zone=t.tracking
      return `<div class="line">${icon(5)}<div><small>${q.target?distances(b,q.target)+'　·　':''}다음 목표</small><h3>${q.title}</h3><p>${q.detail}</p></div></div>
      ${btn(f.guardian?'전투 계속하기':f.arrival?'길 안내 중지':'길 찾기',f.guardian?'close':f.arrival?'stop':'navigate',true,!q.target&&!f.arrival)}
      ${zone&&t.visited[zone]&&!t.seals[zone]?`<p>${regions[zone].story}</p>`:''}
      ${t.side||t.followMemory?btn('본편으로 안내 전환','mainquest'):''}
      ${row('흩어진 악보',flags(t.seals)+' / 8')}
      ${score(t)}
      <p>지역 수호자에게 음표 여덟 개를 받고 실습 던전 세 곳을 통과하면 잿불 분화구의 월식의 틈이 열려요.</p>
      ${row('실습 던전',flags(t.exams)+' / 3')}
      ${inline(btn('세계 지도','map'),btn('실습 던전','school'),btn('교내 의뢰','jobs'))}
      ${btn('지난 이야기 · 별의 서고','library')}`
    }
    case 'chapter':
      return `${dialog(beast(r.boss),r.title,r.story)}
      <div class="record"><small>${r.name} · 전이석 활성화</small><h3>${r.clue}</h3><small>지도를 열면 이 전이석으로 다시 이동할 수 있어요.</small></div>
      ${btn('목표까지 안내받기','navigate',true)}${btn('직접 찾아볼게요','close')}`
    case 'challenge':
      return `${dialog(beast(r.boss),bossNames[z],wildlife[r.boss][3])}
      <p>${t.seals[z]?'다시 전투해 장비와 골드를 얻을 수 있어요.':'수호자의 마력을 잠재워 ‘'+notes[z-1]+'’ 음표를 되찾으세요.'} 체력이 절반 이하가 되면 공격이 빨라져요.</p>
      <div class="record"><strong>${patterns[z][0]}</strong><p>${patterns[z][1]}</p></div>
      <small>빨간 표시가 차오르기 전에 피하세요. 너무 멀리 벗어나면 전투가 끝나요.</small>
      ${btn('수호자에 도전하기','fight-'+z,true)}`
    case 'seal':{
      const i=f.lastSeal
      return `${dialog(beast(regions[i].boss),bossNames[i],regions[i].line)}${score(t)}
      <h3>‘${notes[i-1]}’ 음표 획득 · 기술 점수 +1</h3>
      <p>다음 모험은 ‘${f.objective().title}’입니다. 지도에서 자유롭게 다른 지역을 골라도 돼요.</p>
      ${inline(btn('마법서','book'),btn('다음 목표 보기','journey',true))}`
    }
    case 'portal':{
      const l=locations[o.stage],locked=p.unlocked<o.stage
      return `${photo(l.art)}<h3>${l.name}</h3><p>${l.story}</p>
        <small>${locked?'앞선 실습을 먼저 완료해야 해요.':'세 차례의 전투를 펼치는 실습 던전이에요. 매번 새로운 사건을 만나고, 이곳으로 돌아올 수 있어요.'}</small>
        ${btn('실습 입장','stage-'+o.stage,true,locked)}${btn('다른 실습 보기','school')}`
    }
    case 'rift':
      return `${dialog(beast(24),'월식의 노래 아리아',f.canFinish?'“모든 소리를 삼키면 더는 울음소리도 없을 줄 알았어.” 금빛 고리 아래 작은 눈물이 떨어집니다.':'하늘에서 희미한 노랫소리가 들려요. 여덟 음표와 실습 증표 세 개가 필요해요.')}
      ${row('흩어진 악보',flags(t.seals)+' / 8')}${row('실습 던전',flags(t.exams)+' / 3')}
      ${f.canFinish?'<small>'+patterns[9][1]+'</small>':''}
      ${f.canFinish?btn('하늘고래에게 다가가기','fight-9',true):btn('악보 확인하기','journey',true)}`
    case 'finale':
      return `${dialog(beast(24),'하늘고래 아리아','“내가 흐느끼니까 너희가 노래를 불러 주는구나. 이제 다른 이의 목소리도 듣고 싶어.”')}
      <p>여덟 조각의 악보가 한 장으로 이어집니다. 산과 들에서 바람 소리와 작은 웃음소리가 쏟아져요.</p>
      ${t.finale===1?btn('교수님께 돌아가기','homeend',true):btn('모험 계속하기','close',true)}`
    case 'graduation':
      return `${photo('classphoto')}<div class="center"><h3>${b.student.name}, 아스텔 마법학교 졸업을 축하해요!</h3>
      <p>달걀콩의 서툰 울음, 풍차가 바람을 가르는 소리, 부두 끝에 찰싹거리는 물결. 잊고 있던 소리가 다시 모여 학교의 아침 종이 됩니다.</p></div>
      ${score(t)}<small>졸업 후에도 모험과 의뢰, 수호자 재도전, 마물 도감 수집을 계속할 수 있어요.</small>
      ${btn('제2권　·　누벨행 잠수정 찾기','walk-ferry',true)}${btn('다시, 나만의 모험으로','close')}`
    case 'hall':
      return `${photo('campus')}<h3>별빛 기숙사 · ${clockText(f.date)}</h3>
      <p>식당에서 재료를 요리하거나 아침까지 푹 쉬세요. 잠을 자면 체력과 마나가 회복돼요.</p>
      ${btn('아침까지 쉬기','sleep',true,f.fighting)}
      ${row('신선한 생선',t.fish+'마리')}
      <small>생선 1마리로 구이를 만들어 먹으면 체력을 35% 회복하고 5분간 공격 배율이 15% 올라요. 최대 15분까지 연장할 수 있어요.</small>
      ${btn('생선구이 만들기','cook',false,!t.fish||t.food>600)}
      ${inline(btn('교내 의뢰','jobs'),btn('학생 교대','student'))}`
    case 'jobs':
      return `<p>학우들과 선생님이 부탁한 일이에요. 미리 해 둔 일도 인정받을 수 있어요.</p>
        ${jobs.map((job,i)=>{
          const status=t.jobs[i],n=Math.min(job.goal,job.progress(t))
          return `<div class="line"><div><h3>${job.name}</h3><p>${job.desc}</p><small>${n} / ${job.goal}　·　${job.gold} 골드, ${job.reward}</small></div>
          ${btn(!status?'수락':status===2?'완료':n===job.goal?'보상 받기':'진행 중','job-'+i,true,status===2||status===1&&n<job.goal)}</div>`
        }).join('')}
        <h3>학생 외전</h3>
        <p>첫 전직 후, 전직과 수련에서 학생의 기억을 따라가 보세요.</p>
        ${memories.map((m,i)=>`<div class="line">${mini('rivals',i)}<div><strong>${m.title}</strong><small>${regions[m.region].name} · ${t.memories[i]===3?m.prize:!t.paths[i]?'첫 전직 필요':t.memories[i]?'진행 중':'시작 가능'}</small></div>${i===p.student?btn('전직과 수련','career'):btn('교대','swap-'+i)}</div>`).join('')}
        <h3>마을 이야기</h3>
        ${villagers.map((v,z)=>v?`<div class="line"><div><strong>${v.title}</strong><small>${regions[z].name} · ${v.name}</small></div>${btn(t.favors[z]===2?'완료':t.favors[z]?'계속':'찾아가기','residentgo-'+z,false,t.favors[z]===2)}</div>`:'').join('')}
        ${btn('모험 기록','record')}`
    case 'fishing':{
      const {center,status}=f.fishing
      return `<h3>${r.name}의 낚시터</h3>
        <p>${!status?'바늘이 초록색 구간 안에 들어오면 당기세요.':status==='miss'?'앗, 놓쳤어요! 몇 번이고 다시 도전하세요.':fishNames[z]+' 한 마리를 낚았어요!'+(z===3&&t.visited[3]&&!t.seals[3]?' 편지도 함께 건졌어요.':'')}</p>
        <div id="gauge"><div style="left:${(center-.125)*100}%"></div><i id="needle"></i></div>
        ${btn(status?'다시 던지기':'당기기　[Space]',status?'recast':'reel',true)}
        ${row('잡은 생선',t.fish+'마리')}<small>기숙사에서 생선 요리를 만들 수 있어요.</small>
        ${btn('낚시 끝내기','close')}`
    }
    case 'rescue':
      return `<h3>체력이 다했어요.</h3><p>지금까지 모은 재료, 음표, 장비는 그대로 남아요. 학원에서 체력을 회복하고 다시 출발하세요.</p>${btn('학원에서 일어나기','resurrect',true)}`
  }
}
