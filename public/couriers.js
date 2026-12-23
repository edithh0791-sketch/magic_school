import {seeded} from './events.js'
import {dist} from './atlas.js'
import {gearDrop} from './equipment.js'

export const couriers=[
  ['편지달팽이 초록','bloom','등에 든 건 삼십 년 묵은 청첩장이야. 이제야 비가 그쳤지 뭐야.','청첩장','편지를 받은 노부부가 내일 결혼식을 한 번 더 하기로 했대. 이번엔 내가 꽃을 뿌릴 거야.'],
  ['조종사 뽀각','ember','오늘은 첫 비행이야! 종이 날개를 접는 데만 세 달이 걸렸어.','종이 날개','난 여태 새라면 모두 그냥 나는 줄 알았어. 날갯짓에는 그렇게나 많은 연습이 필요하더라.'],
  ['빵집 토끼 롤리','bloom','첫차 손님을 위한 빵을 구웠어. 버터가 녹기 전에 좀 도와줘.','별사탕 크루아상','가게에 네 자리도 마련해 뒀어. 식은 빵은 잼을 듬뿍 발라 먹으면 돼.'],
  ['겨울잠곰 루크','frost','처음 보는 여름을 위해 얼음을 잔뜩 깎았는데…… 귀가 너무 뜨거워.','눈꽃 빙수','오늘 알았어. 여름은 아이스크림이 가장 많이 열리는 계절이야.'],
  ['초승박쥐 꼬무','lunar','낮에 일하는 건 오늘이 처음이야. 해가 눈앞에 세 개나 떠 있어.','낮잠 쿠폰','오늘 저녁 꿈에 놀러 올래? 네가 찾을 수 있게 창문에 초승달을 걸어 놓을게.'],
  ['번개오소리 제트','ember','우체국에서 제일 빠른 건 나야. 그런데 왜 내 신발 끈은 매번 뒤처질까?','행운의 신발 끈','천천히 걸으니까 멋진 것들이 보이네. 풀잎에 매달린 물방울이 꼭 너를 닮았어.'],
  ['화원 알파카 리라','bloom','등에 자란 꽃이 향기를 잃었어. 밤새 내린 비가 모조리 씻어 간 건가 봐.','라일락 종자','미뤄 둔 봄날이 한꺼번에 왔어. 내 등은 벌써 나비들로 만원이야.'],
  ['수정용 니프','frost','난 누군가 웃으면 날개가 울려. 그래서 장례식 전문 배달부로 발령받았어.','수정 풍경','울음 끝에 나오는 웃음이 가장 예쁜 소리를 낸다는 걸 알게 됐어.'],
  ['점성너구리 루프','lunar','별자리에 따르면 네가 날 도와주러 온대. 아니, 이미 와 있구나!','별자리 지도','내 별자리도 누가 좀 읽어 줬으면 했어. 이렇게 같이 보는 별이 좋을 줄이야.'],
  ['화로도롱뇽 살사','ember','용암 속 우체통에서 건져 온 물건이야. 아직 뜨거우니 조심해.','불에 타지 않는 책','첫머리를 읽어 줄게. 아주 먼 옛날, 용암이 아직 미지근했을 무렵……'],
  ['꿀벌고양이 밀리','lunar','여왕님은 아침마다 꿀을 찾으셔. 난 아침마다 아홉 번째 낮잠을 자야 하고.','달빛 꿀단지','여왕님도 가끔 낮잠을 자고 싶었대. 내일부터 우체국에 낮잠 시간이 생겨.'],
  ['종이백조 폴드','frost','고향 생각을 하면 종이가 젖어 버려. 오늘만 날개를 잠시 빌려줄래?','접지 않은 고향 편지','편지를 끝까지 펼쳤더니 내 고향이 나타났어. 내 손으로 접은 첫 번째 마을이야.']
].map(([name,element,opening,parcel,closing])=>({name,element,opening,parcel,closing}))
export const errands=[
  ['익일 특급','배달부에게서 짐을 받아 같은 지역의 수취인에게 전하세요. 순간 이동하면 다시 받아야 해요.'],
  ['떨어지는 별','흩어진 별가루 네 조각을 순서대로 찾아 주세요. 시간이 지나면 첫 조각부터 다시 도전할 수 있어요.'],
  ['배달부의 결투','우편단 입단 시험을 앞둔 마물과 대련하세요. 마물의 공격은 지역에 따라 달라요.'],
  ['마지막 도장','마지막 우표에 도장을 찍는 사람이 이기는 숫자 놀이예요.']
]
export const interval=135
const isId=i=>Number.isInteger(i)&&i>=0&&i<1e9
export function postalData(d){
  const jobs=Array.isArray(d?.paid)?[...new Set(d.paid.filter(isId))].slice(-12):[]
  const accepted=isId(d?.accepted)&&!jobs.includes(d.accepted)?d.accepted:null
  const bonds=couriers.map((_,i)=>isId(d?.bonds?.[i])?d.bonds[i]:0)
  return {
    seed:isId(d?.seed)?d.seed:0,accepted,paid:jobs,track:accepted!==null&&d?.track!==false,
    bonds,partner:isId(d?.partner)&&bonds[d.partner]?d.partner:-1
  }
}
export const bondLevel=n=>n>=6?3:n>=3?2:n>0?1:0
export const underwater=id=>Math.floor(id%6/3)===1
export function dispatch(seed,id){
  const slot=id%3,round=Math.floor(id/6),under=Number(underwater(id))
  const guest=(round*3+slot+seed%12+under*6)%12
  const region=1+((round*5+(round?seed%8:0)+slot*3+under)%8)
  const kind=(seed+slot+round+Math.floor(round/4)+under)%4
  const recipient=(guest+1+((id*7+seed)%11))%12
  return {id,guest,kind,region,recipient,letter:couriers[guest],title:errands[kind][0],instructions:errands[kind][1]}
}

export function stampGame(id){
  // Leave the starting player at least one winning first move.
  const target=[13,14,15,17,18,19][id%6]
  return {target,count:0,turns:[],lost:false,won:false}
}
export function pressStamp(g,n){
  if(!g||g.won||g.lost||![1,2,3].includes(n)||n+g.count>g.target)return false
  g.count+=n
  g.turns.push(n)
  if(g.count===g.target){g.won=true;return true}
  const answer=(g.target-g.count)%4||1+(g.turns.length+g.target)%3
  g.count+=answer
  g.turns.push(answer)
  g.lost=g.count===g.target
  return false
}

// Courier posts move every few in-game minutes. An accepted letter keeps its address across saves.
export class PostOffice{
  constructor(f){
    this.f=f
    this.data=f.t.mail
    this.locations=new Map()
    this.round=-1
    this.table=[]
    this.hosts=[]
    this.all=f.map.objects
    this.reset()
  }
  get enabled(){return this.f.ocean?this.f.sea.joined:this.f.t.enrolled}
  get clock(){return Math.floor(this.f.t.time/interval)}
  get local(){return this.data.accepted!==null&&underwater(this.data.accepted)===!!this.f.ocean}
  get current(){return this.local?dispatch(this.data.seed,this.data.accepted):null}
  get target(){return this.hosts.find(o=>o.letterId===this.data.accepted)}
  reset(){
    this.elapsed=0
    this.step=0
    this.game=null
    this.round=-1
  }
  sites(z){
    if(this.locations.has(z))return this.locations.get(z)
    const {f}=this,center=f.areas[z]
    const rand=seeded(z*77491+(f.ocean?2123:89345))
    const locations=[]
    const obstacles=f.map.objects.filter(o=>o.region===z)
    const dens=f.map.dens.filter(e=>e.region===z)
    for(let n=0;locations.length<10&&n<420;n++){
      const a=n*2.4,r=415+rand()*750
      const p={x:Math.round(center.x+Math.cos(a)*r),y:Math.round(center.y+Math.sin(a)*r*.82)}
      if(!f.nav.free(p)||obstacles.some(o=>dist(o,p)<151+o.size*.45)||locations.some(o=>dist(o,p)<276))continue
      if(n<270&&dens.some(e=>dist(e,p)<198))continue
      if(f.nav.path(center,p).length)locations.push(p)
    }
    this.locations.set(z,locations)
    return locations
  }
  build(x,step){
    const slots=this.sites(x.region),star=x.kind===1&&step>0
    const loc=slots[(x.id*17+step*3+this.data.seed)%slots.length]
    const guest=x.kind===0&&step?x.recipient:x.guest
    const name=star?'별가루 '+step:couriers[guest].name
    return {...loc,guest,kind:'courier',letterId:x.id,id:'post'+x.id+'-'+step,region:x.region,step,name,star,size:star?78:116}
  }
  refresh(){
    if(!this.enabled){this.all=this.f.map.objects;return}
    const {data:d,clock:round}=this
    if(this.round===round&&this.serial===d.accepted&&this.visibleStep===this.step)return
    if(!d.seed)d.seed=1+Math.floor(Math.random()*999999998)
    const first=round*6+(this.f.ocean?3:0)
    const ids=[first,first+1,first+2].filter(id=>!d.paid.includes(id)&&id!==d.accepted)
    if(this.local)ids.unshift(d.accepted)
    this.table=[]
    this.hosts=[]
    for(const id of ids){
      const x=dispatch(d.seed,id)
      const host=this.build(x,x.id===d.accepted?this.step:0)
      if(this.table.some(a=>a.guest===x.guest)||this.hosts.some(o=>o.guest===host.guest||dist(host,o)<165))continue
      this.table.push(x)
      this.hosts.push(host)
    }
    this.all=[...this.f.map.objects,...this.hosts]
    this.round=round
    this.serial=d.accepted
    this.visibleStep=this.step
    // Retarget stale routes when an offer expires while the player walks.
    const route=this.f.guide
    if(route?.kind==='courier'){
      const updated=this.hosts.find(o=>o.id===route.id)
      if(updated)this.f.guide=updated
      else this.f.cancel()
    }
  }
  before(dt){
    if(this.elapsed>0){
      this.elapsed=Math.max(0,this.elapsed-dt)
      if(!this.elapsed){
        this.reset()
        this.f.hint('별비가 멎었어요. 배달부에게 돌아가 다시 시도하세요.')
      }
    }
    const prev=this.round
    this.refresh()
    if(this.enabled&&prev>=0&&this.round!==prev)this.f.say('새로운 배달부들이 도착했어요.　고민 우편함 [N]')
  }
  select(id){
    this.refresh()
    const active=this.data.accepted
    if(active!==null&&active!==id)return false
    if(!this.enabled||!this.f.active||!this.table.some(v=>v.id===id)||this.f.guardian||this.f.siege)return false
    this.data.accepted=id
    this.data.track=true
    this.f.cancel()
    this.refresh()
    this.f.save()
    return true
  }
  cancel(){
    if(this.f.guardian||this.f.siege||this.data.accepted===null)return false
    this.f.cancel()
    this.data.accepted=null
    this.data.track=false
    this.reset()
    this.refresh()
    this.f.save()
    return true
  }
  objective(){
    if(!this.data.track||!this.local||!this.enabled)return
    this.refresh()
    const x=this.current,target=this.target
    const detail=this.step&&x.kind===0?target.name+'에게 전하기':this.step&&x.kind===1?'별가루 모으기　'+(this.step-1)+' / 4':x.letter.name+' 찾아가기'
    return {title:x.title,detail,target}
  }
  interact(o){
    if(!this.hosts.includes(o))return false
    this.selected=o.letterId
    if(o.letterId===this.data.accepted&&this.step){
      if(o.step!==this.step)return false
      if(o.star){
        this.f.b.burst(o,'#ffdb5c',119,'loot')
        this.f.b.notify('tone',this.step+2)
        if(this.step===4)return this.finish()
        this.step++
        this.refresh()
        this.f.save()
        return true
      }
      this.f.open('recipient',o)
    }else this.f.open('postcard',o)
    return true
  }

  begin(id){
    const f=this.f,b=f.b
    if(!this.select(id))return false
    const x=this.current,o=this.target
    if(dist(o,b.hero)>f.reach(o)||this.step){f.go(o,true);return true}
    f.current=o
    if(x.kind===3){
      this.game=stampGame(id)
      f.open('stamps',o)
    }else if(x.kind===2){
      const q=f.nav.nearest({x:o.x+216,y:o.y-65})
      const e=f.create(x.region,0,q,true)
      const p=b.profile
      const hp=Math.round((2360+402*p.level)*(1+.05*p.wand))
      Object.assign(e,{courier:x.guest,name:x.letter.name,hp,max:hp,size:168,
        tactic:['volley','charge','quake','nova'][x.guest%4],damage:31+Math.min(104,p.level*3)})
      f.startBoss(e)
    }else{
      this.step=1
      this.elapsed=x.kind===1?(b.difficulty===0?52:33):0
      this.refresh()
      f.save()
      f.go(this.target,true)
      f.hint(x.kind===1?'별가루 네 조각을 주워 오세요!':x.letter.parcel+' 배달을 시작합니다.')
    }
    return true
  }
  play(n){
    if(this.current?.kind!==3)return false
    this.f.b.notify('tone',n+1)
    return pressStamp(this.game,n)&&this.finish()
  }
  handOver(n){
    if(![1,2].includes(n)||this.step!==1||this.current?.kind!==0||this.target!==this.f.current)return false
    return this.finish(n)
  }
  victory(e){
    const f=this.f
    if(this.current?.guest!==e.courier||f.guardian!==e)return false
    f.t.kills++
    f.clearBoss()
    f.b.hero.invincible=1.3
    f.b.heal(.38)
    return this.finish(0,true)
  }
  finish(option=0,battle=false){
    const {f,data:d}=this,x=this.current
    if(!x||d.paid.includes(x.id))return false
    d.paid.push(x.id)
    if(d.paid.length>12)d.paid.shift()
    d.bonds[x.guest]++
    d.accepted=null
    d.track=false
    const gold=95+x.region*16+(option===1?70:0),gems=1+(option===2?2:0)
    const gear=gearDrop(f.b.profile,f.ocean?Math.min(10,x.region+4):x.region,battle?2:1,f.b.rand)
    const pearls=f.ocean?2:0
    f.t.tide.pearls+=pearls
    this.reward={x,gold,gems,gear,option,pearls}
    f.cancel()
    this.reset()
    this.refresh()
    f.b.reward(gold,gems,100+x.region*8)
    f.b.notify('tone',7)
    if(battle)f.pendingPanel='posted'
    else f.open('posted')
    f.save()
    return true
  }
  befriend(i){
    const {f,data:d}=this
    if(!Number.isInteger(i)||!d.bonds[i])return false
    f.t.friend=0
    d.partner=d.partner===i?-1:i
    f.b.companion(null)
    f.b.notify('save')
    return true
  }
}
