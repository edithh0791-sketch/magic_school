import {regions,dist,inside} from './atlas.js'
import {seeded,pick} from './events.js'

// The kingdom and the academy use the same unit of distance, but have different terrain,
// roads, encounters, and collectibles. Only the station at the capital connects them.
export const districts=[
  ['누벨 왕립학당','#76e3d8','방학 첫날','리엔과 만나기','누벨 왕립학당',0],
  ['산호 궁정','#ffa084','파도 위의 등불','등대를 깨워 뱃길 밝히기','등대지기 루벨',3],
  ['수련 온실','#60ba89','백 년에 한 번 피는 꽃','구근 주위의 마물 몰아내기','원예사 나리',3],
  ['침묵 서가','#7d9ecd','물이 쓴 책','글자 조각을 모아 동화 복원하기','장서관 해묵',4],
  ['진주 극장','#e1a6ed','잃어버린 첫 소절','공연을 열어 잠든 관객 깨우기','테너 벨칸토',1],
  ['고래 묘역','#5076b4','긴 여행을 마친 뼈','고래의 영혼을 별무덤으로 보내기','외뿔등 아몽',4],
  ['거꾸로 폭포','#90e9fc','비가 하늘로 갈 때','거슬러 오르는 거품 갈아타기','물사자 레오',4],
  ['해저 철도','#c69362','종점이 없는 기차','기관차를 호위해 종착역에 닿기','철갑 차장 부르',3],
  ['흑야 왕성','#8161ae','자정의 관문','왕실 거울 회랑에서 빛 연결하기','시각의 파수꾼 울',1],
].map(([name,ground,title,clue,keeper,goal],i)=>({
  name,ground,title,clue,keeper,goal,x:regions[i].x,y:regions[i].y,rank:i?14+Math.ceil(i*1.35):14,boss:i*3-1
}))
export const oceanCreatures=[
  ['꼬마 흰동가리','charge','방패만 내놓고 물러서는 게 필살기다.'],
  ['민트 소라게','quake','찻잔을 얻고 나서 이사 걱정이 없어졌다.'],
  ['홍옥뿔 사슴','volley','나이테 대신 뿔에 쌓인 산호로 나이를 센다.'],
  ['연잎 마법사','volley','개구리 비를 내린 뒤로 날씨 주문은 금지됐다.'],
  ['연꽃 해마','charge','꼬리를 풀면 비밀 약도가 나온다.'],
  ['꽃그늘 우파','nova','꽃을 간지럽혀 계절을 돌보는 도롱뇽.'],
  ['책벌레 수달','quake','책 모서리로 조개를 깐 일이 단 한 번 있다.'],
  ['종이 천사어','volley','접힌 날개에 한 바다의 지도가 그려져 있다.'],
  ['책탑 바다거북','nova','등을 뒤적이면 미래의 자서전도 빌려 준다.'],
  ['발레 불가사리','charge','다섯 발 중 넷은 늘 박자를 놓친다.'],
  ['나팔 복어','volley','음이탈을 감추려고 볼을 더 부풀린다.'],
  ['진주 범고래','nova','깊은 바다의 공기를 한 소절에 들이마신다.'],
  ['파란 망토상어','charge','겁이 나면 망토째 투명해지고 싶어 한다.'],
  ['유령 초롱아귀','volley','불빛을 따라오면 잠든 고래의 꿈에 닿는다.'],
  ['은하 일각고래','quake','잊힌 항로를 뿔끝에 아로새긴 길잡이.'],
  ['유리 잠수물범','quake','수영을 배우려 매일 잠수복부터 입는다.'],
  ['뭉게 가오리','nova','구름을 접어 물살에 날리는 게 취미다.'],
  ['폭포 갈기왕','charge','으르렁거릴 때마다 물줄기가 하늘로 솟는다.'],
  ['깡통 기계게','charge','고장 난 철로의 볼트를 모아 갑옷을 만들었다.'],
  ['검표펭','volley','승차권에 부리 모양 구멍을 내면 흐뭇해한다.'],
  ['기차 바닷가재','quake','정시 출발을 위해 겨울잠도 포기한 차장.'],
  ['먹물 남작','volley','여덟 손목에 찬 시계가 전부 다른 시간을 가리킨다.'],
  ['일식 가오리','charge','달빛을 먹고 작고 어두운 그림자를 낳는다.'],
  ['한밤 부엉이','nova','양 눈의 시곗바늘이 만나는 순간에만 졸 수 있다.']
]
export const timetable=['첫 배','개화','독서','공연','추모','소나기','귀갓길','자정']
export const taskNames=[
  [],['안개 등대','빛의 등대','귀항 등대'],['어린 수련','맺힌 봉오리','깨어난 수련'],
  ['젖은 책장','흩어진 삽화','잃어버린 표지','제본대'],['진주 오르간'],
  ['아기 고래의 꿈','푸른 등불','길잡이 등불','별무덤'],['첫 물거품','하늘 샘','구름 여울','역류의 눈'],
  ['소라역','남풍역','느린별 종점'],['왕립 거울 회랑']
]
const positions=[
  [],[[-948,526],[-420,-765],[879,555]],[[818,615],[818,615],[818,615]],
  [[-682,784],[371,-672],[-1172,-832],[-330,-240]],[[765,507]],
  [[-1239,-614],[-570,128],[183,700],[1164,674]],[[-1080,809],[-491,27],[209,-604],[936,-1012]],
  [[-1360,567],[-213,534],[1162,567]],[[757,430]]
]
export function oceanData(raw={},graduated=false){
  const n=raw||{}
  const list=(length,fn)=>Array.from({length},(_,i)=>fn(i))
  const int=(d,max=999999)=>Number.isInteger(d)&&d>=0&&d<=max?d:0
  const stamps=list(9,i=>!!i&&n.stamps?.[i]===true)
  const visited=list(9,i=>i===0||stamps[i]||n.visited?.[i]===true)
  const steps=list(9,i=>{
    const max=districts[i].goal,steps=int(n.steps?.[i],max)
    if(stamps[i])return max
    if([5,6].includes(i)&&steps<max)return 0
    return steps
  })
  return {
    active:graduated&&n.active===true,joined:n.joined===true,visited,stamps,steps,
    boxes:list(27,i=>n.boxes?.[i]===true),book:list(24,i=>int(n.book?.[i])),
    tracking:int(n.tracking,8)||1,pearls:int(n.pearls),victories:int(n.victories),
    choices:list(3,i=>int(n.choices?.[i],2)),fin:int(n.fin,2),arrival:int(n.arrival,3)
  }
}

export function buildNouvel(){
  const rand=seeded(327001),choose=a=>pick(a,rand)
  const walls=[],decor=[],ponds=[],objects=[],roads=[],dens=[]
  function prop(x,y,art,index,size,rx=0,ry=0,flip=false){
    decor.push({x,y,art,index,size,flip})
    if(rx)walls.push({x,y:y-ry*.65,rx,ry})
  }
  function connect(a,b,bend,width,rail=false){
    const points=[]
    for(let i=0;i<=40;i++){
      const t=i/40,d=Math.sin(t*Math.PI)*bend
      points.push({x:a.x*(1-t)+b.x*t+(a.x===b.x?d:0),y:a.y*(1-t)+b.y*t+(a.y===b.y?d:0)})
    }
    roads.push({points,width,rail})
  }
  for(const [a,b] of [[0,1],[0,3],[0,4],[0,6],[1,2],[1,5],[2,3],[3,8],[4,8],[4,7],[5,6],[6,7],[0,5],[0,7],[0,2],[0,8]]){
    connect(districts[a],districts[b],(a%2?-1:1)*(a?290:125),a?126:165)
  }
  for(const [i,d] of districts.entries()){
    const {x,y}=d
    const add=(id,kind,dx,dy,name,size=119,other={})=>objects.push({id,kind,x:x+dx,y:y+dy,name,size,region:i,...other})
    const scenery=(dx,dy,a,index,size,...options)=>prop(x+dx,y+dy,a,index,size,...options)
    const garden=(dx,dy,index,size,...options)=>scenery(dx,dy,'tide-garden',index,size,...options)
    const city=(dx,dy,index,size,...options)=>scenery(dx,dy,'tide-city',index,size,...options)
    if(!i){
      city(0,-125,8,706,315,127)
      city(-635,-57,0,398,144,76)
      city(643,-60,7,384,135,59)
      for(const side of [-1,1]){
        garden(413*side,-140,8,335,44,21)
        garden(761*side,244,0,362,55,21)
        garden(567*side,321,3,199)
        for(let v=0;v<13;v++){
          const off=185+v*28
          garden(off*side,-112+Math.sin(v)*21,v%3?1:3,63+rand()*50)
          garden((off+180)*side,285+Math.sin(v*.5)*34,v%4?8:3,64+rand()*50)
        }
        for(let k=-1;k<=2;k++)city(side*(1330+rand()*162),k*562-271,choose([2,3,6,0,8]),310+rand()*145,104,43)
      }
      add('lien','lien',-160,0,'리엔',131)
      add('port','port',-482,132,'아스텔행 잠수정',181)
      add('captain','captain',408,63,'선장 통통',124)
      add('way0','way',213,-66,'누벨 역',139)
      add('chronometer','chronometer',0,557,'여덟 시각의 문',274)
      add('orb','orb',469,507,'진주 공방',178)
    }else{
      add('way'+i,'way',0,0,d.name+' 역',155)
      add('ward'+i,'ward',1322,-505,d.keeper,189,{creature:d.boss})
      city(471,-116,i-1,396,131,55)
      garden(-295,-98,i-1,206,28,13)
      for(let v=0;v<8;v++)garden(288+v*62,-73+Math.sin(v*.8)*47,i-1,70+rand()*51)
      for(const [k,[dx,dy]] of positions[i].entries()){
        add('task'+i+'-'+k,'task',dx,dy,taskNames[i][k],[0,149,123,94,166,121,110,151,184][i],{order:k})
      }
      if(i===7){
        const [a,b,c]=positions[i].map(([dx,dy])=>({x:x+dx,y:y+dy}))
        connect(a,b,0,106,true);connect(b,c,0,106,true)
      }
    }
    // Deep pools double as visible breaks in the kelp forest.
    const pool={x:x+(i%3?1180:-1290),y:y+(i%3?1122:802),rx:323+rand()*202,ry:205+rand()*134}
    if(!objects.some(o=>inside(o,pool,223))&&!walls.some(o=>inside(o,pool,150)))ponds.push(pool)
    const free=(p,m)=>!walls.some(o=>inside(p,o,m))&&!ponds.some(o=>inside(p,o,m))&&
      !objects.some(o=>dist(p,o)<m+o.size*.67)
    const place=gap=>{
      for(let k=0;k<350;k++){
        const p={x:x+(rand()-.5)*4100,y:y+(rand()-.5)*3010}
        if(dist(p,d)>736&&free(p,gap)&&(!i||i!==7||Math.abs(p.y-y-560)>265))return p
      }
      throw new Error('No free site at '+d.name)
    }
    for(let k=0;k<3;k++){
      const p=place(135),index=i*3+k
      add('shell'+index,'shell',p.x-x,p.y-y,'해류의 보석함',104,{index})
    }
    if(i)for(let j=0;j<12;j++){
      const p=place(233)
      for(let k=0;k<3;k++){
        const gear=rand()<.18
        const type=(i-1)*3+(gear?2:(j+k)%2)
        dens.push({x:p.x+Math.cos(2.1*k)*91,y:p.y+Math.sin(2.1*k)*74,type,region:i})
      }
    }
    const lines=roads.flatMap(path=>path.points).filter(o=>Math.abs(o.x-x)<2530&&Math.abs(o.y-y)<2020)
    for(let j=0;j<526;j++){
      const p={x:x+(rand()-.5)*4650,y:y+(rand()-.5)*3460}
      const tall=j<102
      if(dist(p,d)<(i?462:890)||!free(p,tall?142:44)||
          lines.some(o=>dist(p,o)<(tall?195:96))||i===7&&Math.abs(p.y-y-560)<171)continue
      const index=rand()<.76?(i?i-1:8):choose([0,1,3,5,8])
      const height=tall?129+rand()*197:19+rand()*56
      prop(p.x,p.y,'tide-garden',index,height,tall?height*.204:0,tall?height*.11:0,rand()<.5)
    }
  }
  return {ocean:true,decor,objects,roads,ponds,dens,walls,byId:Object.fromEntries(objects.map(o=>[o.id,o]))}
}
