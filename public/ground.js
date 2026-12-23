import {art,oval,star,TAU} from './art.js'
import {W,H,regions,regionAt} from './atlas.js'
import {seeded} from './events.js'
const size=600, bleed=4
const buffer=(w,h=w)=>{
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
}
function pattern(img,tile,w,h,filter){
  const source=buffer(w*2,h*2),ctx=source.getContext('2d')
  ctx.translate(w,h)
  if(filter)ctx.filter=filter
  for(const a of [-1,1])for(const b of [-1,1]){
    ctx.save()
    ctx.scale(a,b)
    ctx.drawImage(img,6+(tile%2)*512,6+Math.floor(tile/2)*512,500,500,0,0,w,h)
    ctx.restore()
  }
  return ctx.createPattern(source,'repeat')
}
function plaza(c,stone){
  c.save()
  c.translate(7200,5480)
  c.scale(1,.62)
  oval(c,0,0,673,473,'#546f3752','#759348c7',11)
  oval(c,0,0,652,455,stone,'#d2ac72',11)
  for(const [r,w,color] of [[447,9,'#fff6ce'],[412,4,'#d4b685'],[382,2,'#fff8cf']]){
    oval(c,0,0,r*1.425,r,null,color,w)
  }
  c.globalAlpha=.82
  for(const [r,w,color] of [[315,12,'#b48542'],[312,6,'#ffe4a1'],[297,20,'#7a9f9f'],[284,6,'#ac833f'],[273,5,'#fff2b7'],[186,3,'#c69a5e'],[109,5,'#e49c54']]){
    oval(c,0,0,r,r,null,color,w)
  }
  c.beginPath()
  for(let i=0;i<64;i++){
    c.rotate(TAU/64)
    star(c,0,297,i%4?5:11,'#fff2b5',4,0,.58)
  }
  for(let i=0;i<8;i++){
    c.rotate(TAU/8)
    const r=i%2?220:262
    c.beginPath()
    c.moveTo(0,-r);c.lineTo(36,-83);c.lineTo(0,-57);c.lineTo(-36,-83);c.closePath()
    c.strokeStyle='#bb8b50';c.lineWidth=5;c.stroke()
    c.fillStyle='#fae29e';c.fill()
    c.beginPath();c.moveTo(0,-r);c.lineTo(0,-57);c.lineTo(-36,-83);c.fillStyle='#cfa36a';c.fill()
    star(c,0,-r+66,12,'#fff9ce')
  }
  oval(c,0,0,82,82,'#749fa4','#e2b369',7)
  star(c,0,0,72,'#ffe89d',8,0,.52)
  star(c,0,0,45,'#fff9cf',4)
  c.restore()
}
function roadPath(c,road,texture){
  c.save()
  c.lineCap='round'
  c.lineJoin='round'
  c.beginPath()
  for(const p of road.points)c.lineTo(p.x,p.y)
  for(const [extra,color] of [[19,'#79572739'],[9,'#bf93445d'],[0,texture]]){
    c.lineWidth=road.width+extra
    c.strokeStyle=color
    c.stroke()
  }
  if(road.rail){
    c.lineCap='butt'
    c.lineWidth=112
    c.setLineDash([18,21])
    c.strokeStyle='#6d4033'
    c.stroke()
    c.strokeStyle='#f8d484'
    c.setLineDash([])
    c.lineWidth=9
    for(const offset of [-34,34]){
      c.beginPath()
      for(const p of road.points)c.lineTo(p.x,p.y+offset)
      c.stroke()
    }
  }
  c.restore()
}
function pond(c,p,water){
  const {x,y,rx,ry}=p
  for(const [add,color] of [[66,'#55572527'],[43,'#bc9962'],[38,'#efd18d'],[10,'#ffedb8'],[0,water]]){
    oval(c,x,y,rx+add,ry+add*.75,color)
  }
  c.save()
  c.translate(x,y);c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,.05,0,0,1)
  g.addColorStop(0,'#0a639da6');g.addColorStop(.74,'#086ec055');g.addColorStop(1,'#acfff0ce')
  oval(c,0,0,1,1,g)
  c.restore()
  oval(c,x,y,rx*.985,ry*.975,null,'#ffffff99',4)
  const rnd=seeded(p.x+Math.round(y))
  for(let i=0;i<53;i++){
    const a=rnd()*TAU,w=4+rnd()*20
    const u=x+Math.cos(a)*(rx+rnd()*56),v=y+Math.sin(a)*(ry+rnd()*40)
    oval(c,u,v,w,w*.54,'#6f635a78')
    oval(c,u,v-w*.21,w,w*.45,rnd()<.5?'#ccbaa2':'#baa594')
  }
}
function grassDetails(c,x,y,z){
  const rnd=seeded(x*7+y*871+937)
  c.save()
  for(let i=0;i<216;i++){
    const px=x+rnd()*size,py=y+rnd()*size
    const light=rnd()<.42
    if(!z||z===1||z===2||z===4||z===5){
      c.fillStyle=light?'#fffab69e':'#426a3055'
      c.beginPath()
      c.moveTo(px-8,py-5);c.lineTo(px-1,py);c.lineTo(px+3,py-9);c.lineTo(px+3,py)
      c.lineTo(px+10,py-6);c.lineTo(px+4,py+3);c.lineTo(px,py+4);c.fill()
      if(i%10===0){
        oval(c,px-4,py,3,2,'#fff7c8')
        oval(c,px+7,py-6,3,3,i%20?'#ffcf4e':'#fff6ec')
      }
    }else oval(c,px,py,rnd()*6+1,rnd()*2+1,light?'#fff6c355':'#79482936')
  }
  c.restore()
}
export class Ground{
  constructor(world){
    this.world=world
    this.cache=new Map()
    if(world.ocean){
      const water=(tile,filter)=>pattern(art['tide-floor'],tile,432,342,filter)
      this.stone=water(1)
      this.earth=water(1,'brightness(.89) saturate(.65) hue-rotate(10deg)')
      this.water=water(2)
      this.base=[water(0),water(3,'hue-rotate(220deg) saturate(.68)'),water(3),water(0,'hue-rotate(38deg) brightness(.78)'),water(0,'hue-rotate(111deg) saturate(.85)'),this.water,water(0,'saturate(.54) brightness(1.2)'),water(1,'sepia(.69) saturate(1.64) brightness(.68)'),water(2,'hue-rotate(56deg) brightness(.79)')]
      this.tint=['#00b4a826','#ffa5704d','#246d4244','#7093d544','#ffacd24a','#35568f43','#6df9fe47','#d1864547','#5c409733']
      return
    }
    const tex=(...args)=>pattern(art.terrain,...args)
    this.stone=tex(1,438,290)
    this.earth=tex(2,530,416)
    this.water=tex(3,520,385)
    const grass=tex(0,390,320)
    this.base=[grass,grass,tex(0,390,320,'hue-rotate(-32deg) saturate(.65)'),this.earth,
      tex(0,387,351,'hue-rotate(-35deg) saturate(1.2)'),tex(0,410,340,'hue-rotate(87deg) saturate(.55) brightness(.72)'),
      tex(2,461,330,'grayscale(1) brightness(1.31)'),this.earth,tex(2,430,360,'brightness(.5) saturate(.74)')]
    this.tint=['#a7dc6411','#d6f65709','#f2b7c180','#fbe7a994','#eb842d5c','#3a519c44','#c0e3fe88','#f8ce6188','#bc393b55']
  }
  chunk(x,y){
    const key=x+','+y
    let tile=this.cache.get(key)
    if(tile){
      this.cache.delete(key);this.cache.set(key,tile)
      return tile
    }
    tile=buffer(size+bleed*2)
    const c=tile.getContext('2d',{alpha:false})
    c.translate(bleed-x,bleed-y)
    const mid={x:x+size/2,y:y+size/2}
    const z=regionAt(mid)
    const bounds=[x-bleed,y-bleed,size+2*bleed,size+2*bleed]
    const near=(p,dx,dy=dx)=>Math.abs(p.x-mid.x)<=dx+size/2&&Math.abs(p.y-mid.y)<=dy+size/2
    function fill(color){c.fillStyle=color;c.fillRect(...bounds)}
    fill(this.base[z])
    fill(this.tint[z])
    // A short transition on each side of the boundary between biomes.
    for(const [dx,dy] of [[size,0],[-size,0],[0,size],[0,-size]]){
      const other=regionAt({x:mid.x+dx,y:mid.y+dy})
      if(z===other)continue
      const px=mid.x+dx/2,py=mid.y+dy/2
      for(let i=0;i<16;i++){
        const w=20,xx=dx?px-(i+(dx>0?1:0))*Math.sign(dx)*w:x-bleed,yy=dy?py-(i+(dy>0?1:0))*Math.sign(dy)*w:y-bleed
        c.fillStyle=this.base[other]
        c.globalAlpha=(16-i)/32
        c.fillRect(xx,yy,dx?w:size+bleed*2,dy?w:size+bleed*2)
        c.globalAlpha=1
      }
    }
    grassDetails(c,x,y,this.world.ocean?7:z)
    for(const path of this.world.roads)if(path.points.some(p=>near(p,185)))roadPath(c,path,this.earth)
    for(const reg of regions)if(near(reg,294)){
      if(reg===regions[0])continue
      oval(c,reg.x,reg.y,271,166,this.stone,'#ac7942',7)
      oval(c,reg.x,reg.y,254,154,null,'#fff5c2',6)
      oval(c,reg.x,reg.y,170,87,null,'#d19b5f',5)
    }
    if(near(regions[0],760,467))plaza(c,this.stone)
    for(const p of this.world.ponds)if(near(p,p.rx+88,p.ry+88))pond(c,p,this.water)
    // A visible boundary beyond the last clear path.
    c.strokeStyle='#26385779';c.lineWidth=3
    c.strokeRect(65,65,W-130,H-130)
    this.cache.set(key,tile)
    if(this.cache.size>28)this.cache.delete(this.cache.keys().next().value)
    return tile
  }
  draw(c,view,t){
    const {left,top,right,bottom}=view
    c.fillStyle='#425d68'
    c.fillRect(left-20,top-20,right-left+40,bottom-top+40)
    for(let y=Math.max(0,Math.floor((top-10)/size)*size);y<Math.min(H,bottom+10);y+=size)
      for(let x=Math.max(0,Math.floor((left-10)/size)*size);x<Math.min(W,right+10);x+=size){
        const tile=this.chunk(x,y)
        c.drawImage(tile,bleed,bleed,size+1,size+1,x,y,size+1,size+1)
      }
    for(const p of this.world.ponds){
      if(p.x+p.rx<left||p.x-p.rx>right||p.y+p.ry<top||p.y-p.ry>bottom)continue
      for(let i=0;i<26;i++){
        const age=(t*.43+i*.37)%1
        const x=p.x+Math.cos(i*2.84)*p.rx*.76,y=p.y+Math.sin(i*3.9)*p.ry*.54
        oval(c,x,y,age*46,age*19,null,'rgba(255,255,255,'+(1-age)*.75+')',2)
      }
    }
  }
}
