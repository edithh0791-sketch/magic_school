import { W,H,dist,regionAt } from './atlas.js'
import { art, oval, star, glow, PI } from './art.js'
import { seaSprite,beastAtlas,sprite,shadow } from './sprites.js'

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
  const {width:w,height:h}=can
  c.drawImage(f.ocean?art.seabed:art.asterra,0,0,w,h)
  c.fillStyle=f.ocean?'#08133733':'#1c203633'
  c.fillRect(0,0,w,h)
  for(const path of f.map.roads){
    c.save()
    c.beginPath()
    for(const p of path.points)c.lineTo(p.x*scale,p.y*scale)
    c.strokeStyle='#3e24368a';c.lineWidth=6
    c.lineCap='round';c.stroke()
    c.setLineDash([3,7])
    c.strokeStyle=f.ocean?'#a7faff':'#fff1bc';c.lineWidth=4
    c.stroke()
    c.restore()
  }
  for(const [i,p] of f.areas.entries()){
    const x=p.x*scale,y=p.y*scale
    glow(c,x,y-27,77,'#fff5b780')
    shadow(c,x,y,60)
    c.save()
    c.shadowColor='#19172dbe';c.shadowBlur=7;c.shadowOffsetY=3
    if(f.ocean)sprite(c,'tide-city',i?i-1:8,x,y+11,i?86:108)
    else if(!i)sprite(c,'places',0,x,y+11,108)
    else sprite(c,'landmarks',i-1,x,y+10,84)
    c.restore()
  }
  c.lineWidth=1.5
  c.strokeStyle='#ffedaaab'
  c.strokeRect(6,6,w-12,h-12)
  return can
}
export const mapLayers=['주요 장소','보물','마물','채집','주민']
export function layerControls(f){
  const names=mapLayers.slice()
  if(f.ocean)names[3]='수업'
  const i=f.layer||0
  const hint=[
    '금빛 별은 다음 목표, 파란 별은 내 위치예요.',
    '남은 보물을 누르면 여는 곳까지 길을 찾아요.',
    '지역별로 가장 가까운 마물이나 희귀 마물을 한 마리씩 표시해요.',
    f.ocean?'현재 도전할 수 있는 수업 장소를 표시해요.':'채집물과 낚시터를 눌러 목적지를 정하세요.',
    '마을 주민과 이번에 찾아온 우편 손님을 만나 보세요.'
  ][i]
  return `<div class="mapLayers" role="group" aria-label="지도에 표시할 대상">
    ${names.map((name,index)=>`<button data-act="layer-${index}" aria-pressed="${i===index}">${name}</button>`).join('')}
    <button class="magnify" data-act="mapzoom" aria-label="${f.zoomed?'전도 보기':f.areas[f.selection].name+' 확대'}">${f.zoomed?'− 전도':'＋ 확대'}</button>
  </div><small>${hint} ${f.zoomed?f.areas[f.selection].name+' 확대 중': '원하는 지역을 골라 확대할 수 있어요.'}</small>`
}
function viewport(f){
  if(!f.zoomed)return {x:0,y:0,width:W,height:H,ratio:scale}
  const center=f.areas[f.selection]
  return {x:center.x-W/6,y:center.y-H/6,width:W/3,height:H/3,ratio:scale*3}
}
export function mapPin(f){
  if(!f.pin)return ''
  const v=viewport(f)
  return `<i class="flag" style="left:${(f.pin.x-v.x)*100/v.width}%;top:${(f.pin.y-v.y)*100/v.height}%">✦</i>`
}
export function markers(f){
  const layer=f.layer||0
  if(layer===2){
    const chosen=new Map()
    for(const e of f.all){
      if(e.boss||e.hp<=0||e.raid)continue
      const key=e.region*100+e.wild
      const other=chosen.get(key)
      if(!other||e.rare||(!other.rare&&dist(f.b.hero,e)<dist(f.b.hero,other)))chosen.set(key,e)
    }
    return [...chosen.values()]
  }
  const kinds=[
    ['guard','ward','tower','mill','portal','ferry','rift','chronometer','port','hall','school','task'],
    ['box','shell'],[],
    f.ocean?['task','orb','lien','chronometer','port']:['node','fish'],
    ['resident','memory','prof','student','courier','cub','lien','captain']
  ][layer]
  return f.sites.filter(o=>kinds.includes(o.kind)&&f.available(o))
}
export function clickMap(f,point){
  const nearest=markers(f).filter(o=>(!f.zoomed||regionAt(o)===f.selection)&&dist(o,point)<(o.kind==='node'?169:358)/(f.zoomed?2:1))
    .sort((a,b)=>dist(a,point)-dist(b,point))[0]
  return nearest||point
}
export function walkPin(f){
  const p=f.pin
  if(!p)return false
  return f.go(p,!!p.kind&&f.sites.includes(p)&&f.available(p))
}
function mapSprite(c,f,o,pos){
  const {x,y}=pos(o)
  const wild=o.wild!==undefined
  const boss=o.kind==='guard'||o.kind==='ward'
  const creature=wild?o.wild:boss?f.areas[o.region].boss:0
  const icon=wild||boss
    ?f.ocean?seaSprite(creature):[beastAtlas(creature),creature%12]
    :({
      guard:['props',6],portal:['props',6],rift:['props',6],school:['props',6],mill:['props',11],hall:['landmarks',8],
      prof:['campus-sprites',1],student:['campus-sprites',2],box:['props',7],shell:['tide-garden',3],tower:['props',4],
      chronometer:['tide-actors',4],task:['tide-garden',o.region-1],port:['tide-actors',3],ferry:['tide-actors',3],
      captain:['tide-actors',1],lien:['tide-actors',0],orb:['tide-garden',3],resident:['folk',o.region-1],
      courier:['couriers',o.guest],cub:['folk',5],memory:['rivals',o.student],node:['campus-sprites',o.npc]
    })[o.kind]
  const size=(o.kind==='node'?17:boss?48:wild||o.kind==='courier'?40:32)*(f.zoomed?1.35:1)
  const accent=o.rare?'#fff177':o.kind==='courier'?'#ffb1ed':boss?'#ffab83':'#ffe9a4'
  oval(c,x,y,size*.68,size*.68,'#111d45c9',accent,size>31?2:1.5)
  if(icon)sprite(c,...icon,x,y+size*.51,size)
  if(o.kind==='fish'){
    oval(c,x-3,y,10,6,'#8feaff')
    star(c,x+10,y,7,'#8feaff',3,PI/6,.55)
    oval(c,x-8,y-1,1.7,1.7,'#116e89')
  }
  if(o.rare)star(c,x+16,y-16,9,'#fffa7f')
}
function mapDetail(c,f,reg,v,pos){
  c.save()
  c.fillStyle=reg.ground;c.fillRect(0,0,900,675)
  const bg=f.ocean?art.seabed:art.asterra
  c.globalAlpha=.42
  c.drawImage(bg,v.x/W*bg.width,v.y/H*bg.height,bg.width/3,bg.height/3,0,0,900,675)
  c.globalAlpha=1
  for(const path of f.map.roads)road(c,path.points.map(pos),path.width*v.ratio)
  for(const pool of f.map.ponds){
    const {x,y}=pos(pool)
    oval(c,x,y,pool.rx*v.ratio,pool.ry*v.ratio,'#309bce','#ffe493',6)
    oval(c,x,y,pool.rx*v.ratio-2,pool.ry*v.ratio-2,null,'#9eedff',4)
  }
  for(const prop of f.map.decor.filter(o=>o.size>73&&regionAt(o)===f.selection).sort((a,b)=>a.y-b.y)){
    const {x,y}=pos(prop)
    sprite(c,prop.art,prop.index,x,y,prop.size*v.ratio,prop.flip)
  }
  c.restore()
}
export function drawMap(canvas,f,selected){
  const bg=f.mapImage??=mapBackground(f)
  const c=canvas.getContext('2d')
  const h=f.b.hero
  const region=f.areas[selected]
  const v=viewport(f)
  const pos=p=>({x:(p.x-v.x)*v.ratio,y:(p.y-v.y)*v.ratio})
  if(f.zoomed)mapDetail(c,f,region,v,pos)
  else c.drawImage(bg,0,0)
  if(f.layer){
    c.fillStyle='#101d494c';c.fillRect(0,0,bg.width,bg.height)
  }
  const {x,y}=pos(region)
  c.save()
  c.shadowColor='#72391c';c.shadowBlur=4
  if(!f.zoomed){
    oval(c,x,y+4,69,15,'#ffcd513c','#ffed80',3)
    for(const a of [-1,1])star(c,x+a*70,y+4,9,'#fffddc')
  }
  c.restore()
  if(f.pin){
    const path=f.nav.path(h,f.pin)
    if(path.length){
      c.save()
      c.beginPath()
      for(const point of [h,...path].map(pos))c.lineTo(point.x,point.y)
      c.strokeStyle='#145086';c.lineWidth=6;c.stroke()
      c.setLineDash([8,4]);c.strokeStyle='#9afcff';c.lineWidth=3;c.stroke();c.restore()
    }
  }
  for(const target of markers(f))if(!f.zoomed||regionAt(target)===selected)mapSprite(c,f,target,pos)
  const goal=f.objective().target
  if(goal&&!f.layer){
    star(c,pos(goal).x,pos(goal).y-6,22,'#754713',5,0,.54)
    star(c,pos(goal).x,pos(goal).y-6,18,'#ffeb6f',5,0,.54)
  }
  flag(c,pos(h).x,pos(h).y,11)
}
export function miniMap(canvas,f){
  const c=canvas.getContext('2d')
  const px=canvas.width/2,h=f.b.hero
  const zoom=px/1325
  c.fillStyle='#1c3054';c.fillRect(0,0,canvas.width,canvas.height)
  c.save()
  c.translate(px,px)
  c.scale(zoom,zoom)
  c.translate(-h.x,-h.y)
  c.drawImage(f.ocean?art.seabed:art.asterra,0,0,W,H)
  c.fillStyle='#151b3145';c.fillRect(0,0,W,H)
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
export function mapPos(canvas,e,f={}){
  const v=viewport(f)
  const rect=canvas.getBoundingClientRect()
  return {x:v.x+(e.clientX-rect.left)/rect.width*v.width,y:v.y+(e.clientY-rect.top)/rect.height*v.height}
}
