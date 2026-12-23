import {Expedition} from './expedition.js'
import {buildNouvel,districts,oceanCreatures,timetable,taskNames} from './nouvel-atlas.js'
import {dist,COLORS,home} from './atlas.js'
import {flags,gearDrop} from './progress.js'
import {oceanGame,moveGame} from './tidal-games.js'
import {tidePattern} from './tide-patterns.js'

const commands={courier:'우편',lien:'리엔과 대화',port:'승선',captain:'항해 수첩',chronometer:'시각의 문',orb:'공방',ward:'대면',task:'조사',shell:'열기',way:'승강장'}
const taskKey=(z,i)=>'task'+z+'-'+i
export function swapRealm(f,undersea,map){
  const {b,t}=f
  if(!f.active||f.fighting||t.finale!==2||!!f.ocean===undersea)return null
  f.checkpoint()
  f.cancel()
  f.clearBoss()
  const realm=undersea?new Nouvel(b,map):new Expedition(b,map)
  // Carry party resources across, leave timed events and escort NPCs on their own shore.
  t.tide.active=undersea
  if(!t.tide.arrival)t.tide.arrival=t.decisions[3]||1
  if(t.timer){t.timer=0;t.progress[6]=0}
  if(t.tide.steps[5]<4)t.tide.steps[5]=0
  if(t.tide.steps[6]<4)t.tide.steps[6]=0
  t.escort=false
  t.followMemory=false
  t.side=0
  Object.assign(t,home)
  return realm
}
export class Nouvel extends Expedition{
  constructor(b,map=buildNouvel()){
    super(b,map)
    this.running=null
    this.seconds=0
    this.siege=null
    this.soul=null
  }
  get ocean(){return true}
  get areas(){return districts}
  get sea(){return this.t.tide}
  get canFinish(){return flags(this.sea.stamps)===8}
  get fighting(){return !!this.siege||super.fighting}
  enter(revive=false){
    if(revive){
      this.interrupt()
      this.abortRelay()
    }
    super.enter(revive)
  }
  create(region,wild,pos,boss=false,n=.5,rare=false){
    const e=super.create(region,0,pos,boss,n,rare)
    const final=wild===24
    const [name,tactic]=final?['잉크의 황제 미오','nova']:oceanCreatures[wild]
    const hp=final?67800:boss?16900+region*2720:Math.round((792+118*region)*(rare?2.1:1))
    const speed=(tactic==='charge'?116:82)+region*2.2
    return Object.assign(e,{
      wild,final,ocean:true,name:boss&&!final?districts[region].keeper:(rare?'유성 ':'')+name,
      type:wild+6,tactic,baseSpeed:speed,speed,hp,max:hp,
      damage:final?153:(boss?69:37)+region*(boss?6:4),
      size:final?263:boss?199:rare?145:90+wild%3*12
    })
  }
  special(e){
    if(!e.boss)return super.special(e)
    e.special=e.final?e.phase?3.7:5:e.phase?4.7:6
    tidePattern(this,e)
  }
  activeMobs(){
    if(!this.siege)return super.activeMobs()
    this.b.enemies=this.siege.enemies.filter(e=>e.hp>0)
    if(!this.b.enemies.includes(this.b.target))this.b.target=null
  }
  wake(e,dt){
    if(this.siege&&e.raid){
      if(dist(e,this.b.hero)>730)return false
      return true
    }
    return super.wake(e,dt)
  }
  action(o){return commands[o.kind]||''}
  complete(z){return this.sea.steps[z]>=districts[z].goal}
  available(o){
    const s=this.sea,z=o.region
    if(this.guardian||this.siege)return false
    if(o.kind==='courier')return this.mail.hosts.includes(o)
    if(o.kind==='shell')return !s.boxes[o.index]
    if(o.kind==='task')return s.joined&&s.visited[z]&&s.steps[z]===o.order
    if(o.kind==='ward')return s.visited[z]&&this.complete(z)
    return true
  }
  next(){
    const s=this.sea
    const found=onMap=>districts.findIndex((r,i)=>i>0&&!s.stamps[i]&&(!onMap||s.visited[i]))
    const seen=found(true)
    return seen>0?seen:Math.max(0,found(false))
  }
  objective(z=this.sea.tracking){
    const s=this.sea,o=this.byId
    const q=(title,detail,target)=>({title,detail,target})
    if(this.guardian)return q(this.guardian.name,'붉은 예고를 피하며 시각을 되찾기',this.guardian)
    if(this.siege){
      const {center,enemies}=this.siege
      const living=enemies.filter(e=>e.hp>0)
      return q(center.region===2?'수련 지키기':'선로 확보','침입한 마물 '+living.length+'마리 처치',living[0]||center)
    }
    const postal=this.mail.objective()
    if(postal)return postal
    if(!s.joined)return q('처음 만나는 내일','왕립학당 앞 리엔과 대화하기',o.lien)
    if(s.fin===1)return q('한 장 남은 달력','리엔에게 돌아가기',o.lien)
    if(s.fin===2&&!this.t.sky.answer)return q('제3권　·　마지막 한 정거장','하늘 열차 타기 [T]　·　답장 '+this.t.sky.order.length+' / 18',o.port)
    if(s.fin===2)return q('나의 하늘바다','진주 공방에서 새 항해 준비하기',o.orb)
    if(this.canFinish)return q('해가 없는 시계','학당의 시각의 문 조사하기',o.chronometer)
    if(!z||s.stamps[z])z=this.next()
    const r=districts[z]
    if(!s.visited[z])return q(r.name,r.name+' 역 개통하기',o['way'+z])
    if(this.complete(z))return q(r.title,r.keeper+'와 대면하기',o['ward'+z])
    const n=s.steps[z]
    return q(r.title,taskNames[z][n]+'　'+n+' / '+r.goal,o[taskKey(z,n)])
  }
  warp(z){
    if(!this.active||this.fighting||!this.sea.visited[z])return false
    this.abortRelay()
    this.mail.reset()
    this.mail.refresh()
    const {b}=this,p=z?districts[z]:home
    this.cancel()
    Object.assign(b.hero,this.nav.nearest({x:p.x,y:p.y+(z?95:0)}),{invincible:2,move:false,dash:0})
    b.companion(b.profile.pet)
    b.fx=[]
    this.pacify()
    b.burst(b.hero,COLORS[z],160,'level')
    if(z&&!this.sea.stamps[z])this.sea.tracking=z
    this.save()
    return true
  }
  pacify(){
    const b=this.b
    for(const enemy of b.enemies)if(enemy.alert&&!enemy.raid)this.resetMob(enemy)
    b.projectiles=[];b.zones=[];b.devices=[];b.flowers=[]
    b.target=null
    this.activeMobs()
    this.truce=5
    this.cool=0
  }
  interact(o=this.near){
    if(!this.active||this.b.state!=='battle'||!o||!this.available(o)||this.siege)return false
    const {b,sea:s}=this,z=o.region
    if(dist(o,b.hero)>this.reach(o))return this.go(o,true)
    this.cancel()
    b.hero.move=false
    if(o.kind==='courier')return this.mail.interact(o)
    switch(o.kind){
      case 'lien':
        if(s.fin===1){
          s.fin=2
          b.reward(1760,15,1000)
          this.open('tideEnd',o)
        }else this.open(s.joined?'tideJournal':'arrival',o)
        break
      case 'way':
        this.selection=z
        this.pin=null
        if(s.visited[z])this.open('map',o)
        else{
          s.visited[z]=true
          s.tracking=z
          b.reward(92,1,74)
          b.burst(o,'#bdeefd',186,'level')
          this.open('district',o)
        }
        break
      case 'shell':
        s.boxes[o.index]=true
        s.pearls+=3
        b.burst(o,'#fff1a5',90,'loot')
        b.reward(125+z*6,1,55)
        this.hint('달진주 3개 · 강화 결정 1개')
        this.say(gearDrop(b.profile,z?Math.min(10,5+z):7,1,b.rand))
        break
      case 'task':this.runTask(o);break
      default:this.open(o.kind,o)
    }
    this.save()
    return true
  }

  runTask(o){
    const {b,sea:s}=this,z=o.region
    s.tracking=z
    this.current=o
    if(z===2||z===7){
      this.ambush(o)
      return
    }
    if(z===1){
      for(let n=0;n<5;n++){
        const a=n*1.256
        const life=1.65+.28*n
        b.zones.push({kind:'beam',x:o.x,y:o.y,angle:a,r:387,width:41,life,max:life,damage:68})
      }
      this.advance(o)
      this.hint('불꽃에 닿지 않게 다음 등대로 이동하세요!')
      return
    }
    if(z===3&&o.order<3){
      this.advance(o)
      this.hint('동화 조각을 찾았어요.　'+s.steps[3]+' / 3')
      return
    }
    if([3,4,8].includes(z)){
      this.running=oceanGame(z)
      if(z===4&&b.difficulty===0)this.running.assist=true
      this.open('tideGame',o)
      return
    }
    if(z===5){
      if(!o.order){
        this.soul={x:b.hero.x,y:b.hero.y}
        this.hint('아기 고래를 데리고 등불을 따라가세요.')
      }
      if(!this.soul){this.abortRelay();return}
    }
    if(z===6){
      if(!o.order)this.seconds=b.difficulty===0?43:27
      else if(!this.seconds){this.abortRelay();return}
      b.hero.haste=4
      b.hero.cd[5]=0
      if(o.order===3)this.seconds=0
    }
    this.advance(o)
    if(z===5&&this.complete(5))this.soul=null
  }
  advance(o){
    const {b,sea:s}=this,z=o.region
    if(o.order!==s.steps[z])return false
    s.steps[z]++
    b.notify('tone',o.order+2)
    b.burst(o,'#a2fedf',117)
    if(this.complete(z)){
      b.reward(130,2,165)
      s.pearls+=2
      this.say(districts[z].title+' · '+districts[z].keeper+'에게 가세요')
      b.heal(.3)
      b.hero.mp=b.mpMax
      this.hint('시각의 수호자가 깨어났어요.')
    }else this.say(o.name+'　·　'+s.steps[z]+' / '+districts[z].goal)
    this.save()
    return true
  }
  movePuzzle(i){
    if(!this.running||this.current?.kind!=='task'||!moveGame(this.running,i))return false
    return this.finishPuzzle()
  }
  finishPuzzle(){
    if(!this.running?.done||this.running.z!==this.current?.region)return false
    this.running=null
    return this.advance(this.current)
  }
  ambush(o){
    this.pacify()
    const enemies=[]
    const n=o.region===2?3+o.order:4+o.order
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      const p=this.nav.nearest({x:o.x+Math.cos(a)*308,y:o.y+Math.sin(a)*257})
      const e=this.create(o.region,(o.region-1)*3+i%3,p,false,this.b.rand(),i===n-1&&o.order===2)
      Object.assign(e,{alert:true,raid:true})
      enemies.push(e)
    }
    this.siege={center:o,enemies}
    this.activeMobs()
    this.cool=3
    this.hint(o.region===2?'수련을 노리는 마물을 막으세요!':'열차가 지나갈 선로를 확보하세요!')
  }
  abortRelay(){
    const {sea:s}=this
    if(!this.complete(5))s.steps[5]=0
    if(!this.complete(6))s.steps[6]=0
    this.seconds=0
    this.soul=null
    this.follower=null
  }
  interrupt(){
    if(!this.siege)return
    this.siege=null
    this.cancel()
    this.pacify()
  }
  before(dt){
    super.before(dt)
    if(this.siege&&dist(this.b.hero,this.siege.center)>720){
      this.interrupt()
      this.hint('호위 범위를 벗어났어요. 다시 다가가세요.')
    }
    if(this.seconds>0){
      this.seconds-=dt
      if(this.seconds<=0){
        this.abortRelay()
        this.hint('거품이 사라졌어요! 첫 물거품부터 다시 도전하세요.')
      }
    }
  }
  after(dt){
    super.after(dt)
    if(this.soul){
      const h=this.b.hero,s=this.soul
      s.x+=(h.x-h.face*85-s.x)*dt*4
      s.y+=(h.y+45-s.y)*dt*4
      this.follower=s
    }
  }
  challenge(z){
    const {sea:s,b}=this
    if(!this.active||this.guardian||this.siege||!s.joined||!Number.isInteger(z)||z<1||z>9)return false
    const final=z===9
    if(final?!this.canFinish:!s.visited[z]||!this.complete(z))return false
    const gate=final?this.byId.chronometer:this.byId['ward'+z]
    if(!gate||dist(gate,b.hero)>186)return false
    const pos=this.nav.nearest({x:gate.x+264,y:gate.y-46})
    this.startBoss(this.create(final?0:z,final?24:districts[z].boss,pos,true))
    return true
  }
  defeated(e){
    if(e.courier!==undefined)return this.mail.victory(e)
    const {b,sea:s}=this,z=e.region
    this.t.kills++
    if(!e.final)s.book[e.wild]++
    if(!e.boss){
      if(!e.raid)e.respawn=this.t.time+42+b.rand()*22
      if(e.rare||b.rand()<.16){s.pearls++;this.say('달진주 +1')}
      if(e.rare||b.rand()<.086)this.say(gearDrop(b.profile,Math.min(10,z+5),1,b.rand))
      if(e.raid&&this.siege&&!this.siege.enemies.some(other=>other.hp>0)){
        const {center}=this.siege
        this.interrupt()
        this.advance(center)
      }
      return
    }
    this.clearBoss()
    this.pacify()
    b.heal(.41)
    b.hero.mp=b.mpMax
    b.hero.invincible=1
    s.pearls+=e.final?12:4
    this.say(gearDrop(b.profile,e.final||z>=5?10:9,e.final?3:2,b.rand))
    if(e.final){
      s.victories++
      if(!s.fin)s.fin=1
      b.reward(1250,10,740)
      this.pendingPanel='tideVictory'
    }else if(!s.stamps[z]){
      s.stamps[z]=true
      this.lastSeal=z
      s.tracking=this.next()||1
      b.reward(360+32*z,4,385)
      this.say('오늘의 기록 · '+timetable[z-1])
      this.pendingPanel='stamp'
    }else this.hint('다시 찾은 시각 · 달진주 4개')
  }
}
