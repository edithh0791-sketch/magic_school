import {dismount,rideSpeed,riding} from './mounts.js'
import {PostOffice} from './couriers.js'
import {prepareEnemy,barrierActive} from './combat-rules.js'
import {memoryTarget,trialInfo,winMemory} from './heirlooms.js'
import {residentGoal,updateResident} from './residents.js'
import {guardianMove} from './patterns.js'
import { buildWorld, regions, gates, regionAt, home, dist, wildlife, bossNames, notes, COLORS } from './atlas.js'
import { Navigation } from './navigation.js'
import { pick, locations, seeded } from './events.js'
import { flags, gearDrop, fishNames } from './progress.js'

const point=p=>({x:p.x,y:p.y})
const full=(t,z)=>t.progress[z]>=regions[z].goal
const closest=(p,list)=>list.reduce((a,b)=>!a||dist(a,p)>dist(p,b)?b:a,null)
const names={courier:'우편',ferry:'승선',memory:'기억',resident:'대화',cub:'구조',prof:'대화',way:'전이석',node:'채집',chick:'데려가기',mill:'풍차',student:'교대',alchemy:'연금술',box:'열기',fish:'낚시',sign:'지도',portal:'던전',school:'실습',tower:'작동',guard:'도전',rift:'월식의 틈',hall:'기숙사',pet:'쓰다듬기'}
export const jobs=[
  {name:'포포의 식물 표본',desc:'들판의 재료를 8번 채집하세요.',goal:8,progress:t=>t.harvests,gold:90,reward:'회복 물약 3개',give:p=>p.potions=Math.min(99,p.potions+3)},
  {name:'물속의 별자리',desc:'서로 다른 지역의 물고기 3종을 낚으세요.',goal:3,progress:t=>flags(t.caught),gold:180,reward:'영웅 장화',give:p=>gearDrop(p,4,2,Math.random,2)},
  {name:'별무리 탐험가',desc:'흩어진 별무리 상자를 12개 열어 보세요.',goal:12,progress:t=>t.boxes.length,gold:250,reward:'영웅 교복',give:p=>gearDrop(p,6,2,Math.random,0)},
  {name:'다정한 마물학자',desc:'마물 도감에 16종을 기록하세요.',goal:16,progress:t=>flags(t.book),gold:320,reward:'전설 브로치',give:p=>gearDrop(p,7,3,Math.random,1)},
  {name:'교내 요리 대회',desc:'기숙사에서 생선 요리 5개를 만드세요.',goal:5,progress:t=>t.cooked,gold:270,reward:'강화 결정 10개',give:p=>p.crystals+=10}
]
export class Expedition {
  constructor(b,world=buildWorld()){
    this.b=b
    this.map=world
    this.nav=new Navigation(world)
    this.t=b.profile.travel
    this.byId=world.byId
    this.mail=new PostOffice(this)
    this.all=[]
    this.reset()
  }
  reset(){
    const rnd=seeded(71508)
    this.all=this.map.dens.map((den,i)=>{
      const p=this.nav.nearest(den)
      return this.create(den.region,den.type,p,false,rnd(),i%37===23)
    })
    this.guardian=null
    this.nextSave=0
    this.cool=0
    this.truce=0
    this.lastRegion=-1
    this.guide=null
    this.route=[]
    this.follower=null
    this.followCooldown=0
    this.current=null
    this.lastSeal=0
  }
  get sites(){return this.mail.all}
  get areas(){return regions}
  get z(){return regionAt(this.b.hero)}
  get date(){return (510+this.t.time*2+this.t.offset)%1440}
  get canFinish(){return flags(this.t.seals)===8&&flags(this.t.exams)===3}
  get active(){return this.b.field===this}
  get speed(){return this.cool>0?271:354*(riding(this)?rideSpeed(this.t,this.ride):1)}
  get fighting(){return this.cool>0 || !!this.guardian}
  enter(revive=false){
    const {b,t}=this
    b.start(0)
    b.field=this
    b.state='battle'
    b.wave=0
    b.enemies=[]
    b.total=0
    this.cancel()
    this.clearBoss()
    const pos=revive?home:this.nav.nearest(t)
    Object.assign(b.hero,pos,{hp:revive?b.hpMax:Math.min(t.hp||b.hpMax,b.hpMax),mp:revive?b.mpMax:Math.min(t.mp,b.mpMax),energy:t.energy,harmony:t.dorm.resonance[b.hero.student],invincible:2})
    this.cool=0
    this.truce=2
    this.ride=-1
    this.charge=0
    this.pendingPanel=null
    this.lastRegion=this.z
    this.follower=null
    if(revive)this.mail.reset()
    this.mail.refresh()
    this.activeMobs()
    b.companion(b.profile.pet)
    this.checkpoint()
  }
  checkpoint(){
    if(!this.active)return
    const h=this.b.hero
    this.t.dorm.resonance[h.student]=h.harmony
    Object.assign(this.t,this.b.state==='lost'?{...home,hp:0,mp:150}:{x:h.x,y:h.y,hp:h.hp,mp:h.mp,energy:h.energy})
  }
  save(){
    this.checkpoint()
    this.b.notify('save')
  }
  say(s){this.b.notify('news',s)}
  hint(s){this.b.notify('hint',s)}
  open(kind,obj){
    this.current=obj
    this.b.notify('campusMenu',kind)
  }
  create(region,wild,p,boss=false,n=.5,rare=false){
    const final=wild===24
    const [label,tactic,size]=final?['월식의 노래 아리아','nova',223]:wildlife[wild]
    const hp=final?34900:boss?3640+region*1690:Math.round((108+region*53)*(tactic==='quake'?1.3:1)*(rare?2.45:1))
    const speed=(boss?92:68)+(tactic==='charge'?36:0)+region*3
    return {
      type:6+wild,wild,region,name:boss&&!final?bossNames[region]:(rare?'별무리 ':'')+label,
      x:p.x,y:p.y,home:point(p),hp,max:hp,speed,baseSpeed:speed,
      damage:final?118:(boss?33:15)+region*(boss?6:4),
      size:final?size:boss?size*1.65:rare?size*1.25:size,
      boss,final,rare,tactic,face:n>.5?1:-1,cd:.65+n*1.3,offset:n*6.28,spell:null,
      flash:0,freeze:0,stun:0,charge:0,knock:0,turn:0,phase:false,
      alert:boss,respawn:0,special:boss?4:2.5+n*3,stage:0
    }
  }
  resetMob(e){
    Object.assign(e, this.create(e.region,e.wild,e.home,e.boss,e.offset/6.28,e.rare))
  }
  activeMobs(){
    const {b,t}=this
    const nearby=[]
    for(const e of this.all){
      if(this.guardian&&!e.boss)continue
      if(e.respawn&&e.respawn<=t.time)this.resetMob(e)
      if(e.hp<=0)continue
      const close=Math.abs(e.x-b.hero.x)<1210&&Math.abs(e.y-b.hero.y)<1110
      if(close||e.boss)nearby.push(e)
      else if(e.alert)this.resetMob(e)
    }
    b.enemies=nearby
    if(b.target&&!nearby.includes(b.target))b.target=null
  }
  provoke(e){
    dismount(this,true)
    if(!e.alert){
      e.alert=true
      for(const o of this.b.enemies)if(dist(e,o)<185)o.alert=true
    }
    this.cool=4
  }
  wake(e,dt){
    if(!e.hp)return false
    const {b}=this,h=b.hero,d=dist(e,h)
    if(e.alert&&(d>1010||dist(e.home,e)>(e.boss?1050:626))){
      if(e.boss){
        this.clearBoss()
        this.hint('전투 구역에서 벗어났어요. 다시 도전할 수 있어요.')
      }else this.resetMob(e)
      return false
    }
    if(!e.alert){
      if(!riding(this)&&this.truce<=0&&d<(e.rare?302:219)&&e.region&&this.z!==0)this.provoke(e)
      else{
        const t=this.t.time*.53+e.offset
        const x=e.home.x+Math.sin(t)*52,y=e.home.y+Math.sin(t*1.4)*31
        if(this.nav.free({x,y})){e.x=x;e.y=y;e.face=Math.cos(t)>0?1:-1}
        return false
      }
    }
    if(d<376||e.boss)this.cool=2
    if(barrierActive(e))return true
    e.special-=dt
    if(e.special<=0&&!e.freeze&&!e.stun&&!e.charge&&!e.spell){
      this.special(e)
    }
    return true
  }
  special(e){
    const b=this.b,h=b.hero
    e.special=e.final?(e.phase?3.4:5):e.boss?6:8
    const blast=(p,r,delay)=>b.zones.push({...point(p),r,life:delay,max:delay,kind:'lava',damage:e.damage})
    if(e.boss){
      guardianMove(this,e)
    }else if([1,5,17].includes(e.wild)){
      for(const o of b.enemies)if(!o.boss&&o.hp>0&&o.hp<o.max&&dist(e,o)<290){
        o.hp=Math.min(o.max,o.hp+Math.round(o.max*.16))
        b.burst(o,'#86ff9f',73,'heal')
      }
    }else if([4,13,18].includes(e.wild)){
      const a=b.rand()*Math.PI*2
      const q={x:h.x+Math.cos(a)*174,y:h.y+Math.sin(a)*174}
      if(this.nav.free(q)&&dist(q,e.home)<540){
        b.burst(e,'#b3efff',80);Object.assign(e,q);b.burst(e,'#b3efff',80)
      }
    }else if([10,16,21,23].includes(e.wild))blast(h,91,1.38)
    else if([2,14,20,22].includes(e.wild)){
      e.cd=0
      e.speed=Math.min(e.baseSpeed*1.45,e.speed+20)
      b.burst(e,'#ffb456',45)
    }
  }
  clearBoss(){
    if(!this.guardian)return
    this.all=this.all.filter(e=>e!==this.guardian)
    this.b.enemies=this.b.enemies.filter(e=>e!==this.guardian)
    this.guardian=null
    this.b.zones=[]
    this.b.devices=[]
    this.b.flowers=[]
    this.b.projectiles=[]
    this.cool=0
  }
  challenge(z){
    if(!this.active||this.guardian)return false
    const final=z===9
    if(final?!this.canFinish:!this.t.visited[z]||!full(this.t,z))return false
    const gate=final?this.byId.rift8:this.byId['guard'+z]
    if(!gate||dist(gate,this.b.hero)>175)return false
    const here=this.nav.nearest({x:gate.x+255,y:gate.y-47})
    const e=this.create(final?8:z,final?24:regions[z].boss,here,true)
    this.startBoss(e)
    return true
  }
  startBoss(e){
    dismount(this,true)
    this.cancel()
    this.b.zones=[];this.b.projectiles=[];this.b.devices=[];this.b.flowers=[]
    for(const enemy of this.b.enemies)if(enemy.alert)this.resetMob(enemy)
    this.guardian=prepareEnemy(this.b,e)
    this.all.push(e)
    this.activeMobs()
    this.b.target=e
    this.b.burst(e,COLORS[e.region],168,'level')
    this.say(e.name+' · 전투 시작!')
  }
  defeated(e){
    if(e.courier!==undefined)return this.mail.victory(e)
    const {b,t}=this,p=b.profile,z=e.region
    if(!e.final&&e.rival===undefined){
      if(!t.book[e.wild])this.say('도감 등록 · '+wildlife[e.wild][0])
      t.book[e.wild]++
    }
    t.kills++
    if(!e.boss){
      e.respawn=t.time+48+b.rand()*26
      if(z===7&&t.visited[7])this.increment(7)
      if(e.rare||b.rand()<.105)this.say(gearDrop(p,z,e.rare?1:0,b.rand))
      if(b.rand()<.095&&p.potions<99){p.potions++;this.say('회복 물약 +1')}
      return
    }
    this.clearBoss()
    this.truce=6
    b.hero.invincible=1
    b.heal(.35)
    if(e.rival!==undefined){winMemory(this,e);return}
    this.say(gearDrop(p,e.final?9:z,e.final?3:1,b.rand))
    if(e.final){
      t.timesWon++
      t.finale=Math.max(1,t.finale)
      b.reward(750,8,380)
      this.pendingPanel='finale'
    }else if(!t.seals[z]){
      t.seals[z]=true
      this.lastSeal=z
      t.tracking=this.next()
      b.reward(130+20*z,2,100)
      this.pendingPanel='seal'
    }else this.hint('수호자 재도전 성공!')
  }
  next(){
    return regions.findIndex((reg,i)=>i&&this.t.visited[i]&&!this.t.seals[i])>0
      ?regions.findIndex((reg,i)=>i&&this.t.visited[i]&&!this.t.seals[i])
      : Math.max(0,regions.findIndex((reg,i)=>i&&!this.t.seals[i]))
  }
  get near(){
    const h=this.b.hero
    return closest(h,this.sites.filter(o=>Math.abs(o.x-h.x)<155&&dist(h,o)<this.reach(o)&&this.available(o)))
  }
  action(o){return o?names[o.kind]:''}
  reach(o){return o.size>175?141:108}
  available(o){
    const t=this.t
    if(this.guardian)return false
    if(o.kind==='courier')return this.mail.hosts.includes(o)
    if(o.kind==='ferry')return t.finale===2
    if(o.kind==='memory')return !this.guardian&&this.b.profile.student===o.student&&!!t.memories[o.student]
    if(o.kind==='box')return !t.boxes.includes(o.id)
    if(o.kind==='node')return !(t.gathered[o.id]>t.time)
    if(o.kind==='cub')return t.favors[6]===1&&!(t.cubs&1<<o.order)
    if(o.kind==='chick')return !t.escort&&!t.progress[1]
    if(o.kind==='guard')return !this.guardian&&t.visited[o.region]&&full(t,o.region)
    return o.kind!=='rift'||!this.guardian
  }
  objectAt(p){
    return this.sites.filter(o=>Math.abs(o.x-p.x)<Math.min(161,o.size*.55)&&
      p.y>=o.y-o.size-43&&p.y<o.y+28&&this.available(o)).sort((a,b)=>b.y-a.y)[0]
  }
  go(o,interact=false){
    if(!this.active||this.b.state!=='battle'||!o)return false
    this.cancel()
    this.b.target=null
    if(interact&&dist(o,this.b.hero)<this.reach(o)){
      this.interact(o)
      return true
    }
    const path=this.nav.path(this.b.hero,o)
    if(!path.length){this.hint('길을 찾지 못했어요');return false}
    this.guide=interact?o:null
    this.route=path
    this.b.destination=path.shift()
    this.arrival=point(o)
    return true
  }
  pursue(e){
    if(this.followCooldown<=0||this.pursuit!==e){
      this.go(e)
      this.pursuit=e
      this.b.target=e
      this.followCooldown=.38
    }
  }
  cancel(){
    this.guide=null
    this.b.destination=null
    this.route=[]
    this.arrival=null
    this.pursuit=null
  }
  navigate(){
    const {target}=this.objective()
    if(!target)return false
    if(target.wild!==undefined){
      this.go(target)
      this.b.target=target
      return true
    }
    return this.go(target,true)
  }
  warp(z){
    if(!this.active||this.fighting||!this.t.visited[z])return false
    const {b,t}=this
    this.mail.reset()
    this.mail.refresh()
    if(t.timer){t.timer=t.progress[6]=0}
    if(t.escort){t.escort=false;this.say('달걀콩은 초원으로 돌아갔어요.')}
    const p=z?regions[z]:home
    this.cancel()
    Object.assign(b.hero,this.nav.nearest({x:p.x,y:p.y+(z?86:0)}),{move:false,dash:0,invincible:2})
    b.companion(b.profile.pet)
    b.fx=[];b.devices=[];b.projectiles=[];b.zones=[];b.flowers=[];b.target=null
    this.activeMobs()
    b.burst(b.hero,COLORS[z],156,'level')
    if(z&&!t.seals[z])t.tracking=z
    this.save()
    return true
  }
  objective(z=this.t.tracking){
    const {b,t,byId:o}=this
    const entry=(title,detail,target)=>({title,detail,target})
    if(this.guardian)return entry(this.guardian.name,this.guardian.rival!==undefined?trialInfo(this.guardian):'공격과 회피로 수호자 진정시키기',this.guardian)
    const postal=this.mail.objective()
    if(postal)return postal
    const side=residentGoal(this)
    if(side)return side
    const studentQuest=memoryTarget(this)
    if(studentQuest)return studentQuest
    if(!t.enrolled)return entry(regions[0].title,'오르 교수와 대화하기',o.prof)
    if(t.finale===1)return entry('다시 울리는 종','오르 교수에게 마지막 악보 전하기',o.prof)
    if(t.tide.fin===2&&!t.sky.answer)return entry('제3권　·　마지막 한 정거장','하늘 열차 타기 [T]　·　답장 '+t.sky.order.length+' / 18',o.ferry)
    if(t.finale===2)return t.tide.fin===2?entry('별을 잇는 졸업생','교내 의뢰와 수집 도전하기',o.hall):entry('두 번째 편지','잠수정을 타고 누벨로 가기',o.ferry)
    if(!z||t.seals[z])z=this.next()
    if(!z){
      const stage=t.exams.findIndex(v=>!v)
      return stage!==-1?entry('마지막 실습',locations[stage].name+' 통과하기',o['portal'+gates[stage]])
      :entry('월식의 노래','잿불 분화구의 틈 조사하기',o.rift8)
    }
    const reg=regions[z]
    if(!t.visited[z])return entry(reg.name+'의 악보','전이석을 찾아 활성화하기',o['way'+z])
    if(full(t,z))return entry(reg.title,bossNames[z]+' 진정시키기',o['guard'+z])
    const next=(filter)=>closest(b.hero,this.map.objects.filter(p=>p.region===z&&this.available(p)&&filter(p)))
    let target,detail=reg.clue
    switch(z){
      case 1:
        target=t.escort?o.mill1:o.chick1
        if(!t.escort)detail='길 잃은 달걀콩 찾기'
        break
      case 2:case 8:
        target=next(p=>p.material===(z===2?'flowers':'amber'))
        if(!target){target=o['way'+z];detail='채집물이 다시 자라기를 기다리기'}
        break
      case 3:target=o.fish3;break
      case 4:target=next(p=>p.kind==='box');break
      case 5:case 6:target=o['tower'+t.progress[z]+'-'+z];break
      case 7:target=closest(b.hero,this.all.filter(e=>e.region===7&&!e.boss&&e.hp>0));break
    }
    if(reg.goal>1)detail+='  '+t.progress[z]+' / '+reg.goal
    return entry(reg.title,detail,target)
  }
  enroll(){
    const {t,b}=this
    if(t.enrolled)return
    t.enrolled=true
    this.mail.refresh()
    b.reward(50,1,10)
    b.profile.potions=Math.min(b.profile.potions+2,99)
    this.say('첫 실습 준비금 · 50 골드, 강화 결정과 물약 2개')
    this.say('우편 그리핀 포롱이 왔어요! Shift로 올라타세요.')
    this.save()
  }
  increment(z){
    const {t,b}=this
    if(!t.visited[z]||full(t,z))return
    const reg=regions[z]
    t.progress[z]++
    t.tracking=z
    b.burst(b.hero,COLORS[z],87,'heal')
    this.say(reg.title+' · '+t.progress[z]+' / '+reg.goal)
    if(full(t,z)){
      this.hint(bossNames[z]+' 수호자가 나타났어요!')
      if(z===6)t.timer=0
    }
    this.save()
  }
  interact(o=this.near){
    if(!this.active||this.b.state!=='battle'||!o||!this.available(o))return false
    const {b,t}=this,h=b.hero,p=b.profile,z=o.region
    if(dist(h,o)>this.reach(o))return this.go(o,true)
    this.cancel()
    h.move=false
    if(o.kind==='courier')return this.mail.interact(o)
    if(o.kind!=='fish'&&updateResident(this,o.id))return true
    switch(o.kind){
      case 'memory':
        t.memories[p.student]=Math.max(2,t.memories[p.student])
        this.open('trial',o)
        break
      case 'prof':
        if(t.finale===1){
          t.finale=2
          b.reward(1000,12,550)
          this.open('graduation',o)
        }else this.open(t.enrolled?'faculty':'prologue',o)
        break
      case 'pet':
        b.burst(o,'#ffadcb',66)
        this.hint(o.name+' · '+wildlife[o.type][3])
        break
      case 'node':
        t.gathered[o.id]=t.time+65
        t.harvests++
        p[o.material]=Math.min(999,p[o.material]+1)
        b.burst(o,'#ffff9c',65,'loot')
        b.notify('gather',o.name)
        if((z===2&&o.material==='flowers')||(z===8&&o.material==='amber'))this.increment(z)
        break
      case 'box':{
        t.boxes.push(o.id)
        b.burst(o,'#ffd354',99,'loot')
        b.reward(50+z*10,1,15)
        const text=gearDrop(p,z,1,b.rand)
        this.say('별무리 상자 · '+(50+z*10)+' 골드, 강화 결정 1개')
        this.say(text)
        this.hint(text)
        if(z===4)this.increment(z)
        break
      }
      case 'way':
        if(t.visited[z])this.open('map',o)
        else{
          t.visited[z]=true;t.tracking=z
          if(z===4)t.progress[4]=Math.min(2,t.boxes.filter(id=>id.startsWith('box4-')).length)
          b.reward(30,1,25)
          b.burst(o,COLORS[z],170,'level')
          this.open('chapter',o)
        }
        break
      case 'tower':
        if(!t.visited[z]){this.hint('먼저 전이석을 활성화하세요');break}
        if(full(t,z)){this.hint('모든 '+(z===5?'종이 울렸어요':'봉화를 밝혔어요'));break}
        if(o.order!==t.progress[z]){
          t.progress[z]=0;t.timer=0
          this.hint(z===5?'달 → 별 → 해 순으로 다시 울려 보세요':'1번 봉화부터 다시 시작해요')
          break
        }
        if(z===6&&!t.timer)t.timer=40
        this.increment(z)
        b.notify('tone',o.order+2)
        break
      case 'mill':
        if(t.escort){t.escort=false;this.follower=null;this.increment(1)}
        else this.hint(t.progress[1]?'달걀콩은 가족과 함께 있어요':'풍차가 달걀콩을 기다려요')
        break
      case 'chick':
        if(!t.visited[1])this.hint('초원의 전이석에 먼저 다녀오세요')
        else{t.escort=true;this.follower=point(o);t.tracking=1;this.hint('달걀콩이 따라와요! 풍차로 데려다주세요.')}
        break
      case 'guard':this.open('challenge',o);break
      case 'rift':this.open('rift',o);break
      case 'fish':this.fishing={center:.23+b.rand()*.54,phase:0,status:''};this.open('fishing',o);break
      case 'sign':this.open('map',o);break
      case 'portal':this.open('portal',o);break
      default:this.open(o.kind,o)
    }
    this.save()
    return true
  }
  catchFish(value){
    if(this.current?.kind!=='fish'||!this.fishing||this.fishing.status!=='')return false
    if(!Number.isFinite(value)||Math.abs(value-this.fishing.center)>(this.b.difficulty===0?.23:.125)){
      this.fishing.status='miss'
      return false
    }
    const z=this.current.region
    updateResident(this,'fish'+z)
    this.t.caught[z]++
    this.t.fish++
    this.fishing.status='caught'
    if(z===3)this.increment(3)
    this.b.reward(22+z*3,0,10)
    this.say(fishNames[z]+' 한 마리를 낚았어요!')
    this.b.notify('pickup')
    return true
  }
  cook(){
    const {b,t}=this
    if(!t.fish||t.food>600)return false
    t.fish--;t.cooked++
    t.food+=300
    b.heal(.35)
    this.save()
    return true
  }
  job(i){
    const {b,t}=this,job=jobs[i]
    if(!job||t.jobs[i]===2)return false
    if(!t.jobs[i])t.jobs[i]=1
    else if(job.progress(t)>=job.goal){
      t.jobs[i]=2
      const gift=job.give(b.profile)
      if(typeof gift==='string')this.say(gift)
      b.reward(job.gold,1,65)
      b.notify('pickup')
    }else return false
    this.save()
    return true
  }
  before(dt){
    const {b,t}=this
    t.time+=dt
    this.mail.before(dt)
    if(this.fighting||this.siege)dismount(this,true)
    this.truce=Math.max(0,this.truce-dt)
    this.cool=Math.max(0,this.cool-dt)
    this.followCooldown-=dt
    if(t.timer){
      t.timer=Math.max(0,t.timer-dt)
      if(!t.timer){t.progress[6]=0;this.hint('불씨가 꺼졌어요. 1번 봉화부터 다시 도전하세요')}
    }
    if(this.lastRegion!==this.z){
      this.lastRegion=this.z
      this.b.notify('region',this.z)
    }
    if(!this.cool)b.hero.hp=Math.min(b.hpMax,b.hero.hp+dt*b.hpMax*.032)
    if(this.nextSave<t.time){
      for(const [key,when] of Object.entries(t.gathered))if(when<t.time)delete t.gathered[key]
      this.save()
      this.nextSave=t.time+2
    }
    this.activeMobs()
  }
  after(dt){
    const {b,t}=this,h=b.hero
    if(t.escort){
      const f=this.follower??=point(h)
      f.x+=(h.x+h.face* -69-f.x)*dt*3
      f.y+=(h.y+39-f.y)*dt*3
    }else this.follower=null
    if(this.guide&&dist(h,this.guide)<this.reach(this.guide)-12){
      this.interact(this.guide)
    }else if(b.destination&&dist(h,b.destination)<.1){
      b.destination=this.route.shift()||null
      if(!b.destination)this.cancel()
    }
  }
  finishFrame(){
    if(this.pendingPanel){
      this.b.projectiles=[];this.b.zones=[]
      this.open(this.pendingPanel)
      this.pendingPanel=null
    }
  }
}
