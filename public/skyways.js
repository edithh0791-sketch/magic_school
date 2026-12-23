// The order of the schools is also the stable index into the bestiary and save file.
export const lines = [
 ['해오름','금빛 오븐','각성하면 체력을 24% 회복하고 무적이 1초 길어져요.','회복 36% · 무적 2초 연장','#ffb344'],
 ['잎새','수풀의 예언','각성 시 주변의 적을 2초간 얼리고 마나를 채워요.','빙결 3초 · 마나 충전','#59ed9f'],
 ['물보라','해류의 매듭','각성 시 기본 기술 Q, E와 회복 R의 대기 시간을 초기화해요.','전직 기술 C, X도 초기화','#52cbff'],
 ['잿불','새벽 모루','각성 시 가장 가까운 적에게 추가 피해를 6회 줘요.','추가 타격 10회','#ff795f'],
 ['비단','경계의 춤','각성 시 6초 동안 이동 속도 45%, 치명타 확률 45%가 올라요.','지속 시간 10초','#fc89e4'],
 ['은한','다음 계절','각성이 2초 더 길어지고, 발동한 뒤 별빛 20을 되돌려 받아요.','각성 3초 연장 · 별빛 32','#bda0ff']
].map(([name,skill,description,master,color])=>({name,skill,description,master,color}))

export const schools=[
 ['모닝벨 제과학당','비비','버터 갈기 봉봉','아침 반죽','효모','부푼 빵','연달아 부푸는 원들을 벗어나세요.',1,'quake',0],
 ['바람개비 비행원','로빈','선두 날개 폴로','연의 꼬리','풍향계','맞바람','양쪽 바람 사이로 통과한 뒤 위아래로 피하세요.',0,'charge',6],
 ['선인장 기상학교','아슈라','빗방울을 부르는 몬순','사막의 빗물','우물','오후 소나기','빗줄기 사이에 생긴 빈 곳을 찾으세요.',3,'nova',9],
 ['자작나무 재판원','율','숲의 저울 에델','무게가 다른 말','증언','반쪽 판결','양쪽 중 먼저 닫힌 쪽으로 건너가세요.',2,'volley',4],
 ['이끼 약학당','리리','약초 상인 달봉','느리게 가는 약','약초꾼','꽃샘','꽃잎이 오그라들기 전에 초록 십자가로 이동하세요.',4,'quake',2],
 ['종이등 야학','단우','백 년의 등 홍실','그림자가 긴 밤','등불','쥐불놀이','순서대로 번지는 불꽃을 따라가세요.',5,'nova',15],
 ['돛바늘 해양학교','마레','일등 항해사 집게별','육지의 매듭','돛','범선 세 척','가운데 배가 지나가면 그 자리를 밟으세요.',0,'charge',7],
 ['꽃소금 조각원','로제','분홍 호수의 플로라','수평선 깎기','끌','결정의 춤','조각상의 발치에 숨었다가 멀어지세요.',1,'volley',16],
 ['빙하 학원','누크','북풍의 보루 오룬','흰 숨의 길이','모닥불','극야의 집','눈보라가 오기 전 금빛 별 안으로 모이세요.',3,'charge',10],
 ['등잔 대장학교','솔','심장 화로 아칸','불을 나르는 손','쇳물','단조 열두 번','발밑과 양옆을 잇달아 찍는 망치를 피하세요.',2,'quake',21],
 ['브라스 음악원','오델','왕실 파이프 피코','빈 박자','건반','나선 악구','회전하는 음표를 따라 한 방향으로 걸으세요.',5,'nova',13],
 ['구리우산 철도학교','토피','우천 특급 쿵치','젖은 승차권','정비사','고가선','비스듬한 철로를 건넌 뒤 중앙선을 경계하세요.',4,'charge',19],
 ['달토끼 봉제원','시모','은바늘 토토','밤하늘의 단추','실타래','시침질','바늘땀이 모이기 전 열린 쪽으로 빠져나오세요.',1,'volley',14],
 ['거울호수 무도학원','유안','은빛 독무 실피드','발 없는 왈츠','발자국','맞거울','거울 한 쌍을 피한 뒤 첫 발자국으로 돌아가세요.',5,'nova',8],
 ['천면 가면극장','라쿠','대역 배우 탄탄','주연을 찾아서','엑스트라','무대 전환','한 줄의 조명이 지나간 자리를 따라가세요.',4,'charge',12],
 ['먹구름 수도원','연화','검은 벼락 묵룡','붓 한 자루','벼루','삼획','마지막 먹방울이 터지기 전에 세 획을 벗어나세요.',0,'volley',23],
 ['별사탕 관측소','우니','행성을 실은 피넬','궤도의 안과 밖','별빛','동행성','두 궤도 사이에 생긴 틈을 찾아 이동하세요.',2,'nova',17],
 ['모래시계 학교','엘라','영원의 문지기 노을','일 분짜리 정원','시계','모래 폭포','가운데가 좁아지면 금빛 별로 달려가세요.',3,'quake',20],
 ['반송국','이레','거리를 삼킨 흑조','마지막 배달','봉인','우주를 접는 날개','우편 폭풍을 벗어나 금빛 별로 가세요. 후반은 두 세계의 주문이 겹쳐요.',0,'nova',22]
].map(([name,host,boss,task,object,attack,hint,lesson,tactic,wild],id)=>({id,name,host,boss,task,object,attack,hint,lesson,tactic,wild,line:Math.floor(id/3)}))
export const bossSprite=id=>id===18?['railcast',2]:['guardians'+(1+Math.floor(id/9)),id%9]
export const marks=(sky,n)=>sky.stamps.slice(n*3,n*3+3).filter(Boolean).length
export const routeCount=sky=>lines.filter((_,i)=>marks(sky,i)>=2).length
export const canReturn=sky=>routeCount(sky)===6
export const skyComplete=sky=>sky.order.length===18&&!!sky.answer
export const activeLine=t=>t.tide.fin===2&&marks(t.sky,t.sky.line)>=2?lines[t.sky.line]:null
export function skyData(data){
 const v=data??{}
 const read=(n,max=99999,def=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:def
 const records=(fn)=>schools.map((_,i)=>fn(i))
 const stamps=records(i=>read(v.stamps?.[i],2))
 const wins=records(i=>stamps[i]?read(v.wins?.[i])||1:0)
 const order=[]
 const seen=Array.isArray(v.order)?v.order:[]
 for(const i of [...seen,...stamps.keys()]){
   if(Number.isInteger(i)&&i>=0&&i<18&&stamps[i]&&!order.includes(i))order.push(i)
 }
 return {
   stamps,wins,order,
   dest:read(v.dest,18),answer:read(v.answer,2),line:read(v.line,5,-1),
   times:records(i=>wins[i]?read(v.times?.[i],1e8):0)
 }
}
export function recordReply(t,id,strategy,ticks){
 const s=t.sky,first=!s.stamps[id]
 if(first){
   s.stamps[id]=strategy
   if(id<18)s.order.push(id)
   if(s.line<0&&id<18&&marks(s,schools[id].line)>=2)s.line=schools[id].line
 }
 s.wins[id]=Math.min(99999,s.wins[id]+1)
 s.times[id]=s.times[id]?Math.min(ticks,s.times[id]):ticks
 return first
}
export function nextStop(s){
  if(s.stamps[18])return schools.findIndex(sc=>!s.stamps[sc.id])
  if(canReturn(s))return 18
  return schools.findIndex(sc=>!s.stamps[sc.id]&&marks(s,sc.line)<2)
}
export function railChapters(t){
  const s=t.sky,ids=[]
  if(!t.chapters.includes(67))ids.push(67)
  for(const i of s.order)if(!t.chapters.includes(i+86))ids.push(i+86)
  if(s.order.length>=6)ids.push(104)
  if(canReturn(s))ids.push(105)
  if(s.stamps[18])ids.push(107,108)
  if(skyComplete(s)||s.stamps[18]&&s.order.length===18)ids.push(109)
  return ids.filter(id=>!t.chapters.includes(id)||id===107&&!s.answer)
}
export function empower(b){
  const {travel:t}=b.profile,s=t.sky,h=b.hero
  const power=activeLine(t)
  if(!power)return
  const tier=marks(s,s.line)===3
  b.float(h,power.skill,power.color,true)
  b.burst(h,power.color,255,'shock')
  switch(s.line){
    case 0:
      b.heal(tier?.36:.24)
      h.invincible+=tier?2:1
      break
    case 1:
      for(const e of b.enemies){
        if(e.hp>0&&Math.hypot(e.x-h.x,e.y-h.y)<510)e.freeze=Math.max(e.freeze,tier?3:2)
      }
      h.mp=b.mpMax
      break
    case 2:
      for(const i of tier?[1,2,3,7,8]:[1,2,3])h.cd[i]=0
      break
    case 3:{
      const target=b.aim()
      if(target)for(let i=0;i<(tier?10:6);i++){
        const life=.18*(i+1)
        b.zones.push({kind:'skill',x:target.x,y:target.y,r:114,damage:48,color:power.color,life,max:life,wait:0,follow:target})
      }
      break
    }
    case 4:h.fury=h.haste=tier?10:6;break
    case 5:
      h.awake+=tier?3:2
      h.awakeTotal=h.awake
      h.energy=tier?32:20
      if(h.song)h.song=h.awake
      break
  }
}
