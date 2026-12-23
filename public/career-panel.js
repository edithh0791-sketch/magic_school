import {memories} from './heirlooms.js'
import {paths,roleHints,studentBios,discipline,classId,practiceNeeded} from './classes.js'
import {students} from './game.js'
import {button as btn} from './ui.js'

export function skillIcon(student,branch,key){
  const index=(student%3)*4+(branch-1)*2+(key==='X'?1:0)
  return `<i class="masterIcon page${1+Math.floor(student/3)}" style="background-position:${(index%4)*100/3}% ${Math.floor(index/4)*50}%"></i>`
}
export function roster(b){
  const p=b.profile
  return `<p>학생들은 학년 레벨과 가방을 공유해요. 전직과 기술 점수는 학생마다 따로 관리합니다.</p>
    <div class="roster">${students.map((s,i)=>{
      const id=p.travel.paths[i]
      const title=id?paths[i][(id-1)%2][id>2?'master':'name']:s.job
      return `<article class="${p.student===i?'chosen':''}"><i class="student student${i}"></i>
        <h3>${s.name} <small>${title}</small></h3>
        <strong>${roleHints[i]}</strong><p>${studentBios[i]}</p>
        ${btn(i===p.student?'선택 중':'교대','swap-'+i,true,i===p.student)}</article>`
    }).join('')}</div>
    <div class="split">${btn('학생 명부','admission')}${btn('마법서','book')}${btn('전직','career')}</div>`
}
export function unlockedSkills(p){
  const spec=discipline(p),id=classId(p)
  if(!spec)return ''
  return [spec.c,...(id>2?[spec.x]:[])].map(s=>`<div class="line">${skillIcon(p.student,(id-1)%2+1,s.key)}
    <div><strong>${s.name}　[ ${s.key} ]</strong><small>마나 ${s.mp} · 대기 시간 ${s.cd}초</small><p>${s.desc}</p></div></div>`).join('')
}
function memoryEntry(p,blocked){
  const quest=memories[p.student],status=p.travel.memories[p.student]
  const prize=status===3
  return `<div class="line memoryEntry">
    <canvas data-sprite="rivals ${p.student}" class="smallArt" width="200" height="200"></canvas>
    <div><small>학생 외전　·　${prize?'완료':status?'진행 중':'첫 전직 후 시작'}</small><h3>${quest.title}</h3>
    <p>${quest.prize} · ${quest.gift}</p></div>
    ${btn(prize?'다시 읽기':status?'이어서':'시작하기',prize?'read-'+(26+p.student*3):'memo',!!classId(p),prize?!p.travel.chapters.includes(26+p.student*3):!classId(p)||blocked)}
  </div>`
}
export function career(b){
  const p=b.profile,t=p.travel,id=classId(p),branch=id?(id-1)%2+1:0,progress=t.training[p.student]
  const blocked=!b.field||b.field.fighting
  return `<div class="line"><i class="student student${p.student}"></i>
    <div><small>Lv. ${p.level}　·　${b.student.name}</small><h3>${b.title}</h3><p>5레벨에 첫 전직을 선택해요. 전직 기술 C를 적에게 세 번 사용하고 12레벨이 되면 같은 계통의 상위 직업으로 승급해요.</p></div></div>
    ${blocked?'<small class="special">필드에서 전투가 끝난 뒤 전직할 수 있어요.</small>':''}
    ${b.field?.ocean?'<small>학생 외전은 아스텔 필드에서 시작할 수 있어요.</small>':memoryEntry(p,blocked)}
    <div class="paths">${paths[p.student].map((d,i)=>{
      const mine=i+1===branch,advanced=mine&&id>2
      const wait=p.level<(mine?12:5)||mine&&progress<practiceNeeded
      const label=advanced?'승급 완료':mine?p.level<12?'Lv. 12 필요':progress<practiceNeeded?'수련 중':'상위 전직':p.level<5?'Lv. 5 필요':id?'계통 변경':'전직하기'
      return `<article class="${mine?'chosen':''}" style="--element:${d.color}"><h3>${d.name}</h3><small>상시 효과 · ${d.trait}</small>
        ${[d.c,d.x].map((s,j)=>`<div class="talent">${skillIcon(p.student,i+1,s.key)}
          <div><small>${j?'Lv. 12 · '+d.master:'Lv. 5 · '+d.name}</small><strong>${s.name}　[${s.key}]</strong></div></div>
          <p>${s.desc}</p>`).join('')}
        <small>수련 횟수　${mine?progress:0} / ${practiceNeeded}</small>
        ${btn(label,'class-'+(mine?i+3:i+1),!advanced,advanced||blocked||wait)}</article>`
    }).join('')}</div>
    <small>다른 계통을 고르면 현재 계통 수련 횟수와 상위 전직이 초기화돼요. 레벨과 기본 기술 점수는 유지됩니다.</small>
    ${btn('마법서로','book')}`
}
