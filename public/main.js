import {dormTitles} from './dorm-panel.js'
import {drawRoom} from './dorm-art.js'
import {plant,harvest,feedBeds,bake,taste,setPartner,invite,renovate,acquire,place} from './household.js'
import {callFriend,ensemble,harmony} from './duets.js'
import {mounts,riding,ride,chargeAt,activeMount} from './mounts.js'
import {soulColors} from './techniques.js'
import {admission} from './admission.js'
import {barrierActive,changeDifficulty} from './combat-rules.js'
import {liquidate,outfit,temper,tailor,setBadge} from './equipment.js'
import {advanceSong,showSong,keys as pianoKeys,startSong,oceanGame} from './tidal-games.js'
import {sealInfo,sealHint} from './sky-seals.js'
import {schools,marks,canReturn,railChapters} from './skyways.js'
import {weather,lessonTitle,guideLesson,embark,signReply} from './sky-battle.js'
import {preloadOcean,preloadSky,art} from './art.js'
import {engrave,socket,stars,study} from './constellation.js'
import {Nouvel,swapRealm} from './nouvel.js'
import {SaveBook,preferences,fileLimit,downloadProfile} from './savebook.js'
import {trackMemory,rivalBattle} from './heirlooms.js'
import {Reader,scenesFor,chaptersIn,shelve} from './reader.js'
import {promote,classId,practiceNeeded,discipline} from './classes.js'
import {skillIcon} from './career-panel.js'
import {accept,finish,solve,solveAsWalk,residentGoal} from './residents.js'
import {Expedition} from './expedition.js'
import {learn,respec,handleGear,flags,remainingSP} from './progress.js'
import {regions,regionAt,clockText,dist} from './atlas.js'
import {drawMap,mapPos,miniMap,clickMap,mapLayers,walkPin} from './worldmap.js'
import {miniature} from './sprites.js'
import { craft } from './campus.js'
import { Battle, loadProfile, spells, students, xpGoal, clamp } from './game.js'
import { locations } from './events.js'
import { scene, preload, familiar } from './art.js'
import { Renderer } from './render.js'
import { Director } from './director.js'
import {selectScore} from './score.js'
import { Sound } from './sound.js'
import { panelHTML, titles } from './panels.js'

const $ = (id) => document.getElementById(id)
const setText = (el, text) => {
  if (el.textContent !== String(text)) el.textContent = text
}
let storage
try{storage=localStorage}catch{}
const saves=new SaveBook(storage)
const data=saves.read()
let fresh=!data,selectedStudent=data?.profile.student??0
const profile=data?.profile||loadProfile()
const prefs=preferences(data?.prefs,matchMedia('(prefers-reduced-motion:reduce)').matches)
if (globalThis.astelArt) prefs.ai = false
const sound = new Sound(prefs)
const director = new Director(() => {
  if (director.entry && b.state === 'battle') {
    const f = $('forecast')
    const preview = f.querySelector('canvas').getContext('2d')
    preview.clearRect(0, 0, 180, 180)
    preview.drawImage(familiar(director.entry.event), 0, 0, 180, 180)
    setText(f.querySelector('strong'), director.entry.event.monster)
    f.hidden = false
    forecastTime = 5
    message(director.entry.event.title + ' · 다음 사건 도착!')
    sound.play('click')
  }
  if (modal === 'choice') open('choice')
  if (modal === 'log' || modal === 'settings') open(modal)
})
const b = new Battle(profile, onBattle)
let expedition=new Expedition(b)
const academyMap=expedition.map
let oceanMap
const reader=new Reader(profile)
let trade,railResult,modeReturn='settings'
let modal = '',
  nextStage = 0,
  logs = [],
  cursor = null,
  mouseFire = false,
  hotFire = false,
  stick = null
let inputStick = { x: 0, y: 0 }
const keys = new Set()
const world = $('world'),
  r = new Renderer(world)
let ready = false,
  bannerTime = 0,
  forecastTime = 0
function save() {
  if(fresh)return true
  expedition.checkpoint()
  if(saves.save(profile,prefs))return true
  const problem='자동 저장에 실패했어요. 설정에서 파일로 저장해 주세요.'
  if(saves.issue!==problem)message(problem)
  saves.issue=problem
  return false
}
function message(s) {
  logs.push(s)
  if(logs.length>100)logs.shift()
  $('messages').replaceChildren(
    ...logs.slice(-2).map((m) => {
      const p = document.createElement('p')
      p.textContent = m
      return p
    })
  )
}
function banner(s, duration = 1.45) {
  $('banner').hidden = false
  $('banner').textContent = s
  bannerTime = duration
}
function spotlight(index,partner){
  const guest=partner?.j
  const name=partner?partner.skill.name:b.skill(index).name
  if(!prefs.shake){banner('✦　'+name+'　✦',1);return}
  const el=$('limit')
  el.hidden=true
  el.dataset.student=guest??profile.student
  el.style.setProperty('--magic',partner?soulColors[guest]:index===4?soulColors[profile.student]:discipline(profile).color)
  el.querySelector('small').textContent=partner?b.student.name+' × '+students[guest].name+'  ·  공명':index===4?b.student.name+'  ·  각성':b.title
  el.querySelector('b').textContent=name
  // A second action can interrupt the first portrait.
  void el.offsetWidth
  el.hidden=false
}
$('limit').onanimationend=e=>{if(e.animationName==='spellPortrait')$('limit').hidden=true}
function prepare() {
  if (!b.field && !b.sky && b.wave < 3 && !director.ctx) director.prepare(b.context(), prefs.ai)
}
function onBattle(type, info) {
  sound.play(type, info,profile.student)
  switch (type) {
    case 'railChoice':open('railChoice');break
    case 'railVictory':{
      const {id,reward,elapsed}=b.sky
      railResult={id,...reward,gold:b.gold,exp:b.exp,ticks:Math.round(elapsed*10)}
      enterWorld()
      sound.play('level')
      railScenes(railChapters(profile.travel),'railResult')
      break
    }
    case 'news':message(info);break
    case 'region':
      message(expedition.areas[info].name+' 도착')
      banner('✦　'+expedition.areas[info].name+'　✦')
      break
    case 'campusMenu':
      narrative(info)
      break
    case 'gather':
      sound.play('kill')
      message(info + ' 채집 완료!')
      banner(info + ' +1')
      break
    case 'save':
      save()
      break
    case 'duet':
      sound.play('special',info.skill.name,info.j)
      spotlight(null,info)
      break
    case 'special':
      if(info===b.skill(8)?.name)spotlight(8)
      else banner(info,1)
      break
    case 'level':
      if([5,12].includes(profile.level))message('전직과 수련을 확인하세요 [P]')
      message('레벨 업! ' + b.student.name + ' · Lv. ' + profile.level)
      banner('✦　LEVEL UP　·　Lv. ' + profile.level + '　✦')
      break
    case 'kill':
      message(info.name + ' 처치　+' + info.gold + ' 골드' + (info.gems ? '　+1 결정' : ''))
      if (b.wave === 1) prepare()
      break
    case 'memory':
      message(info + ' 기록 완료 · 일지에서 동행 가능')
      break
    case 'mission':
      banner('✦　' + info + ' 성공!')
      message(info + ' 성공 · +35 골드　+1 결정')
      sound.play('level')
      prepare()
      break
    case 'pickup':
      sound.play('kill')
      break
    case 'rage':
      banner(info + '의 마력이 폭주해요!')
      break
    case 'hint':
      banner(info, 1)
      break
    case 'wave':
      director.reset()
      message(b.event.title + ' · ' + b.event.monster + ' 등장!')
      message(
        profile.album.length
          ? '일지에서 만났던 마물과 동행할 수 있어요.'
          : '이동하거나 공격하면 다음 전투가 시작돼요.'
      )
      break
    case 'cast':
      if (info === 4) spotlight(4)
      break
    case 'clear':
      prepare()
      banner('WAVE ' + b.wave + '　클리어!', 1.1)
      break
    case 'choice':
    case 'won':
    case 'lost':
      if (type !== 'choice') director.reset()
      if(b.sky&&type==='lost'){
        save()
        open('railLoss')
      }else if(b.field&&type==='lost'){
        save()
        open('rescue')
      }else narrative(type)
      break
  }
}
function start(i) {
  if(b.field){save();expedition.cancel();expedition.clearBoss()}
  director.reset()
  b.start(i)
  began = 0
  logs = []
  bannerTime = 0
  $('banner').hidden = true
  message(locations[i].story)
  message('이동하거나 공격하면 실습이 시작돼요.')
}
function enterWorld(home=false) {
  director.reset()
  expedition.enter(home)
  logs = []
  $('banner').hidden = true
  message(expedition.objective().detail)
  message('목표를 누르거나 V로 길을 찾아보세요.')
  save()
  close()
}
function visit(kind) {
  if(dormTitles[kind]&&(!b.field||b.field.fighting)){
    banner('필드에서 전투가 끝난 뒤 기숙사에 갈 수 있어요')
    return
  }
  if(b.sky&&kind==='quest'&&guideLesson(b))return
  if(b.sky&&['map','school','quest'].includes(kind))kind='railInfo'
  if(kind==='admission')selectedStudent=profile.student
  if(kind==='stable'&&!b.field){banner('필드에서 탈것을 선택하세요');return}
  if(kind==='postal'&&!b.field){banner('필드에서 우편함을 열 수 있어요.');return}
  if(kind==='student'&&!b.field){banner('필드에서 학생을 교대할 수 있어요.');return}
  if(kind==='map'&&!b.field)kind='school'
  if(kind==='library')reader.shelf=shelve(profile.travel.chapters.at(-1))
  if(kind==='map'){expedition.selection=expedition.z;expedition.pin=null}
  if(kind==='quest'&&b.field){
    if(expedition.arrival){expedition.cancel();return}
    kind='journey'
  }
  open(kind)
}
$('interact').onclick = () => b.interact()
$('use').onclick=()=>b.field?.interact()
function toggleRide(i){
  if(!b.field)return
  if(i===undefined&&activeMount(b.field.t)<0){open('stable');return}
  if(ride(b.field,i)){sound.play('tone',2);if(modal)close()}
  else banner('전투와 각성, 회피가 끝난 뒤 탈 수 있어요.')
}
$('ride').onclick=()=>toggleRide()
let lastMini=-1
function fieldHud(f){
  const q=f.objective(),t=f.t
  const countdown=f.mail.elapsed||f.seconds||t.timer
  const mount=activeMount(t),button=$('ride')
  button.hidden=mount<0||f.fighting
  if(!button.hidden){
    button.setAttribute('aria-pressed',String(riding(f)))
    button.style.setProperty('--stride',(f.charge/chargeAt*100)+'%')
    setText(button.querySelector('span'),riding(f)?'내리기':'탑승')
    if(button.dataset.animal!==String(mount)){
      button.dataset.animal=mount
      button.title=mounts[mount].name+'　·　마굿간 Y'
      miniature(button.querySelector('canvas'),'mounts',mount)
    }
  }
  setText($('postbox').querySelector('span'),f.mail.local?'맡은 편지':'고민 우편함')
  setText($('place'),f.areas[f.z].name)
  setText($('minimap').querySelector('span'),f.ocean?'해저 지도　M':'세계 지도　M')
  setText($('clock'),(f.date>=1080||f.date<360?'☾ ':'☀ ')+clockText(f.date))
  setText($('questTitle'),q.title)
  goal.dataset.key='field'
  setText(goal,q.detail)
  $('mission').hidden=false
  setText($('mission'),countdown?'남은 시간 '+Math.ceil(countdown)+'초':f.arrival?'✦ 이동 중　·　클릭해서 중지':f.guardian?'빨간 공격 범위를 피하세요':'✦ 길 찾기　›')
  const use=$('use'),near=f.near
  use.hidden=!near
  if(near)setText(use,f.action(near)+'　[G]')
  if(b.time<lastMini||b.time-lastMini>.14){
    miniMap($('minimap').querySelector('canvas'),f);lastMini=b.time
  }
}
function updateBoss(){
  const boss=b.enemies.find(e=>e.boss)
  const el=$('bossHP')
  el.hidden=!boss||b.state==='ready'
  if(boss){
    const ward=barrierActive(boss),weak=boss.vulnerable>0||boss.exposed>0,lock=boss.lock
    el.classList.toggle('barrier',!!lock||ward)
    el.classList.toggle('broken',weak)
    el.querySelector('b').style.width=(lock?lock.time/lock.max*100:ward?boss.wardTime*20:boss.hp/boss.max*100)+'%'
    setText(el.querySelector('span'),lock?sealInfo(lock)+'　'+lock.time.toFixed(1)+'초':ward?'결계　'+boss.needed+'회 더 적중　'+boss.wardTime.toFixed(1)+'초':
       (weak?boss.exposed>0?'봉인 해제 · 피해 +40%':'결계 파괴 · 피해 +30%':(boss.cup?'시련　':'')+boss.name)+'　'+Math.ceil(100*boss.hp/boss.max)+'%')
  }
}
const bar = $('hotbar')
const slots = [...spells,{key:'C',name:'전직 기술'},{key:'X',name:'상위 기술'}].map((s, i) => {
  const el = document.createElement('button')
  el.className = 'slot'
  el.hidden=i>=7
  el.setAttribute('aria-label', s.name + ' ' + s.key)
  el.innerHTML =
    (i>=7?'<i></i>':i < 6 ? `<i class="spell-image s${i}"></i>` : '<i class="item i2"></i><small></small>') +
    '<em></em><strong></strong><kbd>' +
    s.key +
    '</kbd>'
  el.onpointerenter = () => {
    const s = b.skill(i)
    if(!s)return
    const tip = $('tooltip'),
      box = el.getBoundingClientRect()
    tip.innerHTML = `<b>${s.name}</b><small>${s.mp ? '마나 ' + s.mp + ' · ' : ''}${s.cd}초</small>${s.desc}`
    tip.style.left = box.left + box.width / 2 + 'px'
    tip.style.top = box.top - 15 + 'px'
    tip.hidden = false
  }
  el.onpointerleave = () => ($('tooltip').hidden = true)
  el.onpointerdown = (e) => {
    if (modal || e.button !== 0) return
    el.setPointerCapture(e.pointerId)
    if (!i) hotFire = true
    b.cast(i, input())
  }
  el.onlostpointercapture = () => {
    if (!i) hotFire = false
  }
  el.onclick = (e) => {
    if (!e.detail && !modal) b.cast(i, input())
  }
  bar.append(el)
  return {
    el,
    shade: el.querySelector('em'),
    extra: el.querySelector('strong'),
    qty: el.querySelector('small'),
  }
})
const hp = $('hp'),
  mp = $('mp'),
  xp = $('xp'),
  goal = $('goal'),
  combo = $('combo')
const duetButton=$('duo')
duetButton.onclick=()=>callFriend(b)
function duetHud(h){
  const duet=ensemble(profile)
  duetButton.hidden=!duet||b.state==='campus'
  if(!duet)return
  const {skill,j}=duet
  const ready=h.harmony>=harmony
  const percent=ready?100:Math.floor(h.harmony*100/harmony)
  duetButton.querySelector('i').className='voiceFace face'+j
  duetButton.style.setProperty('--charge',percent+'%')
  duetButton.classList.toggle('canCast',ready)
  setText(duetButton.querySelector('b'),b.helper?'함께':ready?'공명':percent+'%')
  const title=students[j].name+' · '+skill.name+' [2] · '+(ready?skill.detail:'명중 '+h.harmony+'/'+harmony)
  duetButton.title=title
  duetButton.setAttribute('aria-label',title)
}
function hud() {
  const h = b.hero,
    spells = slots.map((_,i)=>b.skill(i)),
    campus = b.state === 'campus'
  $('game').classList.toggle('wolf', profile.student===1)
  $('game').classList.toggle('bunny',profile.student===2)
  $('game').classList.toggle('explore',!!b.field)
  $('minimap').hidden=$('interactControl').hidden=$('clock').hidden=!b.field
  if(!b.field)$('use').hidden=$('ride').hidden=true
  updateBoss()
  duetHud(h)
  $('quick').hidden=!b.field||b.field.fighting
  $('postbox').hidden=!b.field||b.field.fighting||!b.field.mail.enabled
  $('game').classList.toggle('awakened', h.awake > 0)
  const rank=classId(profile),code=profile.student+'-'+rank
  const canPromote=!rank?profile.level>=5:rank<3&&profile.level>=12&&profile.travel.training[profile.student]>=practiceNeeded
  $('game').classList.toggle('canPromote',canPromote)
  $('game').classList.toggle('skilled',!!rank)
  if (bar.dataset.student !== code) {
    bar.dataset.student = code
    $('game').dataset.hero=b.student.art
    setText(document.querySelector('.who strong'), b.student.name)
    setText(document.querySelector('.who span'), b.title)
    slots.forEach(({el},i)=>{
      el.hidden=!spells[i]
      if(!spells[i])return
      el.setAttribute('aria-label',spells[i].name+' '+spells[i].key)
      if(i>=7)el.firstElementChild.outerHTML=skillIcon(profile.student,(rank-1)%2+1,spells[i].key)
    })
  }
  bar.hidden = campus
  $('campusbar').hidden = !campus
  document.querySelector('.wave').hidden = campus||!!b.field
  $('controls').classList.toggle('campus', campus)
  if (campus) {
    $('interact').disabled = !b.near
    setText($('interact'), b.near?.material ? '채집 [E]' : '대화 [E]')
  }
  setText(hp, Math.ceil(h.hp) + ' / ' + b.hpMax)
  setText(mp, Math.ceil(h.mp) + ' / ' + b.mpMax)
  hp.parentElement.firstElementChild.style.width = (h.hp / b.hpMax) * 100 + '%'
  mp.parentElement.firstElementChild.style.width = (h.mp / b.mpMax) * 100 + '%'
  setText($('level'), 'Lv. ' + profile.level)
  setText($('rounds'),b.sky?2:3)
  if(b.field)fieldHud(b.field)
  else if(b.sky){
    const sc=schools[b.sky.id]
    setText($('place'),sc.name)
    setText($('wave'),b.wave)
    setText($('questTitle'),b.wave===1?sc.task:sc.attack)
    goal.dataset.key='rail'
    const lock=b.enemies[0]?.lock
    setText(goal,b.wave===1?lessonTitle(b):lock?sealHint[lock.kind]:sc.hint)
    $('mission').hidden=false
    setText($('mission'),b.wave===1?'다음 위치 [V]　·　마물 '+b.enemies.length+'마리':lock&&lock.kind!==3?'봉인으로 이동 [V]':'수업 안내　›')
  }else{
  setText($('place'), campus ? '교내 광장' : locations[b.stage].name)
  setText($('wave'), b.wave)
  setText($('questTitle'), campus ? '교내 채집' : locations[b.stage].quest)
  const m = b.mission
  $('mission').hidden = !m
  if (m)
    setText(
      $('mission'),
      m.done
        ? '✦ ' + m.name + ' 완료'
        : '✦ ' +
            { tome: '책 근처에 머물기', coin: '연타', shards: '결정 모으기' }[m.kind] +
            '　' +
            Math.floor(m.progress) +
            ' / ' +
            m.goal +
            (m.kind === 'tome' ? '초' : '')
    )
  const count = b.total - b.enemies.length
  if (campus) {
    goal.dataset.key = 'campus'
    setText(goal, '재료 모으기　' + (6 - b.points.length) + ' / 3')
  } else if (goal.dataset.key !== b.wave + '-' + count) {
    goal.dataset.key = b.wave + '-' + count
    goal.innerHTML =
      (b.wave === 3 ? '수호자 무리 처치' : '마물 처치') + '<b>' + count + ' / ' + b.total + '</b>'
  }
  }
  const exp = profile.level === 99 ? 100 : (profile.xp / xpGoal(profile.level)) * 100
  xp.firstElementChild.style.width = exp + '%'
  setText(xp.lastElementChild, 'EXP　' + exp.toFixed(1) + '%')
  if (combo.dataset.key !== String(b.combo)) {
    combo.dataset.key = b.combo
    combo.hidden = b.combo < 3
    combo.innerHTML = '<b>' + b.combo + '</b>COMBO'
  }
  const codex = $('codex'),
    last = director.entry || b.records.at(-1)
  const status = !prefs.ai
    ? '로컬'
    : director.waiting
      ? '생성 중…'
      : last?.source === 'codex'
        ? '연결됨'
        : last
          ? '로컬'
          : '대기'
  setText(codex,b.sky?weather[b.sky.weather][0]:b.field?.ocean?'기록 '+flags(profile.travel.tide.stamps)+' / 8':b.field?'음표 '+flags(profile.travel.seals)+' / 8':'Codex · ' + status)
  codex.classList.toggle('live', status === '연결됨')
  for (const [i, o] of slots.entries()) {
    if(!spells[i])continue
    const delay = h.cd[i]
    o.el.classList.toggle('charged', i === 4 && h.energy >= 100)
    o.el.classList.toggle('lacking', h.mp < spells[i].mp)
    const charging = i === 4 && !delay
    const percent = delay ? Math.min(1, delay / spells[i].cd) * 100 : charging ? 100 - h.energy : 0
    o.shade.style.setProperty('--cool', percent + '%')
    setText(o.shade, delay && i ? (delay < 1 ? delay.toFixed(1) : Math.ceil(delay)) : '')
    setText(o.extra, charging ? h.energy + '%' : '')
    if (i === 6) setText(o.qty, profile.potions)
  }
}
function stopInputs() {
  keys.clear()
  hotFire = mouseFire = false
  resetStick()
  cursor = null
  $('tooltip').hidden = true
}
function narrative(kind){
  const ids=scenesFor(kind,b,expedition)
  if(kind==='finale'&&expedition.t.finale===2){
    expedition.t.decisions[3]=0
    if(!ids.includes(24))ids.push(24)
  }
  if(reader.begin(ids,kind)){
    save()
    open('story')
  }else open(kind)
}
function turn(verb,index){
  const next=verb==='decision'?reader.pick(index):reader.move(verb==='prev'?'back':verb)
  b.hero.hp=Math.min(b.hpMax,b.hero.hp)
  save()
  if(verb==='decision')sound.play('tone',index+2)
  open(next)
}
function open(kind) {
  if(dormTitles[kind]&&(!b.field||b.field.fighting)){
    close()
    banner('전투가 끝난 뒤 기숙사에 갈 수 있어요')
    return
  }
  if(kind==='mode'&&!['mode','medals'].includes(modal))modeReturn=modal||'settings'
  stopInputs()
  modal = kind
  $('veil').hidden = false
  $('hud').inert = true
  $('limit').hidden = true
  $('banner').hidden = true
  const locked = ['railChoice','railLoss','boarding','choice', 'won', 'lost','rescue','crossing'].includes(kind)
  const panel = $('panel')
  panel.scrollTop=0
  panel.dataset.page=kind
  if(kind==='library')reader.shelf??=shelve(profile.travel.chapters.at(-1))
  if(kind==='map'&&!Number.isInteger(expedition.selection))expedition.selection=expedition.z
  panel.innerHTML = kind==='admission'?admission(profile,selectedStudent,fresh):kind==='story'?reader.html():`<header><h2 id="heading">${titles[kind]}</h2>${locked ? '' : '<button class="close" data-act="close" aria-label="닫기">×</button>'}</header><div class="content">${['saves','restore'].includes(kind)?saves.html(kind,profile,fresh):panelHTML(kind, b, prefs, director, logs, nextStage, {shelf:reader.shelf,trade,railResult,fresh})}</div>`
  if(kind==='map'&&expedition.ocean)setText($('heading'),'누벨 해저 지도')
  if(kind==='journey'&&expedition.ocean)setText($('heading'),'내일을 빌린 왕국')
  if(kind==='guide'&&expedition.ocean)setText($('heading'),'바다 마물과 항해 수첩')
  if(kind==='map')drawMap($('chart'),expedition,expedition.selection)
  for(const canvas of panel.querySelectorAll('[data-sprite]')){
    const [key,i]=canvas.dataset.sprite.split(' ')
    if(art[key])miniature(canvas,key,Number(i))
  }
  if($('roomStage'))drawRoom($('roomStage'),expedition,kind==='furnish',0)
  if (kind === 'log' && director.entry)
    scene(panel.querySelector('[data-preview]'), b.stage, director.entry.event, profile.student)
  if (kind === 'log')
    for (const canvas of panel.querySelectorAll('[data-memory]')) {
      const m = profile.album[Number(canvas.dataset.memory)]
      scene(canvas, m.stage, m.event, m.student)
    }
  if (kind === 'choice' && director.entry)
    scene(panel.querySelector('canvas'), b.stage, director.entry.event, profile.student)
  panel.focus({ preventScroll: true })
}
function close() {
  modal = ''
  $('hud').inert = false
  $('veil').hidden = true
  stopInputs()
}
function dismiss() {
  if(modal==='story'){turn('skip');return}
  if(fresh&&modal!=='crossing'){
    if(modal!=='admission')open('admission')
    return
  }
  if (!['railChoice','railLoss','boarding','choice', 'lost', 'won','rescue','crossing'].includes(modal)) close()
}
$('hud').addEventListener('click', (e) => {
  const kind = e.target.closest('[data-open]')?.dataset.open
  if (kind && !modal) {
    sound.play('click')
    visit(kind)
  }
})
$('veil').oninput = e=>{
  const key=e.target.dataset.level
  if(!['musicVolume','effectsVolume'].includes(key))return
  prefs[key]=e.target.valueAsNumber
  e.target.nextElementSibling.textContent=prefs[key]+'%'
  sound.volume()
}
$('veil').onchange=e=>{
  if(e.target.dataset.level)save()
}
$('veil').onclick = (e) => {
  if (e.target === $('veil')) return dismiss()
  if(e.target.id==='chart'){
    expedition.pin=clickMap(expedition,mapPos(e.target,e,expedition))
    expedition.selection=regionAt(expedition.pin)
    open('map')
    return
  }
  const act = e.target.closest('[data-act]')?.dataset.act
  if (!act) return
  sound.play('click')
  const verb=act.split('-')[0],key=act.slice(verb.length+1)
  if(worldAction(verb,key))return
  switch (verb) {
    case 'toggle':
      prefs[key] = !prefs[key]
      sound.volume()
      if (key === 'ai' && director.ctx) director.prepare(director.ctx, prefs.ai)
      save()
      open(modal)
      break
    case 'choose':
      b.choose(director.entry, key)
      close()
      break
    case 'bond': {
      const { event: ev, id } = profile.album[Number(key)]
      b.companion(profile.pet === id ? null : id)
      message(b.pet ? ev.monster + ' 동행 시작!' : '마물을 일지로 돌려보냈어요.')
      save()
      close()
      banner(b.pet ? ev.monster + ' 동행 시작!' : '동행 해제')
      break
    }
    case 'resume':
      enterWorld()
      break
    case 'campus':
      enterWorld(true)
      break
    case 'pickStudent':
      if(modal==='admission'&&profile.travel.skills[Number(key)]){
        selectedStudent=Number(key)
        open('admission')
      }
      break
    case 'modeSelect':
      if(fresh&&changeDifficulty(b,Number(key)))open('admission')
      break
    case 'admit':
    case 'swap':
      if(verb==='admit'&&modal!=='admission')return
      if(b.field?.fighting){close();banner('전투가 끝난 뒤 교대해 주세요');return}
      if(!b.field||!Number.isInteger(Number(key))||!b.profile.travel.skills[Number(key)])return
      if(!fresh&&profile.student===Number(key)){close();return}
      if(fresh)fresh=false
      profile.travel.followMemory=false
      const health=b.hero.hp/b.hpMax
      profile.student = Number(key)
      b.hero.hp=b.hpMax*health
      save()
      enterWorld()
      hud()
      banner(b.student.name + ' · ' + b.student.job)
      break
    case 'craft':
      if (craft(profile, key)) {
        sound.play('level')
        save()
        open('alchemy')
      }
      break
    case 'stage':
      if(b.field?.guardian||b.field?.siege){close();banner('전투를 마치고 실습을 시작하세요');return}
      nextStage = Number(key)
      if (b.field||b.state === 'campus') {
        start(nextStage)
        close()
      } else open('confirm')
      break
    case 'new':
      start(Number(key))
      close()
      break
    case 'restart':
      start(nextStage)
      close()
      break
    case 'retry':
      director.prepare(b.context(), true)
      break
    case 'local':
      director.useLocal()
      break
    case 'potion':
    case 'wand':
      if (b.buy(act)) open('bag')
      break
    case 'close':
      dismiss()
      break
    default:
      if (titles[verb]) visit(verb)
  }
}
function input() {
  const held = (...codes) => Number(codes.some((code) => keys.has(code)))
  return {
    x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + inputStick.x,
    y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + inputStick.y,
    fire: mouseFire || hotFire || keys.has('KeyZ'),
  }
}
const shortcuts = {
  Escape: 'settings',
  KeyI: 'bag',KeyO:'hall',
  KeyY:'stable',KeyU:'student',
  KeyK: 'book',
  KeyJ: 'log',
  KeyH: 'help',
  KeyN:'postal',KeyL:'library',KeyM:'map',KeyT:'school',KeyB:'guide',KeyP:'career',
}
const casts = ['KeyZ', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'Space', 'Digit1','KeyC','KeyX']
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || !ready) return
  if (!e.repeat) sound.unlock()
  if(modal==='admission'){
    if(['ArrowLeft','ArrowRight'].includes(e.code)){
      e.preventDefault()
      if(!e.repeat){
        selectedStudent=(selectedStudent+(e.code==='ArrowLeft'?5:1))%6
        sound.play('click')
        open('admission')
      }
    }else if((e.code==='Enter'||e.code==='Space')&&!e.target.closest?.('button')){
      e.preventDefault()
      if(!e.repeat)document.querySelector('.admitButton').click()
    }else if(e.code==='Escape'&&!fresh)dismiss()
    return
  }
  if(modal==='story'&&['Space','Enter','ArrowLeft','ArrowRight','Digit1','Digit2','Digit3'].includes(e.code)){
    e.preventDefault()
    if(!e.repeat){
      if(e.code.startsWith('Digit'))turn('decision',Number(e.code.slice(-1)))
      else turn(e.code==='ArrowLeft'?'prev':'next')
    }
    return
  }
  if(modal==='tideGame'&&expedition.running?.z===4){
    const i=pianoKeys.findIndex(k=>e.code==='Key'+k)
    if(i>=0||e.code==='Space'){
      e.preventDefault()
      if(!e.repeat)worldAction(i>=0?'seaKey':'recital',String(i))
      return
    }
  }
  const menu = shortcuts[e.code]
  if (menu && !e.repeat) {
    if (modal) {
      if (menu === modal || e.code === 'Escape') dismiss()
    } else visit(menu)
    return
  }
  if(modal==='activity'&&expedition.activity?.z===8&&e.code==='Space'&&!e.repeat){e.preventDefault();worldAction('move','0');return}
  if(modal==='fishing'&&e.code==='Space'&&!e.repeat){
    e.preventDefault()
    worldAction(expedition.fishing.status?'recast':'reel')
    return
  }
  if (modal) return
  if(!e.repeat&&e.code==='Digit2'){callFriend(b);return}
  if(b.sky&&!e.repeat&&e.code==='KeyV'){guideLesson(b);return}
  if(b.field&&!e.repeat){
    if(e.code==='ShiftLeft'||e.code==='ShiftRight'){toggleRide();return}
    if(e.code==='KeyG'){
      if(!b.field.interact())banner('가까운 인물이나 물건에 다가가세요')
      return
    }
    if(e.code==='KeyV'){if(b.field.arrival)b.field.cancel();else b.field.navigate();return}
  }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  keys.add(e.code)
  const i = casts.indexOf(e.code)
  if (b.state === 'campus' && i === 2 && !e.repeat) b.interact()
  else if (i >= 0 && !e.repeat) b.cast(i, input())
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  stopInputs()
  if (!modal && b.state === 'battle') open('settings')
})
window.addEventListener('pagehide',save)
window.addEventListener('resize', () => {
  r.resize()
  if(ready&&modal)r.draw(b,null,true)
})
window.addEventListener('pointerdown', () => sound.unlock())
world.oncontextmenu = (e) => e.preventDefault()
world.onpointermove = (e) => {
  cursor = r.world(e.clientX, e.clientY)
}
world.onpointerleave = () => {
  cursor = null
}
world.onpointerdown = (e) => {
  if (modal || !ready) return
  const point = r.world(e.clientX, e.clientY),
    enemy = r.enemyAt(b, point)
  if(b.field){
    const o=b.field.objectAt(point)
    if(e.button===2||!enemy){
      if(o&&e.button===0)b.field.go(o,true)
      else b.field.go(point)
      return
    }
    b.field.cancel()
    if(dist(b.hero,enemy)>655){b.field.go(enemy);b.target=enemy;return}
  }
  if (b.state === 'campus') {
    const p = b.points.find(
      (o) => Math.abs(point.x - o.x) < o.size * 0.6 && point.y >= o.y - o.size - 40 && point.y < o.y + 32
    )
    if (p) b.interact(p)
    else b.moveTo(point)
    return
  }
  if (e.button === 2 || (!enemy && (b.sky||e.pointerType === 'touch'))) {
    b.moveTo(point)
  } else if (e.button === 0) {
    b.target = enemy || null
    mouseFire = true
    world.setPointerCapture(e.pointerId)
    b.cast(0, input())
  }
}
world.onlostpointercapture = () => {
  mouseFire = false
}
const joy = $('joystick')
function resetStick() {
  stick = null
  inputStick = { x: 0, y: 0 }
  joy.firstElementChild.style.transform = ''
}
function moveStick(e) {
  if (stick !== e.pointerId) return
  const box = joy.getBoundingClientRect()
  const x = e.clientX - box.left - box.width / 2,
    y = e.clientY - box.top - box.height / 2
  const len = Math.hypot(x, y),
    d = Math.min(len, box.width * 0.35)
  if (len < 4) {
    inputStick = { x: 0, y: 0 }
    joy.firstElementChild.style.transform = ''
    return
  }
  inputStick = { x: x / len, y: y / len }
  joy.firstElementChild.style.transform =
    'translate(' + inputStick.x * d + 'px,' + inputStick.y * d + 'px)'
}
joy.onpointerdown = (e) => {
  stick = e.pointerId
  joy.setPointerCapture(stick)
  moveStick(e)
}
joy.onpointermove = moveStick
joy.onlostpointercapture = resetStick

let last = performance.now(),
  lastHUD = 0
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.08)
  last = now
  if (!modal) {
    let remaining = dt
    const current = input()
    if(prefs.auto&&b.field&&b.destination&&!b.field.fighting&&!current.x&&!current.y&&dist(b.hero,b.destination)>265)b.cast(5)
    while (remaining > 0 && !modal) {
      const step = Math.min(remaining, 1 / 60)
      b.update(step, current)
      remaining -= step
    }
    forecastTime -= dt
    if (forecastTime <= 0 || b.state !== 'battle' || !director.entry) $('forecast').hidden = true
    bannerTime -= dt
    if (bannerTime <= 0) $('banner').hidden = true
    if (b.state === 'battle' && b.time - began >= (b.wave === 1 ? 2 : 6)) prepare()
    if (b.state === 'ready') began = b.time
    r.draw(b, cursor, !prefs.shake)
    if (now - lastHUD > 40) {
      hud()
      lastHUD = now
    }
  }
  if((modal==='hall'||modal==='furnish')&&prefs.shake&&now-lastHUD>55){
    drawRoom($('roomStage'),expedition,modal==='furnish',now*.001)
    lastHUD=now
  }
  sound.music(document.hidden?'':selectScore(b,modal,reader))
  if(modal==='tideGame'&&expedition.running?.playing){
    const a=expedition.running
    advanceSong(a,dt)
    if(a.playing)showSong($('panel'),a)
    else if(expedition.finishPuzzle()){sound.play('level');close()}
    else open('tideGame')
  }
  if(modal==='activity'&&expedition.activity?.z===8){
    const a=expedition.activity
    a.phase+=dt*(2.7+.55*a.stage)
    a.value=.5-.48*Math.cos(a.phase)
    $('needle').style.left=a.value*100+'%'
  }
  if(modal==='fishing'&&!expedition.fishing.status){
    const fish=expedition.fishing
    fish.phase+=dt*2.66
    fish.value=.5-.48*Math.cos(fish.phase)
    $('needle').style.left=fish.value*100+'%'
  }
  requestAnimationFrame(frame)
}
let began = 0
function resumeSession(){
  enterWorld()
  r.draw(b,null,true)
  if(reader.resume()){
    const undersea=['arrival','district','stamp','chronometer','tideVictory','tideEnd'].includes(reader.after)
    if(reader.after!=='table'&&!reader.after.startsWith('rail')&&undersea!==!!expedition.ocean)reader.after='library'
    if(reader.after==='district')expedition.current=expedition.byId['way'+(reader.id-45)]
    if(reader.after==='stamp')expedition.lastSeal=[...profile.travel.chapters].reverse().find(id=>id>=54&&id<=61)-53
    if(reader.after==='chronometer')expedition.current=expedition.byId.chronometer
    if(reader.after==='stamp'&&!expedition.lastSeal||reader.after==='district'&&!expedition.current)reader.after='library'
    if(reader.after==='seal')expedition.lastSeal=[...profile.travel.chapters].reverse().find(id=>id>=9&&id<=16)-8
    if(reader.after==='chapter'&&reader.id>=1&&reader.id<=8)expedition.current=expedition.byId['way'+reader.id]
    if((reader.after==='seal'&&!expedition.lastSeal)||(reader.after==='chapter'&&!expedition.current))reader.after='library'
    open('story')
  }
  hud()
}
async function loadSave(p,newAdventure=false){
  if(!p){
    saves.issue='저장 공간을 사용할 수 없어서 현재 모험을 그대로 유지합니다.'
    open('saves')
    return
  }
  Object.assign(profile,p)
  fresh=newAdventure
  selectedStudent=p.student
  railResult=null
  reader.shelf=undefined
  await restoreWorld()
  saves.issue=''
  saves.pending=null
  resumeSession()
  if(newAdventure&&!modal)open('admission')
}
$('savefile').onchange=async(e)=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  let raw=''
  try{if(file.size<=fileLimit)raw=await file.text()}catch{}
  if(modal==='saves')open(saves.stage(raw)?'restore':'saves')
}
function needsSeaArt(){
  const t=profile.travel
  return t.tide.active||t.tide.fin===2||t.chapters.some(id=>id>=44&&id<110)
}
async function restoreWorld(){
  if(needsSeaArt()){
    open('crossing')
    try{await preloadOcean()}catch{
      profile.travel.tide.active=false
      saves.issue='누벨 그림을 불러오지 못했어요.'
    }
  }
  if(profile.travel.chapters.some(id=>id>=67&&id<110)){
    try{await preloadSky()}catch{saves.issue='하늘 열차의 그림을 다시 불러와야 해요.'}
  }
  if(profile.travel.tide.active){
    expedition=new Nouvel(b,oceanMap)
    oceanMap=expedition.map
  }else expedition=new Expedition(b,academyMap)
}
function railScenes(ids,after){
  if(reader.begin(ids,after)){
    save()
    open('story')
  }else open(after)
}
async function train(){
  if(!b.field||b.field.fighting||profile.travel.tide.fin!==2||modal==='boarding')return
  open('boarding')
  try{await preloadSky()}catch{
    close()
    banner('열차 그림을 불러오지 못했어요. 다시 시도하세요.')
    return
  }
  railScenes(railChapters(profile.travel),'rail')
}
async function sail(undersea){
  if(modal==='crossing'||!b.field||b.field.fighting)return
  save()
  open('crossing')
  try{
    if(undersea)await preloadOcean()
    const next=swapRealm(expedition,undersea,undersea?oceanMap:academyMap)
    if(!next){close();return}
    expedition=next
    if(undersea)oceanMap=next.map
    enterWorld()
    banner(undersea?'누벨 왕립학당':'아스텔 학원')
  }catch(error){
    close()
    console.error(error)
    banner('항로를 불러올 수 없어요. 다시 시도하세요.')
  }
}
try {
  await preload((done,total)=>{
    $('preload').max=total
    $('preload').value=done
    $('address').textContent='마법학교를 불러오고 있어요　'+Math.floor(done/total*100)+'%'
  })
  if(needsSeaArt()){
    $('address').textContent='여행 기록을 펼치고 있어요'
    await restoreWorld()
  }
  resumeSession()
  if(fresh)open('admission')
  $('loading').hidden = true
  $('hud').hidden = false
  ready = true
  requestAnimationFrame(frame)
} catch (e) {
  $('loading').textContent = '그림을 불러오지 못했어요. 새로고침해 주세요.'
  console.error(e)
}

// Field menus share the same pause boundary as dungeon choices. Close before navigating,
// since an interaction within reach may immediately bring up another dialogue.
function worldAction(verb,key){
  const f=expedition,t=f.t,i=Number(key)
  const refresh=()=>{
    const y=$('panel').querySelector('.content').scrollTop
    save()
    open(modal)
    $('panel').querySelector('.content').scrollTop=y
  }
  switch(verb){
    case 'tile':
    case 'putAway':
      if(modal==='furnish'&&t.dorm.owned[f.decor??0]&&place(t.dorm,f.decor??0,verb==='tile'?i:-1))refresh()
      break
    case 'decor':if(modal==='furnish'&&t.dorm.owned[i]!==undefined){f.decor=i;refresh()}
      break
    case 'buyDecor':
      if(modal==='furnish'&&acquire(profile,i)){sound.play('level');refresh()}
      break
    case 'theme':if(modal==='furnish'&&renovate(t,i))refresh();break
    case 'plant':if(modal==='farm'&&plant(t.dorm,i))refresh();break
    case 'fertilize':if(modal==='farm'&&feedBeds(profile))refresh();break
    case 'harvest':if(modal==='farm'&&harvest(t.dorm)){sound.play('pickup');refresh()}break
    case 'bake':if(['table','kitchen'].includes(modal)&&bake(t.dorm,i)){sound.play('pickup');refresh()}break
    case 'taste':if(modal==='kitchen'&&taste(t.dorm,i)){sound.play('level');refresh()}break
    case 'partner':if(modal==='table'&&setPartner(profile,i))refresh();break
    case 'invite':{
      if(modal!=='table')break
      const ids=invite(profile,i)
      if(!ids)break
      sound.play('level')
      if(reader.begin(ids,'table')){save();open('story')}
      else refresh()
      break
    }
    case 'mount':if(modal==='stable')toggleRide(i);break
    case 'train':train();break
    case 'station':{
      if(!b.field||f.fighting||!schools[i]||t.tide.fin!==2||i===18&&!canReturn(t.sky))break
      t.sky.dest=i
      const id=i===18?106:68+i
      save()
      railScenes(t.chapters.includes(id)?[]:[id],'railArrival')
      break
    }
    case 'bless':
      if(b.field&&!f.fighting&&marks(t.sky,i)>=2){
        t.sky.line=i
        sound.play('tone',i)
        refresh()
      }
      break
    case 'board':
      if(!['railArrival','railLoss'].includes(modal))break
      if(!art.railcast||!art.guardians1||!art.guardians2){train();break}
      if(embark(b,t.sky.dest)){
        director.reset()
        logs=[]
        close()
        banner(schools[t.sky.dest].task+'　·　다음 위치 [V]',2)
        message(weather[b.sky.weather].join('　·　'))
        message('목표를 누르면 다음 위치로 이동해요.')
      }
      break
    case 'reply':
      if(signReply(b,i)){
        close()
        banner('수호자전　·　각성 [F] 준비 완료',1.8)
        message(schools[t.sky.dest].hint)
      }
      break
    case 'disembark':
      if(b.sky){enterWorld();open('rail')}
      break
    case 'preview':
      f.mail.selected=i
      open('postcard')
      break
    case 'followpost':
      close()
      if(!f.mail.begin(i))banner('다른 우편을 먼저 마치세요')
      break
    case 'pressstamp':
      if(!f.mail.play(i))open('stamps')
      break
    case 'droporder':
      f.mail.cancel()
      open('postal')
      break
    case 'deliver':
      f.mail.handOver(i)
      break
    case 'mailpet':
      if(!f.fighting&&f.mail.befriend(i)){
        close()
        banner(b.pet?'마물 우편단 친구와 함께 출발해요!':'배달부를 우편단으로 돌려보냈어요.')
      }
      break
    case 'dive':case 'surface':sail(verb==='dive');break
    case 'join':f.sea.joined=true;save();open('journey');break
    case 'study':
      if(study(profile,i)){sound.play('tone',i);refresh()}
      break
    case 'unstudy':
      stars(profile).fill(0)
      b.hero.mp=Math.min(b.hero.mp,b.mpMax)
      refresh()
      break
    case 'socket':
      if(b.field&&!f.fighting&&socket(profile,i)){sound.play('tone',i);refresh()}
      break
    case 'etch':
      if(b.field&&f.ocean&&!f.z&&!f.fighting&&engrave(profile,i)){sound.play('level');refresh()}
      break
    case 'reshuffle':f.running=oceanGame(8);open('tideGame');break
    case 'recital':
      if(f.running&&!f.running.playing){
        startSong(f.running)
        open('tideGame')
      }
      break
    case 'seaKey':
      if(f.running?.z===4)sound.play('tone',[0,2,4,7][i])
      if(f.movePuzzle(i)){sound.play('level');close()}
      else if(!f.running?.playing)open('tideGame')
      break
    case 'saves':
      if(b.field&&!f.fighting){
        saves.pending=null
        save()
        open('saves')
      }
      break
    case 'slot':
      if(modal==='saves'){
        const newAdventure=!saves.read(i)
        if(save())loadSave(saves.switchTo(i),newAdventure)
        else open('saves')
      }
      break
    case 'export':
      f.checkpoint()
      downloadProfile(profile)
      break
    case 'import':$('savefile').click();break
    case 'backup':
      saves.pending=saves.read(-1)?.profile
      if(saves.pending)open('restore')
      break
    case 'applysave':if(modal==='restore')loadSave(saves.restore(fresh?null:profile,prefs));break
    case 'prev':case 'next':case 'skip':case 'decision':
      turn(verb,i)
      break
    case 'ending':
      if(reader.begin([24],'library',true,i))open('story')
      break
    case 'shelf':
      reader.shelf=i
      open('library')
      break
    case 'anthology':{
      const ids=chaptersIn(profile,reader.shelf).filter(id=>!key||Math.floor((id-26)/3)===i)
      if(reader.begin(ids,'library',true))open('story')
      break
    }
    case 'read':
      if(t.chapters.includes(i)){
        reader.shelf=shelve(i)
        reader.begin([i],'library',true)
        open('story')
      }
      break
    case 'memo':t.mail.track=false;trackMemory(f);break
    case 'duel':close();if(!rivalBattle(f))banner('기억의 주인에게 다가가세요');break
    case 'mainquest':t.mail.track=false;t.followMemory=false;t.side=0;f.cancel();save();open('journey');break
    case 'residentgo':
      t.mail.track=false
      t.followMemory=false
      close()
      if(t.favors[i]===1&&solveAsWalk(i)){t.side=i;f.navigate()}
      else f.go(f.byId['resident'+i],true)
      break
    case 'friend':
      if(b.befriend(i)){
        close();banner(b.pet?'새로운 동료와 모험을 시작해요':'동행을 해제했어요')
      }
      break
    case 'favor':
      if(finish(f,i)){sound.play('level');open('friendship');break}
      if(accept(f,i)){
        t.mail.track=false
        t.followMemory=false
        if(solveAsWalk(i)){close();f.navigate()}
        else open('activity')
      }
      break
    case 'move':
      if(solve(f.activity,i,b.rand)&&finish(f,f.activity.z)){sound.play('level');open('friendship')}
      else open('activity')
      break
    case 'class':
      if(b.field&&!b.field.fighting&&promote(profile,i)){
        b.hero.cd[7]=0;b.hero.cd[8]=0
        b.hero.hp=Math.min(b.hero.hp,b.hpMax)
        save()
        close()
        sound.play('level')
        b.burst(b.hero,'#fddb67',191,'level')
        banner('✦ '+b.title+' 전직! ✦',2.5)
      }
      break
    case 'learn':
      if(learn(profile,i)){sound.play('pickup');refresh()}
      break
    case 'respec':respec(profile);refresh();break
    case 'difficulty':
      if(changeDifficulty(b,i)){
        save()
        sound.play('tone',i+1)
        open(modeReturn)
      }
      break
    case 'backmode':
      open(modeReturn)
      break
    case 'outfit':
      if(outfit(profile)){sound.play('pickup');refresh()}
      break
    case 'equip':
      if(handleGear(profile,i,true)){
        b.hero.hp=Math.min(b.hero.hp,b.hpMax)
        refresh()
      }
      break
    case 'sewing':case 'offer':case 'upgrade':
      trade=key
      open(verb)
      break
    case 'confirmtrade':
      if(modal==='offer'&&(trade==='all'?liquidate(profile):handleGear(profile,Number(trade),false))){
        trade=null
        save()
        sound.play('pickup')
        open('equipment')
      }
      break
    case 'temper':
      if(modal==='upgrade'&&b.field&&!f.fighting&&temper(profile,Number(trade))){
        trade=null
        save()
        sound.play('level')
        open('equipment')
      }
      break
    case 'tailor':
      if(modal==='sewing'&&b.field&&!f.fighting&&tailor(profile,i)){
        sound.play('pickup')
        refresh()
      }
      break
    case 'badge':
      if(b.field&&!f.fighting&&setBadge(profile,i)){
        b.hero.mp=Math.min(b.hero.mp,b.mpMax)
        sound.play('tone',4)
        refresh()
      }
      break
    case 'mapzoom':
      if(modal==='map'){f.zoomed=!f.zoomed;open('map')}
      break
    case 'layer':
      if(modal==='map'&&mapLayers[i]){f.layer=i;f.pin=null;open('map')}
      break
    case 'pin':
      f.selection=i;f.pin=null;open('map')
      break
    case 'walkpin':close();walkPin(f);break
    case 'walk':close();f.go(f.byId[key],true);break
    case 'warp':close();if(!f.warp(i))banner('전투가 끝난 뒤 전이할 수 있어요');break
    case 'track':t.mail.track=false;t.followMemory=false;t.side=0;if(f.ocean)f.sea.tracking=i;else t.tracking=i;save();open('journey');break
    case 'fight':close();if(!f.challenge(i))banner('수호자에게 다가가서 도전하세요');break
    case 'enroll':f.enroll();open('journey');break
    case 'navigate':close();f.navigate();break
    case 'stop':f.cancel();close();break
    case 'reel':f.catchFish(f.fishing.value);open('fishing');break
    case 'recast':f.interact(f.current);break
    case 'cook':if(f.cook()){sound.play('level');refresh()}break
    case 'sleep':
      if(!f.fighting){
        t.offset=(t.offset+1920-f.date)%1440
        b.hero.hp=b.hpMax;b.hero.mp=b.mpMax
        b.hero.cd.fill(0)
        save()
        close()
        banner('상쾌한 아침! 체력과 마나를 회복했어요.')
      }
      break
    case 'job':if(f.job(i))refresh();break
    case 'resurrect':enterWorld(true);break
    case 'homeend':
      close()
      if(f.warp(0))f.go(f.ocean?f.byId.lien:f.byId.prof,true)
      break
    case 'play':sound.play('tone',i);break
    default:return false
  }
  return true
}
