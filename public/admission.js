import { paths, roleHints, studentBios } from './classes.js'
import { students } from './game.js'
import { difficultyNames } from './combat-rules.js'

const crest=`<svg viewBox="0 0 284 69" aria-hidden="true">
  <defs><linearGradient id="gild" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff7ce"/><stop offset=".64" stop-color="#ffda6a"/><stop offset="1" stop-color="#c17330"/></linearGradient></defs>
  <g fill="none" stroke="url(#gild)" stroke-width="1.2"><circle cx="142" cy="34" r="22"/><circle cx="142" cy="34" r="18" stroke-dasharray="2 2"/>
  <path d="M0 40 Q69 35 120 40 M164 40Q215 35 284 40 M95 21Q79 23 79 14T89 9Q94 16 85 14 M189 21Q205 23 205 14T195 9Q190 16 199 14"/>
  </g>
  <g id="gildWing" fill="url(#gild)"><path d="M122 41C110 13 84 30 46 9C71 34 107 23 122 41M121 46C101 26 74 42 55 24C75 45 92 34 121 46M126 52C110 39 101 46 83 42C95 54 108 43 126 52"/>
    <path d="M39 29L42 36L50 39L42 41L39 49L36 41L29 39L36 36Z"/></g>
  <use href="#gildWing" transform="translate(284 0) scale(-1 1)"/>
  <path d="M142 1L147 26L153 23L150 29L169 34L150 39L153 45L147 42L142 68L137 42L131 45L134 39L115 34L134 29L131 23L137 26Z" fill="url(#gild)" stroke="#fff5ca" stroke-width=".8"/>
  <path d="M142 18L148 34L142 50L136 34Z" fill="#3d79be"/><path d="M142 23L146 34L142 44L138 34Z" fill="#aaf7ff"/>
</svg>`

export function admission(p,selected,fresh){
 const s=students[selected]
 const [range,speciality]=roleHints[selected].split(' · ')
 const options=students.map((st,i)=>`<button data-act="pickStudent-${i}" data-id="${i}" aria-label="${st.name} · ${st.job}" aria-pressed="${i===selected}">
    <i class="voiceFace face${i}"></i><span>${st.name}</span>
 </button>`).join('')
 const title=fresh?`<h1 id="heading"><span>아스텔 마법학교</span><b>별의 악보</b></h1>`:`<h1 id="heading"><span>아스텔 마법학교</span><b>학생 명부</b></h1>`
 const busy=!fresh&&p.student===selected
 const path=paths[selected].map((v,i)=>`<span title="${v.master}">${v.name}</span>`).join('<i>✦</i>')
 const mode=difficultyNames.map((v,i)=>`<button data-act="modeSelect-${i}" aria-pressed="${p.travel.difficulty===i}" title="${['받는 피해가 줄고 공격이 강해져요.','표준 전투 규칙이에요.','강화된 수호자와 전투해 훈장을 모아요.'][i]}">${v}</button>`).join('')
 return `<div class="admission" data-student="${selected}">
   <div class="panorama"></div>
   <div class="schoolLight">${'<i></i>'.repeat(7)}</div>
   <div class="enrollment">
     <div class="schoolTitle">${crest}${title}</div>
     <div class="schoolRow" role="group" aria-label="학생 선택">${options}</div>
     <div class="admitBio" aria-live="polite">
       <div><b>${s.name}</b><strong>${s.job}</strong><span>${range}</span></div>
       <p>${studentBios[selected]}</p>
       <dl>
         <dt>주특기</dt><dd>${speciality}　·　${s.gear}</dd>
         <dt>전직</dt><dd>${path}</dd>
       </dl>
     </div>
     ${fresh?`<div class="admitMode" role="group" aria-label="난이도"><span>난이도</span>${mode}</div>`:''}
     <button class="admitButton" data-act="admit-${selected}"><i>✧</i>${fresh?'모험 시작':busy?'계속 모험하기':s.name+' 선택'}<i>✧</i></button>
     <div class="admitLinks">
       ${fresh?'<button data-act="saves">기록 불러오기</button><span>✦</span><button data-act="settings">환경 설정</button>':'<button data-act="student">학생 목록으로</button>'}
     </div>
   </div>
   <small class="admitFoot">${fresh?'입학 후에도 학생과 난이도를 바꿀 수 있어요.':'방향키로 살펴보고 Enter로 결정하세요.'}</small>
 </div>`
}
