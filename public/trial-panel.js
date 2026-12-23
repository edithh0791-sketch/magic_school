import {schools} from './skyways.js'
import { difficultyNames } from './combat-rules.js'
import {button as btn,row} from './ui.js'
import {bossNames} from './atlas.js'
import {districts} from './nouvel-atlas.js'
import {locations} from './events.js'
import {memories} from './heirlooms.js'
const descriptions=[
  '공격 배율 25% 증가, 받는 피해 45% 감소. 낚시 성공 구간이 넓어지고 연주와 물거품 경주가 쉬워져요.',
  '기본 전투 규칙이에요. 기술과 장비를 성장시키고 수호자의 필살기를 피하며 공략하세요.',
  '성장에 맞춰 수호자가 강해지고 피해를 32% 더 받아요. 처치 골드와 경험치가 35% 늘고 시련 훈장을 얻습니다.'
]
export function modePanel(b){
  const t=b.profile.travel
  const locked=!b.field||b.field.fighting
  return `<small>${locked?'전투가 끝난 뒤 필드에서 바꿀 수 있어요.':'진행 기록을 그대로 두고 언제든 난이도를 바꿀 수 있어요.'}</small>
  ${difficultyNames.map((title,i)=>`<div class="line"><div><h3>${title}</h3><p>${descriptions[i]}</p></div>
    ${btn(i===b.difficulty?'선택 중':'선택','difficulty-'+i,i!==b.difficulty,locked||i===b.difficulty)}</div>`).join('')}
  <div class="record"><h3>정밀 회피　·　모든 난이도</h3>
  <p>공격이 닿기 직전에 회피하면 별빛과 마나를 각각 18 회복해요. Q와 E의 남은 대기 시간이 1초 줄고, 2.5초 동안 치명타 확률이 15% 늘어요.</p></div>
  <div class="record"><h3>결계 영창　·　시련</h3>
  <p>시련 난이도의 수호자는 체력이 64%가 되면 5초 뒤에 큰 공격을 해요. 열 번 맞혀서 끊으면 마나가 가득 차고 4초간 30% 더 큰 피해를 줍니다. 학생 외전은 고유 결계를 유지해요.</p></div>
  ${row('정밀 회피',t.dodges+'회')}
  <div class="split">${btn('시련 훈장　'+t.trophies.filter(x=>x.rank).length+' / '+t.trophies.length,'medals')}${btn('돌아가기','backmode',true)}</div>`
}
const lists=[
  ['아스텔의 음표',0,[...bossNames.slice(1),'월식의 노래 아리아']],
  ['누벨의 시각',9,[...districts.slice(1).map(d=>d.keeper),'잉크의 황제 미오']],
  ['학생 외전',18,memories.map(m=>m.boss)],
  ['교내 실습',24,locations.map(l=>l.name)],
  ['하늘 열차',27,schools.map(sc=>sc.boss)]
]
export function medalPanel(t){
  const count=t.trophies.filter(v=>v.rank).length
  return `${row('시련에서 승리한 전투',count+' / '+t.trophies.length)}
    <small>처음 얻는 훈장마다 140 골드, 강화 결정 3개와 경험치 90을 받습니다. 수호자전에서 피해를 받은 횟수가 0이면 금, 3회 이하면 은, 승리하면 동 훈장이에요. 최고 등급과 최단 시간은 따로 남아요.</small>
    ${lists.map(([label,start,names])=>`<div class="record"><h3>${label}</h3>
      ${names.map((name,i)=>{
        const n=t.trophies[start+i],hidden=!n.rank&&(start===27&&t.tide.fin!==2||start===9&&!t.tide.joined||start===18&&!t.memories[i]||start<18&&i===8&&!t.finale)
        return row(hidden?'???':name,n.rank?'★'.repeat(n.rank)+'　'+(n.ticks/10).toFixed(1)+'초':'—')
      }).join('')}</div>`).join('')}
    ${btn('난이도와 전투 규칙','mode',true)}`
}
export function modeButton(b){
  return btn('전투 난이도　·　'+difficultyNames[b.difficulty],'mode')
}
