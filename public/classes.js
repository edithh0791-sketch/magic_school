// Class progression is per student. Level and the field inventory belong to the whole party.
const skill=(name,key,cd,mp,desc)=>({name,key,cd,mp,desc})
export const newStudents=[
  {name:'노아',job:'그림자 쌍검사',gear:'밤의 쌍검',art:'noa',skills:[
    skill('그믐 베기','Z',.24,0,'접근해 두 칼로 공격해요. 네 번째 공격은 보름달처럼 크게 베어요.'),
    skill('그림자 밟기','Q',4.3,24,'그림자를 타고 목표의 곁으로 이동해 약점을 찔러요.'),
    skill('칼날비','E',6,28,'일곱 자루의 단검을 날려 주변 마물을 공격해요.'),
    skill('연막','R',11,25,'연막에 숨어 2.5초 동안 피해를 막고 잠시 치명타 확률이 크게 올라요.'),
    skill('흑월의 춤','F',18,0,'별빛 100% 필요. 각성하는 8초간 그믐 베기가 매번 넓게 퍼져요.')
  ]},
  {name:'이솔',job:'물결 악사',gear:'기억의 하프',art:'isol',skills:[
    skill('조약돌 음표','Z',.365,0,'기억의 음표를 쏴요. 가까이 있는 마물에게 한 번 더 튕겨요.'),
    skill('푸른 화음','Q',4,19,'같은 목표에게 다섯 음표를 쏘고 마나를 조금 되돌려 받아요.'),
    skill('파도의 메아리','E',6.8,28,'목표 지점에서 세 번 울리는 음파로 마물 무리를 공격해요.'),
    skill('녹음의 자장가','R',13,32,'즉시 체력 22%를 회복하고 5초 동안 치유의 노래를 불러요.'),
    skill('고대의 사슴','F',18,0,'별빛 100% 필요. 8초 동안 물결에 몸을 맡겨 계속 체력을 회복해요.')
  ]},
  {name:'테오',job:'태엽 포술사',gear:'증기 마력포',art:'theo',skills:[
    skill('황동 탄환','Z',.46,0,'탄환이 터지며 근처 마물에게도 피해를 줘요. 네 번째는 강화탄이에요.'),
    skill('종달새 포탑','Q',9,27,'7초간 적을 자동 추적하는 소형 포탑을 설치해요.'),
    skill('시한 폭탄','E',6.5,27,'마물의 발밑에서 순차적으로 터지는 폭탄 세 개를 던져요.'),
    skill('비상 수리','R',12,25,'보호막으로 2초간 피해를 막고 체력을 27% 회복해요. 포탑의 재사용 시간도 4초 줄여요.'),
    skill('기계 불사조','F',18,0,'별빛 100% 필요. 8초 동안 황동 탄환이 매번 강화탄으로 발사돼요.')
  ]}
]
export const studentBios=[
  '우체국에서 자란 여우. 도착하지 못한 편지에만 맺히는 별빛을 읽어요.',
  '몰락한 왕실 호위대의 막내. 붉은 목도리 안에 왕국의 마지막 깃발을 꿰매 두었어요.',
  '낮에도 별을 보는 토끼. 할머니의 나무 활로 바람에 가느다란 길을 냅니다.',
  '그림자 극단의 쌍검사. 가짜 이름은 열두 개, 돌려받고 싶은 진짜 이름은 하나예요.',
  '한때 하늘고래를 따라 항해하던 사슴 악사. 말보다 먼저 파도 소리를 배웠어요.',
  '모래 도시의 레서판다 발명가. 별이 지는 방향을 바꾸는 기계를 만드는 중이에요.'
]
export const roleHints=[
  '원거리 · 빙결과 넓은 범위 공격','근거리 · 연속 베기와 반격','원거리 · 튕기는 화살과 속박',
  '근거리 · 순간이동과 치명타','원거리 · 연쇄 음파와 지속 회복','원거리 · 자동 포탑과 폭발'
]
const special=(name,key,cd,mp,desc,mode,power,n,r,extra={})=>({...skill(name,key,cd,mp,desc),mode,power,n,r,...extra})
const first=(name,desc,mode,power,n,r,extra)=>special(name,'C',10,27,desc,mode,power,n,r,extra)
const final=(name,desc,mode,power,n,r,extra)=>special(name,'X',23,42,desc,mode,power,n,r,extra)
const path=(name,master,trait,color,passive,c,x)=>({name,master,trait,color,passive,c,x})
export const paths=[
 [
  path('태양술사','여명의 대마도사','공격 배율 +12%','#ff9b36','power',
    first('쌍둥이 태양','목표에 연달아 두 개의 작은 태양을 떨어뜨려요.','area',185,2,184),
    final('해 뜨는 왕좌','한낮의 열기가 목표를 일곱 번 휩쓸어요.','pulse',126,7,292,{follow:true})),
  path('빙하술사','백야의 현자','빙결 지속 시간 증가','#78e2ff','frost',
    first('수정빙벽','얼음 파편 여덟 개가 근처 적들을 얼려요.','shots',38,8,360,{ice:true}),
    final('오로라 성역','6초 동안 주변에 얼음 폭풍을 일으키고 피해를 3초간 막아요.','pulse',94,8,343,{hero:true,ice:true,guard:3}))
 ],
 [
  path('홍련 기사','진홍의 검성','치명타 피해량 +35%','#fa5f5a','crush',
    first('붉은 발자국','회전하며 세 번 베고 첫 타격으로 적을 기절시켜요.','cut',132,3,229,{stun:true}),
    final('천 갈래 검무','주변을 일곱 번 베며 체력 20%를 회복해요.','cut',149,7,305,{heal:.2})),
  path('방패 기사','백은의 성기사','최대 체력 +110','#ffda6d','health',
    first('성채의 맹세','주변에 방패의 파동을 일으키고 3초간 피해를 막아요.','cut',245,1,320,{guard:3}),
    final('왕관의 무게','다섯 번 빛이 내려와 주변을 강타해요. 체력을 절반 회복해요.','pulse',155,5,338,{hero:true,heal:.5}))
 ],
 [
  path('폭풍 사수','천궁의 명사수','기본 공격 속도 증가','#59f6bd','rapid',
    first('소나기 화살','바람을 담은 화살 열 발을 흩뿌려요.','shots',36,10,410),
    final('북극성 저격','한 목표에게 집중한 화살 세 발이 각각 큰 피해를 줘요.','shots',343,3,0)),
  path('화원 지기','만개한 숲의 수호자','치유량 +35%','#ff78c5','heal',
    first('장미 정원','발밑의 가시덤불이 주변을 네 번 공격하고 기절시켜요.','pulse',72,4,264,{hero:true,stun:true}),
    final('꽃들의 귀환','목표에 꽃잎 폭풍을 여섯 번 일으키고 체력을 35% 회복해요.','pulse',141,6,285,{heal:.35,follow:true}))
 ],
 [
  path('밤안개 자객','월식의 칼날','치명타 확률 +12%','#bd8cff','crit',
    first('보랏빛 섬광','은신하며 짧은 간격으로 네 번 주변을 베어요.','cut',100,4,210,{guard:1}),
    final('그림자 장례','하나의 적에게 그림자 단검 열두 개를 집중해요.','shots',87,12,0)),
  path('유령 무희','검은 별의 무희','공격 기술 대기 시간 12% 감소','#869aff','swift',
    first('환영의 짝','자신의 자리에 분신을 남겨 6초간 마력탄을 쏘게 해요.','turret',57,8,540),
    final('거울 너머의 춤','몸을 감싼 그림자들이 다섯 번 춤추며 피해를 3초간 막아요.','cut',164,5,357,{guard:3}))
 ],
 [
  path('성가대원','성천의 지휘자','치유 효과를 쓸 때마다 마나 15 회복','#ffe388','restore',
    first('저녁별 찬가','세 번의 화음이 주위를 울리고 체력 20%를 회복해요.','pulse',105,3,311,{hero:true,heal:.2}),
    final('다시 부른 아침','일곱 파동으로 주위를 정화하고 체력과 마나를 모두 회복해요.','pulse',103,7,390,{hero:true,heal:1,mana:true})),
  path('심해 악사','조수의 예언자','마나 자연 회복량 +60%','#23caf2','mana',
    first('해구의 노래','추적하는 물거품 여섯 개로 여러 적을 얼려요.','shots',57,6,230,{ice:true}),
    final('꽃핀 해일','목표를 따라가는 해일이 여섯 번 적을 휩쓸어요.','pulse',162,6,335,{follow:true,ice:true}))
 ],
 [
  path('포병대장','창공의 함장','치명타 피해량 +35%','#ff9b55','crush',
    first('신호탄','폭발물 세 개가 적 머리 위로 떨어져요.','area',119,3,216),
    final('왕립 함대 포격','흩어진 포탄 아홉 발이 차례로 목표의 주변을 뒤덮어요.','area',130,9,227,{scatter:true})),
  path('인형 기술사','태엽의 창조자','포탑의 공격 속도 +25%','#73f6eb','machine',
    first('파수꾼 2호','두 번째 포탑을 배치해 아홉 번 적을 공격해요.','turret',49,9,561),
    final('요새 조립','세 개의 보조 포탑이 포위 사격하고 피해를 2초간 막아요.','turret',42,10,581,{copies:3,guard:2}))
 ]
]
export const classId=p=>p.travel.paths[p.student]||0
export const discipline=p=>paths[p.student][(classId(p)-1)%2]
export const jobLabel=(p,base)=>discipline(p)?.[classId(p)>2?'master':'name']||base
export const practiceNeeded=3
export function promote(p,next){
  const id=classId(p)
  if(p.level<5||![1,2,3,4].includes(next)||next===id)return false
  if(next>2&&(next!==id+2||p.level<12||p.travel.training[p.student]<practiceNeeded))return false
  if(id&&(id-1)%2!==(next-1)%2)p.travel.training[p.student]=0
  p.travel.paths[p.student]=next
  return true
}
export function skillAt(p,student,i){
  if(i<7)return student.skills[i]
  if(!classId(p)||i>8||i===8&&classId(p)<3)return
  return i===7?discipline(p).c:discipline(p).x
}
