import {dist,wildlife} from './atlas.js'
import {gearDrop} from './progress.js'
import {pick} from './events.js'

export const villagers=[null,
  {name:'우편새 삐오',title:'바람 타고 온 초대장',buddy:0,element:'bloom',house:'바람 우체국',
    story:'처음으로 학교 축제에 초대받았어! 답장을 전하러 가려는데 날개가 너무 짧아. 교수님, 포포 선생님, 단 교관님 세 분에게 내 답장을 보내 줄래?',hint:'학교의 세 선생님에게 편지 전하기'},
  {name:'찻집 주인 라라',title:'벚꽃차 시음회',buddy:5,element:'bloom',house:'복사꽃 다원',
    story:'특별한 차를 만들려면 향을 더하는 순서가 중요해. 내가 먼저 만들어 볼 테니, 순서를 기억했다가 똑같이 차를 우려 줘.',hint:'세 번의 주문 기억하기'},
  {name:'선원 마루',title:'바다의 세 친구',buddy:8,element:'frost',house:'마루의 등대',
    story:'밤마다 등불을 보러 찾아오던 세 마리 유리 해마가 바닷물이 빠지면서 웅덩이에 갇혔어. 만의 낚시터에서 세 친구를 차례로 건져 줘.',hint:'유리파도 만에서 세 번 낚시 성공하기'},
  {name:'시계지기 호두',title:'열두 시의 약속',buddy:2,element:'ember',house:'호두의 시계 공방',
    story:'종탑의 세 시계가 엇박을 내는 바람에 단풍잎이 떨어지다 말았어. 태엽을 돌려 세 시계가 나란히 열두 시를 가리키게 해 줘.',hint:'세 시계를 모두 12시로 맞추기'},
  {name:'달나방 네비',title:'잠들지 않는 반딧불',buddy:18,element:'lunar',house:'반딧불 연구소',
    story:'별자리 등불이 뒤엉켜서 길 잃은 나방들이 집을 못 찾고 있어. 등불을 누르면 상하좌우도 함께 바뀌어. 아홉 개를 모두 켜 보자.',hint:'아홉 개의 등불 모두 켜기'},
  {name:'산장지기 코비',title:'눈 속의 발자국',buddy:12,element:'frost',house:'흰구름 산장',
    story:'눈탑을 쌓던 꼬마들이 안개 속에서 길을 잃었어. 세 아이에게 산장으로 돌아오는 길을 알려 줘. 내가 여기서 따뜻한 코코아를 준비할게.',hint:'눈구름 고개의 꼬마 곰 세 마리 찾기'},
  {name:'발명가 파샤',title:'작은 태양을 맞춰라',buddy:20,element:'lunar',house:'태엽 천문대',
    story:'천문대 바닥의 별자리 조각을 빼다 순서를 잊었지 뭐야. 빈칸 옆의 판을 밀어 별을 첫째부터 여덟째까지 순서대로 늘어놓아 줘.',hint:'왼쪽 위부터 1~8 순서로 판 옮기기'},
  {name:'대장장이 잿비',title:'별을 벼리는 날',buddy:23,element:'ember',house:'홍옥 대장간',
    story:'내 망치로 식어 가는 별 하나를 두드려 볼래? 금빛 온도에 딱 맞춰 세 번 치면 태양의 불씨가 들어올 거야. 빗나가도 다시 달구면 돼.',hint:'금빛 구간에서 망치질 세 번 성공하기'}
]
export const post=['prof','brew','coach']
export const solveAsWalk=z=>[1,3,6].includes(z)
const bitCount=n=>[1,2,4].filter(x=>n&x).length
export function residentGoal(f,z=f.t.side){
  const person=villagers[z],{t,byId}=f
  if(!person||!solveAsWalk(z)||t.favors[z]!==1)return null
  const n=z===3?t.rescued:bitCount(z===1?t.post:t.cubs)
  if(n===3)return {title:person.title,detail:person.name+'에게 돌아가기',target:byId['resident'+z]}
  const points=z===1?post.filter((_,i)=>!(t.post&1<<i)):z===3?['fish3']:[0,1,2].filter(i=>!(t.cubs&1<<i)).map(i=>'cub'+i+'-6')
  const [target]=points.map(k=>byId[k]).sort((a,b)=>dist(f.b.hero,a)-dist(f.b.hero,b))
  return {title:person.title,detail:person.hint+' '+n+' / 3',target}
}
export function updateResident(f,id){
  const t=f.t
  if(t.favors[1]===1&&post.includes(id)){
    const mask=1<<post.indexOf(id)
    if(t.post&mask)return false
    t.post|=mask
    f.say('삐오의 편지 배달 · '+bitCount(t.post)+' / 3')
    f.hint(f.byId[id].name+'에게 편지를 전했어요')
  }else if(t.favors[6]===1&&id.startsWith('cub')){
    const mask=1<<Number(id[3])
    if(t.cubs&mask)return false
    t.cubs|=mask
    f.say('산장으로 돌아간 꼬마 곰 · '+bitCount(t.cubs)+' / 3')
    f.hint('“코코아 냄새가 나요!”')
  }else if(t.favors[3]===1&&id==='fish3'&&t.rescued<3){
    t.rescued++
    f.say('유리 해마 구출 · '+t.rescued+' / 3')
  }else return false
  f.b.notify('pickup')
  f.save()
  return true
}
export const moves=(i)=>[i-3,i+3,i%3?i-1:-1,i%3===2?-1:i+1].filter(x=>x>=0&&x<9)
const swap=(tiles,a,b)=>{[tiles[a],tiles[b]]=[tiles[b],tiles[a]]}
function lights(board,i){
  for(const v of [i,...moves(i)])board[v]=1-board[v]
}
const brew=(a,rand)=>{a.board=Array.from({length:a.stage+3},()=>pick([0,1,2,3],rand));a.show=true;a.index=0}
export function puzzle(z,rand=Math.random){
  const a={z,stage:0,board:[],feedback:'',index:0,solved:false,phase:0,goal:.65}
  if(z===2)brew(a,rand)
  if(z===4)a.board=[1,2,3]
  if(z===5){
    a.board=Array(9).fill(1)
    for(const k of [0,4,3,8])lights(a.board,k)
  }
  if(z===7){
    a.board=[1,2,3,4,5,6,7,8,0]
    // Scramble with legal moves so every board has a solution.
    for(const i of [7,4,1,0,3,4,5,2,1,4,7,8])swap(a.board,a.board.indexOf(0),i)
  }
  return a
}
export function solve(a,i,rand=Math.random){
  if(!a||a.solved)return false
  const tiles=a.board
  a.feedback=''
  if(a.z===2){
    if(a.show){if(i===9)a.show=false;return false}
    if(tiles[a.index]!==i){
      a.index=0;a.feedback='향이 달라졌어요. 다시 살펴볼까요?';a.show=true
    }else if(++a.index===tiles.length){
      if(++a.stage===3)a.solved=true
      else brew(a,rand)
    }
  }else if(a.z===4&&[0,1,2].includes(i)){
    tiles[i]=(tiles[i]+1)%4
    if(i<2)tiles[i+1]=(tiles[i+1]+1)%4
    a.solved=tiles.every(n=>n===0)
  }else if(a.z===5&&i>=0&&i<=8){
    lights(tiles,i)
    a.solved=tiles.every(Boolean)
  }else if(a.z===7){
    const hole=tiles.indexOf(0)
    if(moves(hole).includes(i))swap(tiles,hole,i)
    a.solved=tiles.every((v,k)=>v===(k+1)%9)
  }else if(a.z===8){
    if(!Number.isFinite(a.value)||Math.abs(a.value-a.goal)>.115)a.feedback='조금 더 달궈 볼까요?'
    else{
      a.feedback='좋은 소리예요!'
      a.goal=.21+rand()*.58
      a.solved=++a.stage===3
    }
  }
  return a.solved
}
export function accept(f,z){
  if(!villagers[z]||f.t.favors[z]===2)return false
  const {t}=f
  t.favors[z]=1
  if(solveAsWalk(z)){
    t.side=z
    f.save()
    return true
  }
  f.activity=puzzle(z,f.b.rand)
  f.save()
  return true
}
export function finish(f,z){
  const {b,t}=f
  if(!villagers[z]||t.favors[z]!==1||f.current!==f.byId['resident'+z])return false
  if(solveAsWalk(z)){
    if(residentGoal(f,z).target!==f.current)return false
  }else if(f.activity?.z!==z||!f.activity.solved)return false
  t.favors[z]=2
  t.book[villagers[z].buddy] ||= 1
  if(t.side===z)t.side=0
  f.gift=gearDrop(b.profile,z,2,b.rand,(z-1)%3)
  b.reward(80+z*20,2,95)
  b.notify('levelUpFriend',wildlife[villagers[z].buddy][0])
  f.save()
  return true
}
