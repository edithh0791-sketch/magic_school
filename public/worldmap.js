import { regions, regionAt, W,H,dist, COLORS,zoneOrder } from './atlas.js'
import { oval, star, TAU } from './art.js'
import { seeded } from './events.js'
import { seaSprite,sprite } from './sprites.js'
import { clamp } from './game.js'

const mark=(c,x,y,size,color)=>{
  oval(c,x,y,size,size,color,'#382b41',Math.max(1,size*.22))
}
function flag(c,x,y,s=10){
  oval(c,x,y,s,s,'#1ba4ff','#fff',s*.28)
  star(c,x,y,s*.65,'#fffad9',4)
}
function road(c,points,w){
  c.beginPath()
  for(const {x,y} of points)c.lineTo(x,y)
  c.lineCap='round'
  c.lineJoin='round'
  c.strokeStyle='#80563880'
  c.lineWidth=w*1.35;c.stroke()
  c.lineWidth=w
  c.strokeStyle='#ffe4a5'
  c.stroke()
}
const scale=.0625
export function mapBackground(f){
  const can=document.createElement('canvas')
  can.width=W*scale;can.height=H*scale
  const c=can.getContext('2d')
  const rnd=seeded(86492)
  const {width:w,height:h}=can
  const areas=f.areas
  const tone=f.ocean?areas.map(a=>a.ground):['#92c06c','#acd45b','#ffb1aa','#f4cd94','#e99248','#668e97','#b3dafa','#f5c871','#ba7864']
  c.fillStyle='#96c564';c.fillRect(0,0,w,h)
  for(const z of zoneOrder){
    const a=areas[z]
    const x=a.x*scale,y=a.y*scale
    c.fillStyle=tone[z]
    c.fillRect(x-150,y-113,301,226)
  }
  // Border clusters and cartographic landmarks use the same coordinates as the walkable map.
  for(let i=0;i<2200;i++){
    const x=rnd()*w,y=rnd()*h,z=regionAt({x:x/scale,y:y/scale})
    c.globalAlpha=.48
    oval(c,x,y,18+rnd()*33,7+rnd()*25,tone[z])
  }
  c.globalAlpha=1
  for(let i=0;i<1300;i++){
    const x=rnd()*w,y=rnd()*h,s=rnd()*35
    oval(c,x,y,s,s*.4,i%3?'#f3f9c615':'#3527470c')
  }
  for(const path of f.map.roads)road(c,path.points.map(o=>({x:o.x*scale,y:o.y*scale})),8)
  for(const p of f.map.ponds){
    const x=p.x*scale,y=p.y*scale
    oval(c,x,y,p.rx*scale,p.ry*scale,'#62bac9','#ffe095',4)
    oval(c,x,y,p.rx*scale-2,p.ry*scale-2,'#4ba1d3','#9dedfc',2)
  }
  for(const p of f.map.decor.filter(o=>o.size>83&&o.art!=='places'&&rnd()<.35).sort((a,b)=>a.y-b.y)){
    sprite(c,p.art,p.index,p.x*scale,p.y*scale,clamp(p.size*.105,13,39),p.flip)
  }
  for(const p of f.map.objects){
    if(['portal','rift','mill','hall','fish','tower'].includes(p.kind)){
      const x=p.x*scale,y=p.y*scale
      if(p.kind==='fish'){
        mark(c,x-6,y,7,'#009bd3')
        star(c,x-6,y,5,'#dffefe')
      }else sprite(c,p.kind==='hall'?'places':'props',({portal:6,rift:6,mill:11,hall:5,tower:4})[p.kind],x,y,p.kind==='tower'?33:42)
    }
  }
  for(const [i,p] of areas.entries()){
    const x=p.x*scale,y=p.y*scale
    if(f.ocean){
      sprite(c,'tide-city',i?i-1:8,x,y+11,i?77:101)
      if(i)sprite(c,...seaSprite(p.boss),x+70,y-31,52)
    }else if(i===0) sprite(c,'places',0,x,y+11,103)
    else{
      sprite(c,'landmarks',i-1,x,y+10,77)
      sprite(c,'wild'+(p.boss>=12?'2':''),p.boss%12,x+72,y-36,51)
    }
  }
  c.lineWidth=2
  c.strokeStyle='#ffedaa'
  c.strokeRect(6,6,w-12,h-12)
  return can
}
export function drawMap(canvas,f,selected){
  const bg=f.mapImage??=mapBackground(f)
  const c=canvas.getContext('2d')
  c.drawImage(bg,0,0)
  const h=f.b.hero
  const region=f.areas[selected]
  c.strokeStyle='#fff3b9';c.lineWidth=4
  c.setLineDash([12,7])
  c.strokeRect(region.x*scale-142,region.y*scale-105,284,210)
  c.setLineDash([])
  for(const p of f.map.objects)if(['box','shell'].includes(p.kind)&&f.available(p)){
    sprite(c,f.ocean?'tide-garden':'props',f.ocean?3:7,p.x*scale,p.y*scale,17)
  }
  for(const p of f.mail.hosts)if(f.available(p)){
    star(c,p.x*scale,p.y*scale,11,'#843553',4,0,.56)
    star(c,p.x*scale,p.y*scale,8,'#ffafd8',4,0,.56)
  }
  const goal=f.objective().target
  if(goal){
    star(c,goal.x*scale,goal.y*scale-6,22,'#754713',5,0,.54)
    star(c,goal.x*scale,goal.y*scale-6,18,'#ffeb6f',5,0,.54)
  }
  flag(c,h.x*scale,h.y*scale,11)
}
export function miniMap(canvas,f){
  const c=canvas.getContext('2d')
  const px=canvas.width/2,h=f.b.hero
  const zoom=px/1325
  c.save()
  c.translate(px,px)
  c.scale(zoom,zoom)
  c.translate(-h.x,-h.y)
  for(const reg of f.areas){
    c.fillStyle=reg.ground
    c.fillRect(reg.x-2400,reg.y-1800,4801,3601)
  }
  for(const r of f.map.roads)if(r.points.some(p=>Math.abs(h.x-p.x)<1600&&Math.abs(h.y-p.y)<1600))road(c,r.points,142)
  for(const pond of f.map.ponds)if(dist(h,pond)<2100)oval(c,pond.x,pond.y,pond.rx,pond.ry,'#45adde','#fff39b',27)
  for(const wall of f.map.walls){
    if(Math.abs(h.x-wall.x)>1480||Math.abs(h.y-wall.y)>1480)continue
    if(wall.rx<70)oval(c,wall.x,wall.y,57,57,'#22554460')
    else oval(c,wall.x,wall.y,wall.rx,wall.ry,'#614928aa')
  }
  for(const e of f.b.enemies)mark(c,e.x,e.y,e.boss?73:37,e.boss?'#c01973':'#ff6761')
  for(const o of f.sites){
    if(Math.abs(o.x-h.x)>1360||Math.abs(o.y-h.y)>1360||!f.available(o))continue
    const color=({courier:'#ff9dcc',memory:'#ffd580',ferry:'#33f9df',shell:'#fd93c4',port:'#45d1ff',chronometer:'#fed588',task:'#fef994',ward:'#e85256',lien:'#fff',captain:'#fff',orb:'#e8acc8',way:'#1ddfff',box:'#ffc952',fish:'#0ca1ff',portal:'#b171ed',school:'#b171ed',tower:'#ffe870',
      resident:'#00efe9',cub:'#ddfff6',prof:'#fff',student:'#fff',alchemy:'#fff',node:'#48ec95',guard:'#ee5074',chick:'#ffd556',rift:'#df88fa'})[o.kind]
    if(!color)continue
    mark(c,o.x,o.y,o.kind==='node'?35:55,color)
  }
  const target=f.arrival||f.objective().target
  if(target){
    const d=dist(h,target),k=d<1120?1:1120/d
    const x=h.x+(target.x-h.x)*k,y=h.y+(target.y-h.y)*k
    star(c,x,y,139,'#824912',5,0,.57)
    star(c,x,y,107,'#ffed66',5,0,.55)
  }
  flag(c,h.x,h.y,81)
  c.restore()
}
export function mapPos(canvas,e){
  const rect=canvas.getBoundingClientRect()
  return {x:(e.clientX-rect.left)/rect.width*W,y:(e.clientY-rect.top)/rect.height*H}
}
