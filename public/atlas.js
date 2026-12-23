// World distances use the same coordinates as combat. Roads, markers and the map share this data.
import {memories} from './heirlooms.js'
import {seeded,pick} from './events.js'
export const W=14400,H=10800
export const regions=[
  {name:'아스텔 학원',x:7200,y:5400,tree:0,ground:'#9aca50',rank:1,beasts:[0,1,4],title:'소리가 사라진 아침'},
  {name:'바람꽃 초원',x:2400,y:5400,tree:0,ground:'#a3cf45',rank:1,beasts:[0,1,2],boss:3,title:'막내의 첫 비행',task:'escort',goal:1,
    clue:'달걀콩을 데리고 풍차로',story:'꽃날개 용이 풍차를 빙빙 돌고 있어. 길 잃은 달걀콩을 엄마한테 돌려보내면 잠시 내려올 거야. 꼬마가 따라올 수 있게 길을 안내해 줘.',line:'작은 날개도 바람을 만나면 하늘에 닿는단다.'},
  {name:'복사꽃 계곡',x:2400,y:9000,tree:1,ground:'#e3b8bb',rank:2,beasts:[4,5,6],boss:7,title:'벚꽃차 한 잔',task:'herbs',goal:3,
    clue:'계곡의 별꽃 채집',story:'흰 사슴이 잠든 뒤로 꽃들이 저물지 않아. 별꽃 세 송이로 향이 짙은 차를 끓이자. 차가 식기 전에 분홍 뿔을 흔들며 깨어날 거야.',line:'꽃은 질 때를 알아야 다음 봄에도 피어난다는 걸.'},
  {name:'유리파도 만',x:7200,y:9000,tree:5,ground:'#f4d58a',rank:3,beasts:[8,9,10],boss:11,title:'바다 밑의 우체통',task:'fish',goal:1,
    clue:'만의 낚시터에서 편지 낚기',story:'섬을 짊어진 거북이가 등껍질에 붙은 편지를 바다에 빠뜨렸대. 부두에서 찌를 던져 봐. 바늘이 초록빛 구간을 지날 때 당겨야 해!',line:'편지엔 달랑 한마디였어. 기다릴게.'},
  {name:'단풍시계 숲',x:12000,y:5400,tree:3,ground:'#d9944d',rank:4,beasts:[2,5,20],boss:21,title:'내일을 훔친 책',task:'chests',goal:2,
    clue:'숲에 숨겨진 상자 열기',story:'시계가 어제와 오늘을 맴돌아. 도망친 책이 내일을 두 장으로 찢어 상자에 숨겼거든. 금빛 자물쇠가 달린 상자를 찾아 줘.',line:'아무것도 쓰이지 않은 두 장의 내일. 우리끼리 채워 보자.'},
  {name:'반딧불 수림',x:2400,y:1800,tree:4,ground:'#53978e',rank:5,beasts:[16,17,18],boss:19,title:'숲이 노래한 순서',task:'bells',goal:3,
    clue:'달 → 별 → 해 순으로 울리기',story:'밤을 지키던 별뿔말이 어둠에 사로잡혔어. 세 종을 달, 별, 해 순으로 울리면 잠들었던 나무들이 길을 비춰 줄 거야.',line:'저 깊은 밤에도 귀를 기울이면 들리는 소리가 있어.'},
  {name:'눈구름 고개',x:7200,y:1800,tree:2,ground:'#c8e3f4',rank:6,beasts:[12,13,14],boss:15,title:'불씨 이어 달리기',task:'race',goal:3,
    clue:'40초 안에 봉화 세 곳 밝히기',story:'등대가 모두 얼어붙어 구름 속에서 길을 잃었어. 첫 불을 켠 순간부터 40초야. 다음 불빛을 향해 달려 줘! 늦어도 다시 시작할 수 있어.',line:'손에서 손으로 옮긴 조그만 불씨가 겨울을 이겼어.'},
  {name:'태엽 사막',x:12000,y:1800,tree:3,ground:'#dabb74',rank:7,beasts:[20,21,22],boss:20,title:'모래 속 태엽',task:'hunt',goal:5,
    clue:'사막 마물로부터 태엽 수집',story:'멈춘 기계 심장을 다시 움직일 태엽이 다섯 개 필요해. 이 근처에서 날뛰는 마물들 몸에 하나씩 감겨 있어. 다치지 않게 잘 풀어 줘!',line:'째깍, 째깍. 멈춰 버린 마음도 다시 뛰기 시작했어.'},
  {name:'잿불 분화구',x:12000,y:9000,tree:3,ground:'#a76459',rank:8,beasts:[16,22,23],boss:23,title:'재 속에 남은 빛',task:'mines',goal:3,
    clue:'화산의 태양석 채광',story:'용암이 넘쳐서 마지막 악보가 녹아 버리겠어! 분화구에서 태양석을 세 개 캐면 불길을 가둘 수 있어. 그다음엔 용을 조심해.',line:'돌 안에서 낮은 노래가 들려. 이제 마지막 마디만 남았구나.'}
]
export const routes=[[0,1],[0,3],[0,4],[0,6],[1,2],[1,5],[2,3],[3,8],[4,8],[4,7],[5,6],[6,7]]
export const zoneOrder=[5,6,7,1,0,4,2,3,8]
export const regionAt=({x,y})=>zoneOrder[Math.max(0,Math.min(2,Math.floor(y/3600)))*3+Math.max(0,Math.min(2,Math.floor(x/4800)))]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const wildlife=[
  ['달걀콩','charge',82,'엄마를 찾으러 껍질째 여행하는 병아리.'],
  ['클로버솜','quake',90,'행운을 담은 털을 깎을 때마다 쑥스러워한다.'],
  ['도토리 창병','charge',96,'사실 창보다 무서운 건 단단한 모자다.'],
  ['꽃날개 미르','nova',118,'햇살을 먹고 바람을 만드는 초원의 용.'],
  ['복숭토끼','charge',94,'귀를 털면 계곡에 꽃비가 내린다.'],
  ['찻잔냥','volley',86,'따뜻한 밀크티 한 모금에만 눈을 뜬다.'],
  ['딸기윙','nova',72,'딸기 모자에 담은 꿀은 누구와도 나누지 않는다.'],
  ['새봄사슴','quake',130,'겨울이 오면 뿔에 봄을 숨긴다.'],
  ['방울고래','volley',78,'콧김으로 작은 무지개를 그린다.'],
  ['보물집게','quake',91,'길을 잃은 해적의 보물을 등에 지고 다닌다.'],
  ['먹물 선장','nova',103,'여덟 손으로도 보물지도를 제대로 못 편다.'],
  ['작은섬 거북','quake',128,'세상의 모든 편지를 배달하는 움직이는 섬.'],
  ['모자펭','charge',88,'바람에 날아온 뜨개 모자를 보물로 여긴다.'],
  ['목도리 눈송','volley',84,'눈싸움을 시작하면 친구처럼 친근하게 웃는다.'],
  ['얼음송곳니','charge',96,'차가운 발자국에 눈꽃이 맺힌다.'],
  ['설봉 털보','quake',135,'눈사태를 막기 위해 겨울 내내 산을 지킨다.'],
  ['초롱도깨비','nova',85,'무서운 이야기를 들으면 등불이 깜박인다.'],
  ['졸음박사','volley',93,'잠결에 외운 주문만큼은 누구보다 정확하다.'],
  ['비늘나비','nova',88,'날개에 반딧불의 꿈이 그려져 있다.'],
  ['밤하늘 별뿔말','charge',130,'뿔로 어둠에 작은 구멍을 뚫어 별을 만든다.'],
  ['째깍이','charge',98,'매일 한 번 태엽을 감아 주면 오래된 노래를 튼다.'],
  ['날개 마도서','volley',89,'책장을 넘기면 아직 오지 않은 계절이 보인다.'],
  ['선인볼','nova',90,'따가운 가시 사이로 한 송이 꽃을 피웠다.'],
  ['용암 도롱뇽','volley',110,'콧노래를 부르다 재채기하면 화산이 폭발한다.'],
]
export const folkNames=['','우편새 삐오','찻집 주인 라라','선원 마루','시계지기 호두','달나방 네비','산장지기 코비','발명가 파샤','대장장이 잿비']
export const materials=['flowers','mushrooms','amber']
export const materialNames=['별꽃','복숭아버섯','태양석']
export const notes=['도','레','미','파','솔','라','시','높은 도']
export const gates=[1,4,6]
export const bellNames=['달','별','해']
export const COLORS=['#ffdf76','#aff454','#ff99c5','#6ffaff','#ffb447','#df9fff','#b6eafa','#ffe395','#ff7552']
export const home={x:7200,y:5496}
export const bossNames=['','꽃바람 미르','봄의 새벽 루아','섬지기 토토','금서의 사서','초승달의 유니','설산왕 모르','황동거인 틱톡','잿불룡 이그니']
export const clockText=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
export function buildWorld(){
  const rnd=seeded(104936),choose=a=>pick(a,rnd)
  const decor=[],objects=[],dens=[],ponds=[],roads=[],walls=[]
  const scatter=(x,y,art,index,size,rx=0,ry=0,flip=false)=>{
    const prop={x,y,art,index,size,flip}
    decor.push(prop)
    if(rx)walls.push({x,y:y-ry*.65,rx,ry})
    return prop
  }
  const add=(id,kind,x,y,name,size=95,extra={})=>{
    const o={id,kind,x,y,name,size,region:regionAt({x,y}),...extra}
    objects.push(o);return o
  }
  const road=(a,b,bend,width)=>{
    const points=[]
    for(let i=0;i<=36;i++){
      const t=i/36,offset=Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI)*bend
      points.push({x:a.x+(b.x-a.x)*t+(a.x===b.x?offset:0),y:a.y+(b.y-a.y)*t+(a.y===b.y?offset:0)})
    }
    roads.push({points,width})
  }
  for(const [a,b] of routes)road(regions[a],regions[b],(a%2?-1:1)*340,172)
  // Academy square: clustered shops, a fountain garden, and four roads out of town.
  const city=(x,y,...args)=>scatter(home.x+x,5400+y,...args)
  const town=(id,kind,x,y,...args)=>add(id,kind,home.x+x,5400+y,...args)
  city(0,-152,'places',0,750,315,132)
  city(-616,-70,'places',1,342,127,63)
  city(616,-70,'places',2,342,127,63)
  for(const s of [-1,1]){
    city(s*404,-170,'trees',1,368,27,16)
    city(s*760,280,'trees',0,360,32,18)
    city(s*589,361,'trees',1,291,25,16)
    city(s*920,-166,'trees',0,410,36,20)
    city(s*450,-42,'props',4,168)
    city(s*425,258,'props',4,174)
    city(s*194,-120,'props',4,140)
    for(let j=0;j<8;j++){
      city(s*(260+j*27),-123+rnd()*34,'props',choose([0,1,2,8]),53+rnd()*39)
      city(s*(310+j*64),270+Math.sin(j*.72)*51,'props',choose([0,1,2,8]),72+rnd()*44)
    }
    for(let j=0;j<4;j++)city(s*(582+j*44),-46+rnd()*28,'props',choose([1,2,8]),50+rnd()*33)
    city(s*1310,-155,'places',5,330,119,64)
    city(s*1160,568,'places',5,289,102,48)
    city(s*765,-705,'places',5,300,95,48)
    city(s*275,720,'trees',0,327,26,18)
    city(s*260,660,'props',4,168)
  }
  city(0,641,'places',3,349,162,71)
  town('prof','prof',-175,-7,'오르 교수',125,{npc:1})
  town('brew','alchemy',-497,59,'연금술사 포포',108,{npc:0})
  town('coach','student',497,60,'교관 단',119,{npc:2})
  town('way0','way',241,-43,'귀환석',138)
  town('school','school',-438,494,'실습의 문',189)
  town('hall','hall',399,520,'기숙사',248)
  town('sign','sign',-313,198,'이정표',90)
  for(const [x,y,type] of [[164,205,0],[-414,125,1],[357,72,4],[-110,285,5],[524,422,6],[-715,22,0]])town('pet'+x,'pet',x,y,wildlife[type][0],70,{type})
  const reserved=[]
  for(let z=0;z<regions.length;z++){
    const reg=regions[z],{x,y,tree}=reg
    const at=(id,kind,dx,dy,...args)=>add(id+z,kind,x+dx,y+dy,...args)
    if(z){
      at('way','way',0,0,reg.name+' 전이석',164)
      at('guard','guard',1060,-777,bossNames[z],180)
      if(gates.includes(z))at('portal','portal',-468,84,'던전 입구',221,{stage:gates.indexOf(z)})
      at('post','sign',-241,167,reg.name,110)
      if(z===1){
        at('chick','chick',-932,706,'길 잃은 달걀콩',88,{type:0})
        at('mill','mill',748,410,'바람 풍차',402)
      }
      if(z===5||z===6){
        for(const [i,[dx,dy]] of [[-740,-570],[625,740],[656,-405]].entries())
          at('tower'+i+'-','tower',dx,dy,z===5?bellNames[i]+'의 종':(i+1)+'번 봉화',132,{order:i})
      }
      if(z===8)at('rift','rift',-1282,-657,'월식의 틈',287)
      scatter(x+495,y-101,'landmarks',z-1,z===3||z===4?421:373,136,56)
      at('resident','resident',391,76,folkNames[z],117)
      if(z===6){
        for(const [i,[dx,dy]] of [[-1450,620],[1254,892],[1483,-698]].entries())
          at('cub'+i+'-','cub',dx,dy,'길 잃은 꼬마 곰',89,{order:i})
      }
      for(let i=0;i<5;i++)scatter(x+327+i*73,y-75+Math.sin(i)*27,'biome',z-1,72+i%2*26)
      scatter(x-730,y+315,'biome',z-1,189,48,20)
      for(let j=0;j<6;j++)scatter(x-10+Math.cos(j*1.047)*198,y+Math.sin(j*1.047)*111,'props',z===6?9:2,32+rnd()*19)
    }
    const pond={x:x-1300,y:y+(z===0?859:z===8?1030:-878),rx:z===3?650:449,ry:z===3?438:281}
    ponds.push(pond)
    add('fish'+z,'fish',pond.x+pond.rx+25,pond.y+53,'낚시터',98)
    const free=(p,gap)=>!ponds.some(o=>inside(p,o,gap))&&!walls.some(o=>inside(p,o,gap))&&
      !objects.some(o=>dist(p,o)<gap+o.size*.52)&&!reserved.some(o=>dist(p,o)<gap+80)
    const point=(gap,lo=446)=>{
      for(let i=0;i<400;i++){
        const p={x:x+(rnd()-.5)*4220,y:y+(rnd()-.5)*3110}
        if(dist(p,reg)>lo&&free(p,gap)&&!(z===0&&Math.abs(p.x-x)<880&&Math.abs(p.y-y)<450))return p
      }
      throw new Error('No placement for '+reg.name)
    }
    for(let j=0;j<4;j++){
      const p=point(110,748)
      add('box'+z+'-'+j,'box',p.x,p.y,'별무리 상자',77)
    }
    for(let j=0;j<19;j++){
      const p=point(72,310)
      add('node'+z+'-'+j,'node',p.x,p.y,materialNames[j%3],68,{material:materials[j%3],npc:j%3+3})
    }
    for(let j=0;j<(z?13:6);j++){
      const p=point(200,z?572:1300)
      reserved.push(p)
      const type=reg.beasts[j%reg.beasts.length]
      for(let k=0;k<(z?3:2);k++){
        const a=k*Math.PI*2/3,offset=k?116:0
        dens.push({x:p.x+Math.cos(a)*offset,y:p.y+Math.sin(a)*offset,type:k===2?choose(reg.beasts):type,region:z})
      }
    }
    const roadPoints=roads.flatMap(o=>o.points).filter(p=>Math.abs(p.x-x)<2500&&Math.abs(p.y-y)<1900)
    for(let j=0;j<520;j++){
      const p={x:x+(rnd()-.5)*4800,y:y+(rnd()-.5)*3600}
      if(z===0&&Math.abs(p.x-x)<945&&p.y>y-452&&p.y<y+455)continue
      const large=j<95
      if(dist(p,reg)<(large?388:223)||roadPoints.some(o=>dist(o,p)<(large?173:94))||
        ponds.some(o=>inside(p,o,large?12:-32))||objects.some(o=>dist(o,p)<(large?169:60))||
        walls.some(o=>inside(p,o,large?90:8)))continue
      if(large) {
        const rock=(z>=7?rnd()<.68:rnd()<.2)
        const size=rock?72+rnd()*113:193+rnd()*173
        const index=rock?choose([3,9]):tree
        const special=z===7||z===8||z>0&&rock&&j%2===0
        scatter(p.x,p.y,special?'biome':rock?'props':'trees',special?(z===8&&!rock?8:z-1):index,size,rock?size*.31:24,rock?size*.165:15,rnd()<.5)
      }else {
        const index=choose([[0,1,2,8],[1,2,2,8],[0,0,1,8],[2,3,8],[0,2,3,8],[1,1,8,9],[3,9,9],[3,3,8],[3,9,3]][z])
        const native=z&&j%5< (z>=6?3:1)
        scatter(p.x,p.y,native?'biome':'props',native?z-1:index,20+rnd()*65,0,0,rnd()<.5)
      }
    }
  }
  // Pick sites after scattering the field so older exploration saves keep their landmarks.
  for(const [student,quest] of memories.entries()){
    const {x,y}=regions[quest.region]
    let best=null,clearance=-1
    for(let i=0;i<380;i++){
      const p={x:x+(rnd()-.5)*3690,y:y+(rnd()-.5)*2470}
      if(dist(p,{x,y})<860||ponds.some(o=>inside(p,o,300)))continue
      const gap=Math.min(...objects.map(o=>dist(p,o)-o.size*.4),...walls.map(o=>dist(p,o)-o.rx),...reserved.map(o=>dist(p,o)-60))
      if(gap>clearance){best=p;clearance=gap}
    }
    add('memory'+student,'memory',best.x,best.y,quest.site,133,{student})
  }
  return {decor,objects,dens,ponds,roads,walls,byId:Object.fromEntries(objects.map(o=>[o.id,o]))}
}
export function inside(p,o,margin=0){
 return ((p.x-o.x)/(o.rx+margin))**2+((p.y-o.y)/(o.ry+margin))**2<1
}
