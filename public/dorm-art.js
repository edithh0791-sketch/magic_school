import {art,glow,star} from './art.js'
import {sprite,frames,shadow} from './sprites.js'
import {heroSprite} from './render.js'
import {columns} from './household.js'

const heights=[230,148,141,260,229,230,202,163,204,215,149,181,188,258,142,117,127,103]
const position=cell=>({x:115+150*(cell%columns),y:390+132*Math.floor(cell/columns)})
const objects=new WeakMap()

function buildPlan(p,edit){
  const d=p.travel.dorm
  const plan=[]
  for(const [id,cell] of d.plan.entries()){
    if(cell===-1)continue
    const {x,y}=position(cell)
    const sheet='decor'+(id<9?1:2),frame=id%9
    const [,,w,h]=frames[sheet][frame]
    const height=heights[id]*(.91+Math.floor(cell/columns)*.08)
    const width=height*w/h
    const ground=y+(id===6?(cell<16?68:26):0)
    plan.push({id,order:id===6?0:y,draw(c,t,selected){
      const chosen=edit&&selected===id
      if(id!==6)shadow(c,x,ground-5,width*.48)
      if(chosen){
        c.save()
        c.shadowColor='#fff266'
        c.shadowBlur=16
      }
      sprite(c,sheet,frame,x,ground,height)
      if(chosen)c.restore()
      if([4,7,8,11,16].includes(id)){
        const cx=x+(id===4?-10:0),cy=ground-height*(id===4?.51:.75)
        if(id===4)glow(c,cx,cy,150+10*Math.cos(t*4),'#ffba4e8a')
        star(c,cx+12,cy-12,5+Math.sin(t*3+id)*3,'#ffffc2',4,t)
      }
    }})
  }
  if(!edit){
    const guests=[p.student,d.partner[p.student]].filter(n=>n>=0)
    // Find an open space away from tall furniture so the students stay visible.
    const spaces=[11,12,10,13,19,20,18,21,9,14,17,22,16,23,8,15]
    const free=n=>!d.plan.some((cell,id)=>id!==6&&cell===n)
    const empty=spaces.filter(n=>free(n)&&(n>15||free(n+8)))
    const cell=empty[0]??spaces.find(n=>free(n))??19
    const at=position(cell)
    for(const [i,id] of guests.entries()){
      const x=at.x+(guests.length===1?0:(i-.5)*114),y=at.y+20
      plan.push({order:y,draw(c,t){
        c.save()
        shadow(c,x,y,62)
        c.translate(x,y)
        c.scale(1.22,1.22)
        heroSprite(c,{x:0,y:0,student:id,face:i?-1:1,walk:0},t+2*i)
        c.restore()
      }})
    }
  }
  return plan.sort((a,b)=>a.order-b.order)
}

export function drawRoom(canvas,f,edit,t){
  const c=canvas.getContext('2d'),p=f.b.profile,d=f.t.dorm
  if(!objects.has(canvas))objects.set(canvas,buildPlan(p,edit))
  c.drawImage(art['loft'+d.room],0,0,1280,720)
  for(const object of objects.get(canvas))object.draw(c,t,f.decor??0)
  for(let i=1;i<41;i++){
    const x=(i*283+12*Math.cos(i+t*.6))%1280,y=647-((i*161+t*(12+i%17))%630)
    star(c,x,y,2.5+Math.sin(t*2+i)*2,i%2?'#fff3b5d3':'#f9ffffb3',4,t+i)
  }
}
