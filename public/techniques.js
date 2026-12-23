import {attuned} from './heirlooms.js'
import {classId,discipline,practiceNeeded} from './classes.js'
import {dist} from './atlas.js'
const tau=Math.PI*2
// Keep the effect identity with the cast. A projectile or trap may outlive its caster's action.
export const signatures=[
  ['suns','dawn','ice','aurora'],
  ['scarlet','crimson','bastion','crown'],
  ['rain','polaris','brambles','bloom'],
  ['flash','dirks','mirror','eclipse'],
  ['chorus','hymn','foam','tide'],
  ['flare','fleet','watch','fortress']
]
export function flourish(b,p,form,color,r,duration,beat=0,angle=0){
  b.fx.push({kind:'magic',form,x:p.x,y:p.y,r,color,life:duration,max:duration,beat,angle})
}
export const soulColors=['#64c6ff','#f6786f','#92e697','#b890ff','#6cf0e6','#ffbf64']
export function volley(b,target,count,damage,kind,spread=280,options={}){
  const h=b.hero
  const targets=[target,...b.enemies.filter(e=>e!==target&&e.hp>0&&dist(e,target)<spread)]
  for(let i=0;i<count;i++){
    const aim=targets[i%targets.length]
    const a=Math.atan2(aim.y-h.y,aim.x-h.x)+(i-(count-1)/2)*.21
    b.projectiles.push({x:h.x,y:h.y,a,speed:kind==='shot'?715:907,aim,kind,damage,age:0,life:2.3,...options})
  }
}
function turret(b,p,n,damage,color,range=540,splash=false,form){
  b.devices.push({splash,form,x:p.x,y:p.y,n,damage,color,range,cd:.25,life:n*.83+1})
}
export function pulse(b,center,n,damage,r,color,delay=.5,settings={}){
  for(let i=0;i<n;i++){
    const life=.17+(settings.lag||0)+i*delay
    const a=i*2.4,d=settings.scatter?i*21:0
    b.zones.push({kind:'skill',x:center.x+Math.cos(a)*d,y:center.y+Math.sin(a)*d,
      r,damage,color,life,max:life,form:settings.form,beat:i,ice:settings.ice,stun:settings.stun,
      cut:settings.mode==='cut',follow:settings.follow||settings.hero||settings.mode==='cut'?center:null})
  }
}
export function deviceStep(b,dt){
  b.devices=b.devices.filter(item=>{
    item.cd-=dt
    item.life-=dt
    if(item.life<=0)return false
    if(item.cd>0)return true
    const aim=b.enemies.filter(e=>e.hp>0&&dist(item,e)<item.range&&(!b.field||e.alert||b.target===e)).sort((x,y)=>dist(item,x)-dist(item,y))[0]
    if(!aim)return true
    item.cd=b.passive==='machine'?.6:.75
    b.projectiles.push({x:item.x,y:item.y,a:Math.atan2(aim.y-item.y,aim.x-item.x),speed:792,aim,kind:'shot',
      color:item.color,form:item.form,device:true,splash:item.splash,damage:item.damage,age:0,life:1.5})
    return --item.n>0
  })
}
export function activate(b,i,s,target){
  const h=b.hero,p=b.profile,t=p.travel
  const form=signatures[p.student][((classId(p)-1)%2)*2+i-7]
  const damage=s.power*(1+(i===7?b.stars[0]*.06:b.stars[1]*.07))
  const color=discipline(p).color,center=s.hero||s.mode==='cut'?h:target
  if(target){
    h.face=target.x<h.x?-1:1
    h.attack=.32
  }
  if(i===7&&classId(p)<=2){
    t.training[p.student]=Math.min(practiceNeeded,t.training[p.student]+1)
    b.notify('save')
  }
  if(s.mode==='shots')volley(b,target,s.n,damage,s.ice?'ice':'spark',s.r,{color,form})
  else if(s.mode==='turret'){
    for(let j=0;j<(s.copies||1);j++){
      const a=j*tau/(s.copies||1),r=s.copies?116:66
      turret(b,{x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r},s.n,damage,color,s.r,false,form)
    }
  }else pulse(b,center,s.n,damage,s.r,color,s.mode==='cut'?.195:s.mode==='area'?.33:.72,{...s,form})
  if(s.heal)b.heal(s.heal)
  if(s.mana)h.mp=b.mpMax
  if(s.guard)h.invincible=Math.max(h.invincible,s.guard)
  if(s.mode==='turret'||s.mode==='shots')flourish(b,h,form,color,i===8?191:134,.88,0,Math.atan2(target.y-h.y,target.x-h.x))
  b.burst(h,color,i===8?151:105,'level')
  b.notify('special',s.name)
}
export function classAttack(b,i,target,mult){
  const h=b.hero
  if(h.student===3){
    if(i===0){
      b.field?.cancel()
      b.destination=null
      const heavy=++h.shot%4===0
      b.slash(heavy||h.awake?202:146,(heavy?57:32)*mult,'#c093ff')
    }else if(i===1){
      const a=Math.atan2(target.y-h.y,target.x-h.x)
      const point={x:target.x-77*Math.cos(a),y:target.y-77*Math.sin(a)}
      b.burst(h,'#9866ff',112)
      if(b.field)Object.assign(h,b.field.nav.nearest(point))
      else Object.assign(h,point)
      h.invincible=.65
      b.slash(185,173*mult,'#e091ff',true)
    }else if(i===2)volley(b,target,7,28*mult,'dagger')
    else{
      h.invincible=2.5;h.fury=attuned(b.profile)?7:4;h.haste=4
      b.heal(.13)
      b.burst(h,'#bb77ff',178,'heal')
    }
  }else if(h.student===4){
    if(!i)volley(b,target,1,39*mult,'music',0,{bounce:true})
    if(i===1){
      volley(b,target,5,37*mult,'music',0)
      h.mp=Math.min(b.mpMax,h.mp+7)
      if(attuned(b.profile))b.heal(.05)
    }else if(i===2)pulse(b,target,3,65*mult,228,'#47e1d6',.44,{form:'echo'})
    else if(i===3){
      b.heal(.22)
      h.invincible=1.1;h.song=5
    }
  }else{
    if(!i)volley(b,target,1,(++h.shot%4===0||h.awake?73:43)*mult,'shot',0,{splash:true})
    if(i===1){
      b.burst(h,'#ffee9d',79)
      turret(b,{x:h.x-h.face*68,y:h.y-19},9,34*mult,'#ffe56c',670,attuned(b.profile),'lark')
    }else if(i===2)pulse(b,target,3,79*mult,212,'#ff973a',.33,{scatter:true,form:'bomb'})
    else if(i===3){
      b.heal(.27)
      h.invincible=2
      h.cd[1]=Math.max(0,h.cd[1]-4)
    }
  }
}
export function resolvePulse(b,z){
  const elements=b.enemies.filter(e=>e.hp>0&&dist(z,e)<z.r+e.size*.24)
  for(const e of elements){
    b.hit(e,z.damage,z.ice)
    if(!e.boss&&z.stun){
      e.stun=1;e.spell=null;e.charge=0
    }
  }
  if(z.form)flourish(b,z,z.form,z.color,z.r,z.cut?.42:.77,z.beat)
  else if(z.cut)b.fx.push({kind:'slash',x:z.x,y:z.y,r:z.r,color:z.color,face:b.hero.face,max:.28,life:.28})
  else b.burst(z,z.color,z.r,'shock')
}
