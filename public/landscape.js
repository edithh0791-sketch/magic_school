import {Ground} from './ground.js'
import {W,H,dist,COLORS} from './atlas.js'
import {clamp} from './game.js'
import {oval,star,glow,seal,TAU} from './art.js'
import {seaSprite,beastAtlas,sprite,shadow,label} from './sprites.js'
import {seeded} from './events.js'
const icons={lien:['tide-actors',0],captain:['tide-actors',1],port:['tide-actors',3],ferry:['tide-actors',3],
  chronometer:['tide-actors',4],orb:['tide-garden',3],shell:['tide-garden',3],
  prof:['campus-sprites',1],alchemy:['campus-sprites',0],student:['campus-sprites',2],
  way:['places',4],guard:['props',6],rift:['props',6],portal:['props',6],school:['props',6],
  box:['props',7],tower:['props',4],mill:['props',11],sign:['props',5],hall:['landmarks',8]}
const rand=seeded(9263)
const air=Array.from({length:96},()=>[rand(),rand(),rand(),rand()*TAU])
function fishingSign(c,o,t){
  const {x,y}=o
  c.save()
  c.translate(x,y)
  oval(c,-45,0,58,17,'#76edff5e','#96fff3',3)
  c.beginPath()
  c.moveTo(13,0);c.lineTo(-26,-96)
  c.strokeStyle='#704020'
  c.lineWidth=9
  c.stroke()
  c.strokeStyle='#ffd573'
  c.lineWidth=4
  c.stroke()
  const bob=Math.sin(t*3)*5
  c.lineTo(-62,-15+bob)
  c.strokeStyle='#ffffec'
  c.lineWidth=1
  c.stroke()
  oval(c,-62,-12+bob,8,12,'#f14330','#fff8d7',3)
  oval(c,-62,-4+bob,9,5,'#fff')
  c.restore()
}
function route(c,f,t){
  const {b}=f
  if(!b.destination)return
  const line=[b.hero,b.destination,...f.route]
  let phase=t*60%52,drawn=0
  for(let i=1;i<line.length;i++){
    const start=line[i-1],end=line[i],length=dist(start,end)
    const a=Math.atan2(end.y-start.y,end.x-start.x)
    for(;phase<length;phase+=52){
      if(++drawn>30)return
      const x=start.x+Math.cos(a)*phase,y=start.y+Math.sin(a)*phase
      if(dist(b.hero,{x,y})<61)continue
      c.save()
      c.translate(x,y);c.rotate(a)
      c.beginPath();c.moveTo(-8,-7);c.lineTo(6,0);c.lineTo(-8,7);c.lineTo(-3,0);c.closePath()
      c.strokeStyle='#296a769e';c.lineWidth=3;c.stroke()
      c.fillStyle='#f1fffd';c.fill()
      c.restore()
    }
    phase-=length
  }
  if(f.arrival){
    const {x,y}=f.arrival
    oval(c,x,y,31,13,'#51eff954','#dcffff',3)
    oval(c,x,y,21+Math.sin(t*7)*6,8,null,'#fff',2)
  }
}
function questMark(c,x,y,t){
  y+=Math.sin(t*3.6)*5
  glow(c,x,y,43,'#ffda40b0')
  c.save();c.translate(x,y)
  c.beginPath();c.moveTo(0,-29);c.lineTo(22,0);c.lineTo(0,29);c.lineTo(-22,0);c.closePath()
  c.lineJoin='round'
  c.strokeStyle='#774224';c.lineWidth=6;c.stroke()
  const g=c.createLinearGradient(0,-26,0,29)
  g.addColorStop(0,'#fff89e');g.addColorStop(1,'#ff901a')
  c.fillStyle=g;c.fill()
  c.lineWidth=2;c.strokeStyle='#fffbd0';c.stroke()
  label(c,'!',0,1,31,'#81421e','#fff6a5',1000)
  c.restore()
}
function drawObject(c,f,o,active,quest,t){
  const {x,y,size,kind}=o
  const pulse=Math.sin(t*3+x*.13)
  const dy=kind==='pet'||kind==='chick'?Math.max(0,pulse)*6:0
  const h=size*(o.npc<3?1+pulse*.015:1)
  const oceanImage=kind==='ward'?seaSprite(o.creature):kind==='task'?(o.region===7?['tide-actors',2]:o.region===5&&o.order===0?seaSprite(14):o.region===8?['tide-actors',4]:o.region===1?['props',4]:['tide-garden',o.region-1]):kind==='way'&&f.ocean?['tide-actors',2]:null
  const img=kind==='courier'&&!o.star?['couriers',o.guest]:oceanImage|| (kind==='memory'?['rivals',o.student]:kind==='resident'?['folk',o.region-1]:kind==='cub'?['folk',5]:kind==='node'?['campus-sprites',o.npc]:o.type!==undefined?[beastAtlas(o.type),o.type%12]:icons[kind])
  shadow(c,x,y,size*.46)
  if(active||quest)oval(c,x,y,Math.min(99,size*.58),19,active?'#74fff65d':'#ffe27f5d',active?'#eaffff':'#fff8ac',3)
  const way=kind==='way',lit=way?(f.ocean?f.sea.visited:f.t.visited)[o.region]:kind==='tower'&&f.t.progress[o.region]>o.order
  if(way||kind==='ward'||kind==='chronometer'||kind==='guard'||kind==='rift'||kind==='portal'){
    c.save()
    c.translate(x,y);c.scale(1,.44)
    seal(c,0,0,h*.68,t*.42,lit?'#9affff':'#ffe2aa')
    c.restore()
  }
  if(o.star){
    glow(c,x,y-52,73,'#ffe77aac')
    star(c,x,y-52+6*pulse,43,'#db7b25',5,t*.9)
    star(c,x,y-52+6*pulse,38,'#ffdd63',5,t*.9)
    star(c,x,y-52+6*pulse,24,'#fffde9',5,t*.9)
  }else if(kind==='fish')fishingSign(c,o,t)
  else if(img)sprite(c,...img,x,y-dy,h)
  if(lit){
    glow(c,x,y-h*.64,79,way?'#8affff96':'#ffe785d3')
    for(let j=0;j<8;j++)star(c,x+Math.sin(j*31+t)*41,y-((t*44+j*51)%h),3+2*Math.sin(t+j),'#fbffff')
  }
  if(kind==='box'||kind==='node'||kind==='shell'){
    star(c,x+h*.24,y-h+4,10+pulse*4,'#fdffbe',4,t*.25)
    star(c,x+h*.24,y-h+4,6,'#fff')
  }
  if(!(active||quest||['courier','ferry','lien','captain','port','chronometer','orb','task','ward','prof','resident','memory','cub','alchemy','student','portal','school','hall','guard','rift','way','fish','chick','tower'].includes(kind)))return
  const baseline=y-h-17
  const name=kind==='way'&&!lit?f.ocean?'잠든 역':'잠든 전이석':o.name
  label(c,name,x,baseline,19,active?'#9effff':quest?'#ffef81':'#fff9dc','#3e2a32')
  if(quest)questMark(c,x,baseline-46,t)
  else if(kind==='courier'){
    label(c,'✉',x,baseline-29+pulse*4,31,'#fff8c5','#98405b')
  }
  else if(kind==='resident'&&f.t.favors[o.region]!==2){
    star(c,x,baseline-29,17,'#2d498c')
    star(c,x,baseline-29,13,'#6ffffa',4,t*.53,.58)
  }
}
function drawProp(c,f,o,t,night){
  const {x,y,art,index,size,flip}=o,h=f.b.hero
  let behind=size>144&&y>h.y&&y-h.y<size+71&&Math.abs(h.x-x)<size*.42+35
  if(!behind&&size>144){
    const test=f.guardian||f.guide||f.b.target
    behind=test&&y>test.y&&y-test.y<size+42&&Math.abs(test.x-x)<size*.45
  }
  if(behind)c.globalAlpha=f.guardian?.14:.34
  if(size>69)shadow(c,x,y,size*(art==='trees'?.28:.5))
  sprite(c,art,index,x,y,size,flip)
  if(art==='props'&&index===4){
    glow(c,x-size*.077,y-size*.844,46+night*50+5*Math.sin(t*3+x),'#ffdb6594')
    if(night>.1)glow(c,x,y,77,'#ffca6b4d')
  }
  if(art==='places'&&index===3){
    for(let i=0;i<19;i++){
      const a=i*2.4,tick=(t*.83+i*.38)%1
      const radius=size*.425*tick
      oval(c,x+Math.cos(a)*radius,y-143+tick*108+Math.sin(a)*radius*.32-Math.sin(tick*Math.PI)*78,3,5,'#e8ffffca')
    }
  }
  c.globalAlpha=1
}
export class Landscape{
  constructor(f){
    this.ground=new Ground(f.map)
  }
  begin(renderer,f,cursor,reduce){
    const {w,h,d,c}=renderer,b=f.b,hero=b.hero
    // Keep a ranged guardian and its warnings visible even on a narrow phone.
    const portrait=w/h<.8
    const scale=portrait?clamp(Math.max(w/945,h/2120),.32,1.35):clamp(Math.max(w/1580,h/1100),.43,1.6)
    const vw=w/scale,vh=h/scale
    const shift=portrait&&f.guardian?clamp((f.guardian.x-hero.x)*.43,-vw*.21,vw*.21):0
    this.pan=(this.pan||0)*.83+shift*.17
    const left=clamp(hero.x+this.pan-vw*.5,0,Math.max(0,W-vw))
    const top=clamp(hero.y-vh*(w<h?.54:.595),0,Math.max(0,H-vh))
    this.view={left,top,right:left+vw,bottom:top+vh,vw,vh,scale}
    this.night=clamp((Math.abs(f.date-720)-318)/145,0,1)
    const t=reduce?0:b.time
    const unit=scale*d
    c.setTransform(unit,0,0,unit,-left*unit,-top*unit)
    if(b.shake&&!reduce)c.translate(b.shake*Math.sin(t*91),b.shake*Math.cos(t*72))
    this.ground.draw(c,this.view,t)
    route(c,f,t)
    const visible=o=>o.x>=left-o.size*.73&&o.x<=left+vw+o.size*.73&&o.y>top-77&&o.y<top+vh+o.size+100
    this.hover=cursor&&f.objectAt(cursor)
    this.quest=f.objective().target
    this.near=f.near
    const props=f.map.decor.filter(visible)
    const objects=f.sites.filter(o=>visible(o)&&f.available(o))
    const actors=[...props,...objects,...b.enemies.filter(visible),hero]
    if(f.follower)actors.push(f.follower)
    return actors.sort((a,b)=>a.y-b.y)
  }
  actor(c,f,o,t){
    if(o.art)drawProp(c,f,o,t,this.night)
    else if(o===f.follower){
      shadow(c,o.x,o.y,31)
      if(f.ocean)sprite(c,'tide2',2,o.x,o.y-11-Math.sin(t*3)*8,85,f.b.hero.face===1)
      else sprite(c,'wild',0,o.x,o.y-Math.abs(Math.sin(t*6))*8,67,f.b.hero.face===1)
    }else drawObject(c,f,o,this.hover===o||o===this.near||o===f.guide,o===this.quest,t)
  }
  finish(c,f,t){
    const {left,top,vw,vh}=this.view
    const z=f.z
    const night=this.night
    if(night>0){
      c.fillStyle='rgba(21,24,76,'+night*.36+')'
      c.fillRect(left-24,top-24,vw+48,vh+48)
      glow(c,f.b.hero.x,f.b.hero.y-18,300,'#fffdb324')
    }
    for(const [x,y,s,a] of air){
      if(f.ocean){
        const p=left+(x*vw+Math.sin(t*.7+a)*17+vw)%vw,q=top+vh-((y*vh+t*(18+50*s))%vh)
        oval(c,p,q,3+s*7,3+s*7,'#9affec16','#caefff77',1.3)
        oval(c,p-1,q-2-s*3,1.2+s,1+s,'#e8feffae')
        continue
      }
      const falling=z===6||z===2||z===4
      const u=left+((x*vw+t*(9+s*23))%vw)+Math.sin(t+a)*11
      const v=top+((y*vh+t*(15+s*(falling?57:19)))%vh)
      const yy=falling?v:2*top+vh-v
      const color=z===2?'#ffe4f4':z===4?'#ffce73':z===6?'#ffffff':z===8?'#ffca51':z===5?'#96feff':'#fff6a9'
      c.globalAlpha=.63+Math.sin(t*1.8+a)*.31
      if(s>.82||z===5||night>.7){
        glow(c,u,yy,12+s*5,color+'99')
        star(c,u,yy,4+s*3,'#fffddb',4,t+a)
      }else oval(c,u,yy,1+s*(falling?5:2),1+s*2,color)
    }
    c.globalAlpha=1
    const target=f.guide||this.quest
    const h=f.b.hero
    if(target&&dist(h,target)>420&&!f.guardian){
      const dx=target.x-h.x,dy=target.y-h.y
      const r=Math.min((vw*.39)/Math.max(1,Math.abs(dx)),(vh*.26)/Math.max(1,Math.abs(dy)))
      if(r<.96){
        c.save();c.translate(h.x+dx*r,h.y+dy*r)
        c.rotate(Math.atan2(dy,dx));c.translate(4*Math.sin(t*3),0)
        c.beginPath();c.moveTo(17,0);c.lineTo(-9,-13);c.lineTo(-4,0);c.lineTo(-9,13);c.closePath()
        c.lineWidth=4;c.strokeStyle='#855425';c.stroke()
        c.fillStyle='#ffdc61';c.fill()
        c.restore()
      }
    }
    if(h.flash>0){
      const g=c.createRadialGradient(h.x,h.y,79,h.x,h.y,vh*.78)
      g.addColorStop(0,'#ff000000');g.addColorStop(1,'#ff113369')
      c.fillStyle=g;c.fillRect(left-20,top-20,vw+40,vh+40)
    }
  }
}
