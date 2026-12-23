import {dormTitles,dormPanel,mealStatus} from './dorm-panel.js'
import {stable} from './mounts.js'
import {scores,selectScore} from './score.js'
import {railPanel,railTitles,trainButton} from './rail-panel.js'
import {postalTitles,postalPanel} from './postal-panel.js'
import {modePanel,modeButton,medalPanel} from './trial-panel.js'
import {wardrobe,shopTitles} from './wardrobe.js'
import {library} from './reader.js'
import {roster,career,unlockedSkills} from './career-panel.js'
import { art } from './art.js'
import { recipes, canCraft } from './campus.js'
import { students, xpGoal } from './game.js'
import { locations, gifts, elements, tactics, missions, bondEffects } from './events.js'
import { reasons } from './director.js'

import {icon,button,row,money} from './ui.js'
import {worldTitles,worldPanel} from './journey.js'
import {remainingSP} from './progress.js'
const text = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const source = (entry) => (entry.source === 'codex' ? 'Codex CLI' : '로컬 생성')
const record = ({ event: e, letter, ...entry }) =>
  `<div class="record"><small>${source(entry)} · ${text(e.monster)} · ${tactics[e.tactic]}</small><h3>${text(e.title)}</h3><p>${text(e.story)}</p><small>${text(e['option' + letter])} · ${gifts[e['gift' + letter]]}</small></div>`
const choices = (entry) => {
  const e = entry.event
  return `<canvas class="scene" width="900" height="323" aria-label="마물 등장"></canvas>
    <div><div class="row"><h3>${text(e.title)}</h3><span class="pill">${source(entry)}</span></div>
    <p>${text(e.story)}</p></div>
    <div><strong>${text(e.monster)} · ${tactics[e.tactic]}</strong><small>${elements[e.element][0]} 속성 · ${elements[e.element][3]}</small><small class="special">✦ 특별 과제 · ${missions[e.mission].instruction}</small></div>
    ${['A', 'B'].map((l) => `<button class="choice" data-act="choose-${l}"><strong>${text(e['option' + l])}</strong><small>${gifts[e['gift' + l]]}</small></button>`).join('')}`
}
export const titles = {
  ...railTitles,stable:'별바람 마굿간',admission:'학생 명부',
  ...shopTitles,...postalTitles,
  mode:'난이도와 전투 규칙',medals:'시련 훈장',
  ...worldTitles,...dormTitles,
  student: '학생 교대',
  career:'전직과 수련',
  library:'별의 서고',
  alchemy: '포포의 연금술',
  leave: '학교로 돌아가기',
  help: '조작법',
  quest: '실습 과제',
  bag: '학생 가방',
  book: '마법서',
  log: '마법 일지',
  school: '아스텔 마법학교',
  settings: '일시정지',
  saves:'모험 기록 관리',restore:'기록 불러오기',
  choice: '돌발 사건',
  won: '실습 완료',
  lost: '실습 실패',
  confirm: '실습 변경',
}
export function panelHTML(kind, b, prefs, director, logs, toStage, {shelf, trade, railResult, fresh}={}) {
  if(dormTitles[kind]&&b.field)return dormPanel(kind,b.field)
  if(railTitles[kind])return railPanel(kind,b,railResult)
  if(b.sky&&(kind==='school'||kind==='quest'))return railPanel('railInfo',b)
  if(postalTitles[kind]&&b.field)return postalPanel(kind,b.field)
  if(shopTitles[kind])return wardrobe(kind,b,trade)
  const world=worldPanel(kind,b)
  if(world!==undefined)return world
  const spells = b.student.skills,
    p = b.profile,
    loc = locations[b.stage],
    h = b.hero,
    entry = director.entry || b.records.at(-1)
  const slider=(key,label)=>`<label class="volumeSlider"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${prefs[key]??70}" data-level="${key}"><output>${prefs[key]??70}%</output></label>`
  const toggle = (key, label, desc) =>
    `<div class="line"><div>${label}<small>${desc}</small></div><button role="switch" aria-label="${label}" aria-checked="${prefs[key]}" class="switch" data-act="toggle-${key}"></button></div>`
  const status = !prefs.ai
    ? '로컬 사건만 생성합니다.'
    : director.waiting
      ? '다음 사건을 생성 중이에요.'
      : entry
        ? entry.source === 'codex'
          ? 'Codex CLI가 사건을 생성했어요.'
          : (reasons[entry.reason] || reasons.cli) + ' 로컬 사건으로 진행합니다.'
        : prefs.ai
          ? '전투 중에 다음 사건을 요청합니다.'
          : '로컬 사건만 생성합니다.'
  switch (kind) {
    case 'stable':return b.field?stable(b.field):''
    case 'mode':return modePanel(b)
    case 'medals':return medalPanel(p.travel)
    case 'library':return library(p,shelf)
    case 'help':
      return `
      <p>${b.field?'퀘스트를 누르면 다음 목표까지 길을 안내해요. NPC나 채집물을 직접 눌러도 좋아요.':'세 차례의 마물 습격을 막으세요. 이동하거나 공격하면 전투가 시작돼요.'}</p>
      ${b.field?row('상호작용 · 목표까지 자동 이동','G · V'):''}
      ${b.field?row('고민 우편함 · 마물 우편단','N')+row('탑승과 내리기 · 마굿간','Shift · Y'):''}
      ${b.field?row('기숙사 · 방 꾸미기 · 친구 초대','O'):''}
      ${row('공명 마법　·　친구와 식사 후 12회 명중','2')}
      ${row('이동', 'W A S D · 방향키 · 우클릭')}
      ${row('기본 공격 · 길게 눌러 연사', 'Z · 마우스 왼쪽')}
      ${row('주력 기술 · 범위 기술 · 방어', 'Q · E · R')}
      ${row('전직 기술 · 상위 기술 · 전직','C · X · P')}
      ${row('각성 · 회피 · 물약', 'F · Space · 1')}
      ${row('가방 · 마법서 · 실습', 'I · K · T')}
      ${b.field?row('세계 지도 · 마물 도감 · 학생 교대','M · B · U'):''}
      ${row('마법 일지 · 별의 서고 · 일시정지', 'J · L · Esc')}
      <p>적을 클릭하면 우선 조준해요. 빨간 공격 예고에서 빠르게 벗어나세요. 피해를 주면 별빛이 모여요.</p>
      <small>터치 화면에서는 왼쪽 조이스틱으로 움직이고 기술 아이콘을 누르세요. 메뉴를 열면 전투가 멈춰요.</small>
      ${modeButton(b)}
      ${button('확인', 'close', true)}`
    case 'student':return roster(b)
    case 'career':return career(b)
    case 'alchemy':
      return `
      <p>포포 · “들판 곳곳에서 재료를 모아 와! 채집한 재료는 65초쯤 지나면 다시 자란단다.”</p>
      <div class="currency">별꽃 × ${p.flowers}　버섯 × ${p.mushrooms}　태양석 × ${p.amber}</div>
      ${Object.entries(recipes)
        .map(
          ([key, r], i) =>
            `<div class="line">${icon([2, 4, 3][i])}<div><strong>${r.title}</strong><small>${r.desc}</small></div>${button('제작', 'craft-' + key, true, !canCraft(p, r))}</div>`
        )
        .join('')}
      ${money(p.gold, p.crystals, p.potions)}
      ${button('가방과 장비', 'bag')}`
    case 'leave':
      return `
      <p>교내 광장으로 돌아갈까요? 지금까지 얻은 재화와 레벨은 유지되고 진행 중인 실습은 종료돼요.</p>
      <div class="split">${button('취소', 'close')}${button('학교로 이동', 'campus', true)}</div>`
    case 'settings':
      return `
      ${modeButton(b)}
      ${toggle('sound', '효과음', '공격과 회복, 아이템 획득 소리')}
      ${prefs.sound?slider('effectsVolume','효과음 크기'):''}
      ${toggle('music', '배경 음악', '♪ '+(scores[selectScore(b,'')]?.title??'별의 악보'))}
      ${prefs.music?slider('musicVolume','배경 음악 크기'):''}
      ${toggle('shake', '화면 효과', '피격과 마법 폭발 시 화면 흔들림, 주변 입자')}
      ${b.field?toggle('auto','길 안내 중 달리기','걷는 대신 이동 기술을 자동으로 사용합니다.'):''}
      ${!!globalThis.astelArt ? '<p>오프라인판 · Codex CLI를 사용하려면 서버판을 실행하세요.</p>' : toggle('ai', 'Codex CLI 사건 생성', '전투 수치를 서버의 CLI로 전송합니다. 계정 사용량이 발생할 수 있어요. 연결에 실패하면 로컬에서 생성해요.')}
      <small>${status}</small>
      <div class="split">${button('조작법', 'help')}${fresh?'':b.field?button('모험 기록','record'):b.sky?button('수업 안내','railInfo'):b.state === 'campus' ? button('실습 입장', 'school') : button('다시 시작', 'stage-' + b.stage)}</div>
      ${fresh?'':b.field?button('기록 관리 · 저장과 불러오기','saves',false,b.field.fighting):'<small>필드로 돌아가면 기록을 관리할 수 있어요.</small>'}
      ${button(fresh?'입학 화면으로':'계속하기', 'close', true)}`
    case 'bag':
      return `
      <div class="line">${icon(6)}<div><h3>Lv. ${p.level} ${b.student.name} · ${b.title}</h3><small>경험치 ${p.xp} / ${xpGoal(p.level)}　·　최고 연타 ${p.best}</small></div></div>
      ${money(p.gold, p.crystals, p.potions)}
      ${row('체력 · 마나', Math.ceil(h.hp) + ' / ' + b.hpMax + '　·　' + Math.ceil(h.mp) + ' / ' + b.mpMax)}
      ${row('공격 배율 · 치명타', Math.round(b.power * 100) + '% · '+Math.round(b.critChance*100)+'%')}
      ${p.travel.food>0?row('생선구이 · 공격 +15%',Math.ceil(p.travel.food)+'초'):''}
      ${mealStatus(p.travel.dorm)}
      ${row('별꽃 · 버섯 · 태양석',p.flowers+' · '+p.mushrooms+' · '+p.amber)}
      <div class="split">${button('장비 보관함 · '+p.travel.bag.length,'equipment',true)}${button('마물 도감','guide')}</div>
      ${p.travel.finale===2?button('달진주 공방　·　룬 '+p.travel.socket.length+' / 2','orb'):''}
      <div class="line">${icon(6)}<div><strong>${b.student.gear} +${p.wand}</strong><small>${p.wand === 12 ? '최고 단계' : '무기 공격력 +9% · ' + 60 * (p.wand + 1) + ' 골드, 결정 1개'}</small></div>${button('강화', 'wand', true, p.gold < 60 * (p.wand + 1) || !p.crystals || p.wand >= 12)}</div>
      <div class="line">${icon(2)}<div><strong>회복 물약 × ${p.potions}</strong><small>체력 45% 회복 · 개당 30 골드</small></div>${button('구매', 'potion', true, p.gold < 30 || p.potions >= 99)}</div>
      <small>필드 위치와 모험 기록, 장비와 재화는 이 브라우저에 자동 저장돼요. 실습 보상 효과는 해당 실습이 끝나면 사라져요.</small>`
    case 'book':
      return button('전직과 수련　·　'+b.title,'career',true)+button('별자리 연구　·　심화 마법 Lv. 10','stars',false,p.level<10)+unlockedSkills(p)+row('남은 기술 점수',remainingSP(p)+' SP')+'<small>레벨, 음표와 실습 증표로 기술 점수를 얻어요. 학생별로 자유롭게 분배하세요. 기본 공격과 Q · E는 단계당 피해 +9%, R은 대기 시간 −9%예요.</small>'+spells
        .map(
          (s, i) =>
            `<div class="line">${i < 6 ? '<i class="spell-image s' + i + '"></i>' : icon(2)}<div><strong>${s.name}　[ ${s.key} ]</strong><small>${s.mp ? '마나 ' + s.mp + ' · ' : ''}기본 대기 시간 ${s.cd}초</small><p>${s.desc}</p></div>${i<4?button('+'+b.rank[i]+' / 5','learn-'+i,true,!remainingSP(p)||b.rank[i]>=5):''}</div>`
        )
        .join('')+button('기술 점수 다시 분배하기','respec',false,!b.rank.some(Boolean))
    case 'quest':
      if(b.field)return worldPanel('journey',b)
      if (b.state === 'campus')
        return `
      <p>학교에서는 학생을 바꾸거나, 재료를 채집해 연금술을 배울 수 있어요. 인물이나 재료를 누르면 다가가서 상호작용해요.</p>
      ${row('별꽃 · 복숭아버섯 · 태양석', p.flowers + ' · ' + p.mushrooms + ' · ' + p.amber)}
      ${button('실습 입장', 'school', true)}
      ${button('연금술', 'alchemy')}
      ${button('학생 교대', 'student')}`
      return `
      <div class="line">${icon(5)}<div><small>${loc.name} · WAVE ${b.wave} / 3</small><h3>${loc.quest}</h3></div></div>
      <p>${loc.story} 두 번의 돌발 사건을 해결하고 마지막에 나타나는 수호자를 물리치세요.</p>
      ${row('이번 웨이브 마물 처치', b.total - b.enemies.length + ' / ' + b.total)}
      ${b.event ? `<div class="record"><h3>${text(b.event.monster)} · ${tactics[b.event.tactic]}</h3><p>${elements[b.event.element][3]}</p></div>` : ''}
      ${b.mission ? `<div class="record"><h3>특별 과제 · ${b.mission.done ? '완료' : b.mission.name}</h3><p>${b.mission.instruction}</p><small>보상 · 35 골드와 강화 결정 1개</small></div>` : ''}
      ${b.buffs.map((k) => '<small>✦ ' + gifts[k] + '</small>').join('')}
      ${row('완료 보상', '100 골드 · 결정 2개 · EXP 50')}
      ${button('조작법', 'help')}`
    case 'school':
      return `
      ${trainButton(b.field)}
      <p>오르 교수 · “수호자를 물리치면 다음 장소의 문이 열린단다. 무사히 돌아오렴!”</p>
      ${locations
        .map(
          (
            l,
            i
          ) => `<button data-act="stage-${i}" class="stage" style="background-image:linear-gradient(90deg,#07183cd9,#15284c66),url(${art[l.art].src})" ${p.unlocked < i ? 'disabled' : ''}>
      <span>0${i + 1}　${l.name}${p.travel.exams[i]?' ✓':''}</span><span>${p.unlocked < i ? '잠김' : i === b.stage && !b.field&&b.state !== 'campus' ? '다시 시작' : '입장　›'}</span></button>`
        )
        .join('')}
      ${row('누적 실습 완료', p.wins + '회')}
      ${b.field?'<div class="split">'+button('별빛 기숙사　·　O','hall',false,b.field.fighting)+button('마굿간　·　Y','stable')+'</div>':''}
      ${b.field?'<div class="split">'+button('학생 교대','student')+(b.field.ocean?button('아스텔','surface',false,b.field.fighting):button('교내 의뢰','jobs'))+button('귀환','warp-0',false,b.field.fighting)+'</div>':button('모험으로 복귀','leave')}`
    case 'confirm':
      return `
      <p>${locations[toStage].name}에서 실습을 새로 시작할까요? 진행 중인 전투와 임시 보상은 사라지고, 레벨과 가방은 유지돼요.</p>
      <div class="split">${button('취소', 'close')}${button('새 실습 시작', 'restart', true)}</div>`
    case 'log':
      return `
      <div class="split">${button('별의 서고','library',true)}${button('마물 도감','guide')}${b.field?button('모험 기록','record'):''}</div>
      <div class="record"><h3>Codex CLI · ${prefs.ai ? '자동 생성' : '꺼짐'}</h3><p>${status}</p><small>체력과 사용 기술, 연타, 직전 보상을 바탕으로 다음 사건과 마물의 그림·공격을 설계해요.</small></div>
      ${
        director.entry
          ? `<div class="record">
        <h3>다음 사건 · ${text(director.entry.event.title)}</h3>
        <canvas class="scene" width="720" height="260" data-preview></canvas>
        <p>${text(director.entry.event.story)}</p>
        <small>${text(director.entry.event.monster)} · ${missions[director.entry.event.mission].instruction}</small>
      </div>`
          : ''
      }
      ${director.entry?.source === 'local' && prefs.ai ? button('Codex 다시 시도', 'retry') : ''}
      <div><h3>돌발 사건의 마물 · ${p.album.length} / 18</h3><small>돌발 사건 전투를 끝내면 그림이 기록돼요. 한 마리를 선택하면 4초마다 전투를 도와줘요. 동행 중인 마물을 포함해 최근 18개까지 보관해요.</small></div>
      ${p.album
        .map(
          (m, i) => `<div class="memory">
        <canvas class="scene" width="720" height="260" data-memory="${i}"></canvas>
        <div class="row"><h3>${text(m.event.monster)}</h3><span class="pill">${locations[m.stage].name}</span></div>
        <small>${bondEffects[m.event.element]} · 특별 과제 ${m.success ? '성공' : '미완료'}</small>
        <details><summary>${text(m.event.title)} · ${source(m)}</summary>${record(m)}</details>
        ${button(m.id === p.pet ? '동행 해제' : '동행하기', 'bond-' + i, m.id !== p.pet)}
      </div>`
        )
        .join('')}
      <div><h3>전투 기록</h3>${logs
        .slice(-20)
        .reverse()
        .map((msg) => '<p>' + text(msg) + '</p>')
        .join('')}</div>
      ${button('생성 설정', 'settings')}`
    case 'choice':
      return director.entry
        ? choices(director.entry)
        : `
      <div class="center">${icon(1)}<h3>Codex가 다음 사건을 그리고 있어요</h3><p>전투 기록을 바탕으로 마물과 선택지를 만들고 있어요.</p></div>
      ${button('기다리지 않고 로컬 사건으로 진행', 'local')}`
    case 'lost':
    case 'won': {
      const won = kind === 'won',
        last = b.stage === 2
      return `<div class="center">${icon(won ? 7 : 1)}<h3>${loc.name} · ${won ? (last ? '별의 실습 수료!' : '수호자 격파!') : '잠시 숨을 고르세요'}</h3>
        <p>${won ? (last ? '세 장소를 모두 지켰어요. 언제든 학교에서 새로운 사건에 도전하세요.' : locations[b.stage + 1].name + ' 실습이 열렸어요.') : '빨간 공격 표시가 나타나면 회피해 보세요. 획득한 보상은 유지돼요.'}</p></div>
        ${money(b.gold, b.crystals)}
      ${b.records.length ? '<small>마법 일지에서 쓰러뜨린 마물을 선택해 함께 싸울 수 있어요.</small>' : ''}
        ${row('처치한 마물', b.kills + '마리')}${row('최고 연타', b.best + '회')}${row('경험치', '+' + b.exp + ' EXP')}
        ${button(won && !last ? '다음 실습으로' : '다시 도전', 'new-' + (won && !last ? b.stage + 1 : b.stage), true)}
        ${button('모험으로 복귀', 'resume')} ${button('학교로 돌아가기', 'campus')}`
    }
  }
}
