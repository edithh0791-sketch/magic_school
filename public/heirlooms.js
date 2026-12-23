// Each personal quest teaches an existing combat technique. Missing it makes the
// opponent sturdier, but cannot make the story unwinnable.
export const memories=[
  {region:1,title:'반송함 열일곱 번째 칸',site:'닫힌 우체국',boss:'우편대장 로코',tactic:'volley',
   lesson:'얼린 뒤 공격하기',hint:'Q로 얼린 뒤 얼어 있는 동안 세 번 더 공격하세요.',goal:3,
   prize:'우편대장의 깃펜',gift:'얼어 있는 적에게 피해 +30%'},
  {region:6,title:'여기서부터는 걸어서',site:'마지막 초소',boss:'백은 근위대장',tactic:'charge',
   lesson:'황금 반격 성공',hint:'붉은 예고가 끝날 때 R로 공격을 한 번 받아 내세요.',goal:1,
   prize:'한 뼘의 깃발',gift:'반격에 성공하면 붉은 발톱 Q를 즉시 다시 사용'},
  {region:2,title:'별이 지는 방향',site:'하늘을 보는 활터',boss:'낮별 공작',tactic:'nova',
   lesson:'마물에게 적중',hint:'Z와 Q를 섞어 마물에게 열두 발을 맞히세요.',goal:12,
   prize:'봄바람 시위',gift:'잎새 화살이 두 발마다 근처 적에게 한 번 튕김'},
  {region:5,title:'대본에 없는 이름',site:'안개 극장',boss:'무대감독 라울',tactic:'volley',
   lesson:'연막을 두르고 적중',hint:'R 연막을 쓴 뒤 4초 안에 다섯 번 적중시키세요. E가 유용해요.',goal:5,
   prize:'은박 입장권',gift:'연막이 끝난 뒤에도 3초 더 치명타 강화'},
  {region:3,title:'쉼표가 있던 자리',site:'썰물의 연주대',boss:'진주왕관 해파리',tactic:'nova',
   lesson:'낮은음부터 순서대로',hint:'Z → Q → E → R 순서로 연주하세요. 다른 기술을 써도 진행은 유지돼요.',goal:4,
   prize:'소라 조율쇠',gift:'푸른 화음 Q를 연주할 때마다 체력 5% 회복'},
  {region:7,title:'말썽 장치 제0호',site:'바늘산 비행장',boss:'불사조 영호',tactic:'quake',
   lesson:'포탑으로 적중',hint:'Q로 종달새 포탑을 설치하고 포탑 근처에서 싸워 다섯 발을 맞히세요.',goal:5,
   prize:'구부러진 나사',gift:'종달새 포탑의 탄환이 주변 마물에게도 폭발 피해'}
]
export const memoryId=(student,part)=>26+student*3+part
export const attuned=p=>p.travel.memories[p.student]===3
export const memoryFor=f=>memories[f.b.profile.student]
export function memoryTarget(f){
  const p=f.b.profile,i=p.student,status=f.t.memories[i]
  if(!f.t.followMemory||!(status===1||status===2))return null
  const quest=memories[i]
  return {title:quest.title,detail:quest.site+' 찾아가기',target:f.byId['memory'+i]}
}
export function trackMemory(f){
  const p=f.b.profile,i=p.student,t=f.t
  if(!f.active||f.fighting||!t.paths[i]||t.memories[i]===3)return false
  t.followMemory=true
  t.side=0
  f.cancel()
  if(!t.memories[i])t.memories[i]=1
  f.save()
  f.open('memory')
  return true
}
export function rivalBattle(f){
  const p=f.b.profile,i=p.student,quest=memories[i],site=f.byId['memory'+i]
  if(!f.active||f.guardian||f.t.memories[i]<2||Math.hypot(f.b.hero.x-site.x,f.b.hero.y-site.y)>171)return false
  const pos=f.nav.nearest({x:site.x+220,y:site.y-50})
  const foe=f.create(quest.region,0,pos,true)
  const level=Math.min(22,p.level),hp=Math.round((5550+level*742)*(1+p.wand*.025))
  Object.assign(foe,{rival:i,name:quest.boss,progress:0,size:208,tactic:quest.tactic,
    damage:45+level*2,hp,max:hp,special:2.75,speed:101})
  f.startBoss(foe)
  return true
}
export function trialInfo(e){
  const def=memories[e.rival]
  if(e.progress>=def.goal)return '결계 해제 · 추가 피해 +45%'
  const goal=e.rival===4?'다음 음　'+['Z','Q','E','R'][e.progress]:def.lesson
  return goal+'　'+e.progress+' / '+def.goal
}
export function trialAction(b,type,code){
  const e=b.field?.guardian
  if(e?.rival===undefined)return
  const i=e.rival,def=memories[i]
  if(e.progress>=def.goal)return
  const earned=[
    type==='hit'&&e.freeze>0,
    type==='counter',
    type==='hit',
    type==='hit'&&b.hero.fury>0,
    type==='cast'&&code===e.progress,
    type==='device'
  ][i]
  if(!earned)return
  e.progress++
  if(e.progress===def.goal){
    e.stun=2.5
    e.charge=0
    e.spell=null
    b.hero.mp=b.mpMax
    b.hero.energy=100
    b.burst(e,'#fff0a0',254,'level')
    b.notify('hint','결계 해제!　별빛 100%')
    b.notify('tone',7)
  }else b.notify('tone',e.progress%7)
}
export function trialFactor(e){
  return e.rival===undefined?1:e.progress<memories[e.rival].goal?.42:1.45
}
export function winMemory(f,e){
  const i=e.rival,t=f.t
  t.followMemory=false
  if(t.memories[i]<3){
    t.memories[i]=3
    f.b.reward(500,6,240)
    f.say(memories[i].prize+' 획득')
    f.pendingPanel='heirloom'
  }else f.hint('기억의 시련을 다시 통과했어요!')
}
