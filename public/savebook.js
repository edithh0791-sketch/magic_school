import {loadProfile,students} from './game.js'
import {button as btn,row} from './ui.js'
import {flags} from './progress.js'
const activeKey='astel-active',backupKey='astel-recovery'
const slotKey=i=>i===0?'astel-v1':'astel-v1-'+(i+1)
const slots=[0,1,2]
export const fileLimit=256*1024
export function exportProfile(profile){
  return JSON.stringify({game:'astel',version:1,profile},null,2)
}
export function importProfile(text){
  if(typeof text!=='string'||text.length>fileLimit)return null
  try{
    const raw=JSON.parse(text)
    const p=raw?.profile
    if(raw?.game!=='astel'||raw.version!==1||!Number.isInteger(p?.level)||!Number.isInteger(p?.student)||!p.travel)return null
    return loadProfile(p)
  }catch{return null}
}
export function preferences(source={},reduced=false){
  const defaults={sound:true,music:true,ai:true,auto:false,shake:!reduced}
  for(const k of Object.keys(defaults))if(typeof source?.[k]==='boolean')defaults[k]=source[k]
  for(const key of ['musicVolume','effectsVolume']){
    const v=source?.[key]
    if(Number.isInteger(v)&&v>=0&&v<=100)defaults[key]=v
  }
  return defaults
}
const summary=p=>`<strong>Lv. ${p.level}　${students[p.student].name}　·　${p.travel.finale===2?'졸업생':'재학생'}</strong><small>음표 ${flags(p.travel.seals)} / 8　·　이야기 ${p.travel.chapters.length}장　·　${Math.floor(p.travel.time/60)}분</small>`
const hint='이 브라우저에서만 저장돼요. 기기나 판본을 옮기기 전에 진행 기록을 파일로 받아 두세요.'
export class SaveBook{
  constructor(storage){
    this.storage=storage
    this.active=0
    this.issue=''
    this.pending=null
    try{
      const current=Number(storage.getItem(activeKey))
      if(slots.includes(current))this.active=current
    }catch{this.issue='이 브라우저에서 자동 저장을 사용할 수 없어요.'}
  }
  read(i=this.active){
    try{
      const data=JSON.parse(this.storage.getItem(i===-1?backupKey:slotKey(i)))
      if(data?.profile)return {profile:loadProfile(data.profile),prefs:preferences(data.prefs)}
    }catch{}
    return null
  }
  save(profile,prefs){
    try{
      this.storage.setItem(slotKey(this.active),JSON.stringify({profile,prefs}))
      return true
    }catch{return false}
  }
  switchTo(i){
    if(!slots.includes(i)||this.active===i)return
    try{this.storage.setItem(activeKey,i)}catch{return}
    this.active=i
    return this.read()?.profile||loadProfile()
  }
  stage(text){
    this.pending=importProfile(text)
    this.issue=this.pending?'':'아스텔 저장 파일을 읽지 못했어요. 파일 형식과 크기를 확인해 주세요.'
    return !!this.pending
  }
  restore(current,prefs){
    if(!this.pending)return
    try{
      // Refuse to replace a save if it cannot be backed up.
      if(current)this.storage.setItem(backupKey,JSON.stringify({profile:current,prefs}))
      if(!this.save(this.pending,prefs))return
      const next=this.pending
      this.pending=null
      return next
    }catch{return}
  }
  html(kind,p,fresh=false){
    if(kind==='restore'&&this.pending){
      return `<h3>기록 ${this.active+1}번에 불러올까요?</h3>
      ${fresh?'':`<div class="record"><small>현재 기록</small>${summary(p)}</div>`}
      <div class="record"><small>불러올 기록</small>${summary(this.pending)}</div>
      ${fresh?'': '<p>현재 기록은 복구함에 남아요. 복구함에는 가장 최근에 교체한 기록 한 개만 보관됩니다.</p>'}
      <div class="split">${btn('취소','saves')}${btn(fresh?'불러와서 시작':'교체하고 시작','applysave',true)}</div>`
    }
    return `<p>${hint}</p>
      ${this.issue?'<small class="special" role="alert">'+this.issue+'</small>':''}
      ${slots.map(i=>{
        const selected=i===this.active,data=selected&&!fresh?p:this.read(i)?.profile
        return `<div class="line"><div><small>기록 ${i+1}${selected&&!fresh?' · 플레이 중':''}</small>${data?summary(data):'빈 기록'}</div>${btn(selected?(fresh?'선택됨':'사용 중'):data?'이어서':'새 모험','slot-'+i,!selected,selected||!this.storage)}</div>`
      }).join('')}
      ${row('현재 기록',this.active+1+'번')}
      <div class="split">${fresh?'':btn('파일로 저장','export',true)}${btn('파일 불러오기','import',fresh)}</div>
      <small>게임 파일에 계정 정보는 들어가지 않아요. 파일은 브라우저에서 읽으며 서버로 보내지 않습니다.</small>
      ${this.read(-1)?btn('복구함 열기','backup'):''}
      ${fresh?btn('입학 화면으로','close'):btn('설정으로','settings')}`
  }
}
export function downloadProfile(p){
  const url=URL.createObjectURL(new Blob([exportProfile(p)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='Astel-'+students[p.student].name+'-Lv'+p.level+'-'+new Date().toISOString().slice(0,10)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
