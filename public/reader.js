import {memories,memoryId} from './heirlooms.js'
import {isChapter,chapterCount} from './chapters.js'
import {episode,boons,decide,branchNames,decisionNames,secretAvailable} from './chronicle.js'
import {students} from './game.js'
import {flags} from './progress.js'
import {button as btn,row} from './ui.js'
import {bossNames,regions} from './atlas.js'
import {villagers} from './residents.js'
import {beastAtlas} from './sprites.js'
export function scenesFor(kind,b,expedition){
  const t=b.profile.travel,k=flags(t.seals),z=expedition.lastSeal
  const chapters={
    memory:[memoryId(b.profile.student,0)],trial:[memoryId(b.profile.student,1)],heirloom:[memoryId(b.profile.student,2)],
    prologue:[0],chapter:[expedition.current?.region],
    seal:[z+8,...[2,5,8].map((count,i)=>k>=count?17+i:null)],
    won:[20+b.stage],rift:expedition.canFinish?[17,18,19,23]:[],
    finale:[24],graduation:[24,25]
  }
  if(!chapters[kind])return []
  const unlocked=chapters[kind].filter(id=>Number.isInteger(id))
  return unlocked.filter(id=>!t.chapters.includes(id)||(id>=17&&id<=19&&!t.decisions[id-17])||id===24&&!t.decisions[3])
}
export const artClass=i=>typeof i==='string'?'ill-'+i:'part'+(Math.floor(i/4)+1)+' cell'+i%4
const portrait=voice=>{
  const idx=students.findIndex(h=>h.name===voice)
  if(idx>=0)return `<i class="voiceFace face${idx}"></i>`
  const rival=memories.findIndex(m=>m.boss===voice)
  if(rival>=0)return '<canvas class="voiceNpc" width="240" height="240" data-sprite="rivals '+rival+'"></canvas>'
  if(voice==='리엔')return '<i class="voiceFace lien"></i>'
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
    const unanswered=this.chapter.pages.findIndex(page=>page.decision!==undefined&&!this.p.travel.decisions[page.decision])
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
  selection(n){return n===3&&this.ending?this.ending:this.p.travel.decisions[n]}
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
export function library(p){
  const t=p.travel
  const choices=t.decisions.map((d,i)=>d?row(decisionNames[i][d-1],boons[i][d-1]):'').join('')
  return `<div class="libraryTop illustration part3 cell1"><div><small>아스텔 마법학교</small><h3>하늘바다의 여덟 종</h3></div></div>
    ${row('만난 이야기',t.chapters.length+' / '+chapterCount)}
    ${!t.chapters.length?'<p>오르 교수와 대화하면 이야기가 시작돼요. 이곳에서 읽은 장면을 다시 볼 수 있습니다.</p>':''}
    ${choices}
    <div class="chapters">${t.chapters.map(id=>{
      const e=episode(p,id,t.narrator[id])
      return `<button data-act="read-${id}"><i class="illustration ${artClass(e.art)}"></i>
        <div><small>${e.volume}</small><strong>${e.title}</strong></div></button>`
    }).join('')}</div>
    <h3>결말　·　${flags(t.endings)} / 3</h3>
    ${branchNames.map((title,i)=>t.endings[i]?btn('제'+(i+1)+' 결말　·　'+title+'　다시 보기','ending-'+(i+1)):row('제'+(i+1)+' 결말','???')).join('')}
    ${t.finale===2?'<small>월식의 틈에서 하늘고래에게 다시 도전하면 결말을 새로 고를 수 있어요.</small>':''}
    ${btn('마법 일지','log')}`
}
