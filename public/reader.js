import {schools} from './skyways.js'
import {memories,memoryId} from './heirlooms.js'
import {isChapter,chapterCount} from './chapters.js'
import {districts} from './nouvel-atlas.js'
import {seaSprite} from './sprites.js'
import {episode,boons,decide,selected,branchNames,decisionNames,secretAvailable} from './chronicle.js'
import {students} from './game.js'
import {flags} from './progress.js'
import {button as btn,row} from './ui.js'
import {bossNames,regions} from './atlas.js'
import {villagers} from './residents.js'
import {beastAtlas} from './sprites.js'
export function scenesFor(kind,b,expedition){
  const t=b.profile.travel,k=flags(t.seals),z=expedition.lastSeal
  const stamps=flags(t.tide.stamps)
  const interludes=[3,6].map((count,i)=>stamps>=count?62+i:null)
  const chapters={
    ferry:[44],arrival:[44,45],district:[45+expedition.current?.region],
    stamp:[z+53,...interludes],chronometer:stamps===8?[62,63,64]:[],
    tideVictory:[65],tideEnd:[65,66],
    memory:[memoryId(b.profile.student,0)],trial:[memoryId(b.profile.student,1)],heirloom:[memoryId(b.profile.student,2)],
    prologue:[0],chapter:[expedition.current?.region],
    seal:[z+8,...[2,5,8].map((count,i)=>k>=count?17+i:null)],
    won:[20+b.stage],rift:expedition.canFinish?[17,18,19,23]:[],
    finale:[24],graduation:[24,25]
  }
  if(!chapters[kind])return []
  const unlocked=chapters[kind].filter(isChapter)
  return unlocked.filter(id=>!t.chapters.includes(id)||(id>=17&&id<=19&&!t.decisions[id-17])||id===24&&!t.decisions[3]||[62,63,65].includes(id)&&!selected(t,id===65?6:id-58))
}
export const artClass=i=>typeof i==='string'?'ill-'+i:'part'+(Math.floor(i/4)+1)+' cell'+i%4
const portrait=voice=>{
  const idx=students.findIndex(h=>h.name===voice)
  if(idx>=0)return `<i class="voiceFace face${idx}"></i>`
  if(voice==='소로'||voice==='이레'||voice==='반송국장')return '<canvas class="voiceNpc" width="240" height="240" data-sprite="railcast '+(voice==='소로'?0:voice==='이레'?1:2)+'"></canvas>'
  const host=schools.findIndex(sc=>sc.host===voice)
  if(host>=0)return '<i class="voiceFace skyFace'+(host<9?1:2)+'" style="background-position:'+((host%3)*50)+'% '+(Math.floor(host%9/3)*50)+'%"></i>'
  const rival=memories.findIndex(m=>m.boss===voice)
  if(rival>=0)return '<canvas class="voiceNpc" width="240" height="240" data-sprite="rivals '+rival+'"></canvas>'
  const keeper=districts.findIndex(d=>d.keeper===voice)
  const oceanic=voice==='선장 통통'?['tide-actors',1]:voice==='미오'?['tide-actors',5]:voice==='리엔'?['tide-actors',0]:keeper>0?seaSprite(districts[keeper].boss):null
  if(oceanic)return `<canvas class="voiceNpc" width="240" height="240" data-sprite="${oceanic.join(' ')}"></canvas>`
  const n=villagers.findIndex(k=>k&&k.name.endsWith(voice)&&voice)
  const z=bossNames.indexOf(voice)
  const i=voice==='아리아'?24:z>0?regions[z].boss:null
  const source=n>0?'folk '+(n-1):voice==='오르 교수'?'campus-sprites 1':i!==null?beastAtlas(i)+' '+i%12:null
  return source?`<canvas class="voiceNpc" width="240" height="240" data-sprite="${source}"></canvas>`:''
}
export class Reader{
  constructor(p){this.p=p}
  begin(ids,after,replay=false,ending=0){
    if(!ids.length||!ids.every(isChapter))return false
    if(ending&&(!replay||!this.p.travel.endings[ending-1]))return false
    this.ending=ending
    this.ids=ids.slice()
    this.after=after
    this.replay=replay
    this.load()
    this.mark()
    return true
  }
  mark(){
    if(!this.replay)this.p.travel.bookmark={id:this.id,index:this.index,queue:this.ids.slice(),after:this.after}
  }
  resume(){
    const mark=this.p.travel.bookmark
    if(!mark||!this.begin([mark.id,...mark.queue],mark.after))return false
    // Restore at most as far as the earliest unanswered decision.
    const unanswered=this.chapter.pages.findIndex(page=>page.decision!==undefined&&!selected(this.p.travel,page.decision))
    this.index=Math.min(mark.index,unanswered<0?this.chapter.pages.length-1:unanswered)
    this.mark()
    return true
  }
  load(){
    const {travel:t}=this.p
    this.id=this.ids.shift()
    this.index=0
    if(!t.chapters.includes(this.id)){
      t.narrator[this.id]=this.p.student
      t.chapters.push(this.id)
    }
  }
  get chapter(){return episode(this.p,this.id,this.p.travel.narrator[this.id],this.ending)}
  get page(){return this.chapter.pages[this.index]}
  selection(n){return n===3&&this.ending?this.ending:selected(this.p.travel,n)}
  get needsChoice(){
    const key=this.page.decision
    return key!==undefined&&!this.selection(key)
  }
  move(direction){
    const next=this.step(direction)
    if(next==='story')this.mark()
    else if(!this.replay)this.p.travel.bookmark=null
    return next
  }
  step(direction){
    if(this.replay&&direction==='skip')return this.after
    if(direction==='back'){this.index=Math.max(0,this.index-1);return 'story'}
    if(this.needsChoice)return 'story'
    if(direction==='skip'){
      const key=this.chapter.pages.findIndex((page,i)=>i>this.index&&page.decision!==undefined&&!this.selection(page.decision))
      if(key>=0){this.index=key;return 'story'}
    }else if(++this.index<this.chapter.pages.length)return 'story'
    if(!this.ids.length)return this.after
    this.load()
    return 'story'
  }
  pick(n){
    if(!this.needsChoice||!decide(this.p.travel,this.page.decision,n))return 'story'
    return this.move('forward')
  }
  html(){
    const {volume,title,art,pages}=this.chapter
    const page=pages[this.index],n=page.decision,t=this.p.travel
    const end=this.index===pages.length-1
    const image=artClass(page.art??art)
    const chosen=n===undefined?0:this.selection(n)
    const speaker=page.voice||'기록'
    const avatar=portrait(page.voice)
    const picks=this.needsChoice?decisionNames[n].map((text,i)=>{
      const locked=n===3&&i===2&&!secretAvailable(t)
      return `<button class="decision" data-act="decision-${i+1}" ${locked?'disabled':''}>
        <strong>${text}</strong><span>${locked?'마을 이야기 3개를 완료하거나 앞에서 두 갈래 모두 선택하면 열려요':boons[n][i]}</span></button>`
    }).join(''):''
    return `<div class="novel">
      <div class="illustration ${image}" role="img" aria-label="${title}"><div><small>${volume}</small>
        <h2 id="heading">${title}</h2></div>
        ${!this.needsChoice?'<button data-act="skip" class="skip">'+(this.replay?'목차로':'장면 건너뛰기　»')+'</button>':''}
      </div>
      <section class="prose ${avatar?'spoken':''}" aria-live="polite">${avatar}<div>
        ${page.voice?`<strong>${speaker}</strong>`:''}
        <p>${page.text}</p>${chosen?`<small>나의 선택　·　${decisionNames[n][chosen-1]}</small>`:''}</div>
      </section>
      ${picks?`<div class="decisions">${picks}</div>`:''}
      <footer><button data-act="prev" ${this.index===0?'disabled':''}>‹　이전</button>
      <span>${this.index+1}　/　${pages.length}</span>
      ${this.needsChoice?'<small>결정을 내려 주세요</small>':btn(end?(this.ids.length?'다음 장　›':this.replay?'목차로':'계속하기　›'):'다음　›','next',true)}
      </footer>
    </div>`
  }
}
export const shelve=id=>id>=110?4:id>=67?3:id>=44?2:id>=26?1:0
const volumes=[
  ['제1권','하늘바다의 여덟 종',9,26,'아스텔에서 오르 교수와 대화하세요. 여덟 지역의 전이석, 수호자와 세 실습 던전에 이야기가 숨어 있어요.'],
  ['학생 외전','여섯 개의 기념품',12,18,'5레벨에 전직한 뒤 전직 창에서 학생 외전을 시작할 수 있어요. 학생마다 세 장의 이야기가 있습니다.'],
  ['제2권','내일을 빌린 왕국',29,23,'졸업 후 학원 광장 남서쪽에서 잠수정을 타세요. 누벨의 여덟 역에 잃어버린 하루의 기록이 남아 있어요.'],
  ['제3권','마지막 한 정거장',52,43,'누벨의 내일을 되찾으면 학교 메뉴에 하늘 열차가 열려요. 여섯 노선에서 두 통씩 답장을 모으세요. 열여덟 학교를 모두 방문하면 후일담이 열립니다.'],
  ['기숙사','별이 잠든 뒤의 식탁',71,16,'별빛 기숙사에서 친구를 식탁에 초대하세요. 학생을 교대해 열다섯 쌍이 함께 저녁을 먹으면 마지막 이야기가 열려요.']
]
export function chaptersIn(p,shelf){
  const ids=p.travel.chapters.filter(id=>shelve(id)===shelf)
  // Keep the order in which that player met the guardians. Personal stories follow their student.
  return shelf===1?ids.sort((a,b)=>a-b):ids
}
export function library(p,shelf=shelve(p.travel.chapters.at(-1))){
  const t=p.travel
  const [part,subtitle,art,total,hint]=volumes[shelf]
  const ids=chaptersIn(p,shelf)
  const choices=[...t.decisions,...t.tide.choices,t.sky.answer].map((d,i)=>d?row(decisionNames[i][d-1],boons[i][d-1]):'').join('')
  const card=id=>{
    const e=episode(p,id,t.narrator[id])
    return `<button data-act="read-${id}"><i class="illustration ${artClass(e.art)}"></i>
      <div><small>${e.volume}</small><strong>${e.title}</strong></div></button>`
  }
  const side=students.map(({name},i)=>{
    const list=ids.filter(id=>Math.floor((id-26)/3)===i)
    return `<div class="volumeRow"><i class="voiceFace face${i}"></i><div><small>${name} 외전　·　${list.length} / 3</small><h3>${memories[i].title}</h3></div>
      ${list.length?btn('이어 읽기','anthology-'+i):''}</div>
      ${list.length?'<div class="chapters">'+list.map(card).join('')+'</div>':''}`
  }).join('')
  return `<div class="libraryTop illustration ${artClass(art)}"><div><small>${part}　·　${ids.length} / ${total}</small><h3>${subtitle}</h3></div></div>
    <div class="split shelves">${volumes.map(([label,,,size],i)=>btn(label+'　'+chaptersIn(p,i).length+'/'+size,'shelf-'+i,i===shelf)).join('')}</div>
    ${ids.length&&shelf!==1?btn('처음부터 이어 읽기　·　'+ids.length+'장','anthology',true):''}
    ${ids.length<total?'<small>'+hint+'</small>':''}
    ${shelf===1?side:'<div class="chapters">'+ids.map(card).join('')+'</div>'}
    ${shelf===0&&t.finale?`<h3>결말　·　${flags(t.endings)} / 3</h3>
      ${branchNames.map((title,i)=>t.endings[i]?btn('제'+(i+1)+' 결말　·　'+title+'　다시 보기','ending-'+(i+1)):row('제'+(i+1)+' 결말','???')).join('')}
      ${t.finale===2?'<small>월식의 틈에서 하늘고래에게 다시 도전하면 결말을 새로 고를 수 있어요.</small>':''}`:''}
    ${choices?'<details class="record decisionsLog"><summary>나의 선택</summary>'+choices+'</details>':''}
    ${row('만난 이야기',t.chapters.length+' / '+chapterCount)}
    ${btn('마법 일지','log')}`
}
