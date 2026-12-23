import {sprite,shadow,label} from './sprites.js'
import {glow,oval,star,TAU} from './art.js'
import {mounts,chargeAt} from './mounts.js'

// Anchor each seated sprite to the saddle on each animal's back, independently
// of its idle or running animation. Footprints and click targets stay at h.x/h.y.
const saddles=[
  [129,4,-67,9],[124,7,-63,4],[134,-6,-68,2],
  [139,2,-73,5],[132,-6,-83,14],[142,-1,-68,12]
]
const hip=[-9,-15,-12,-11,-13,-16]
export function drawRider(c,h,t,i,charge=0,ghost=false){
  const [height,dx,dy,hover]=saddles[i]
  const move=h.move||ghost
  const phase=move?h.walk*.63:t*2.25
  const hop=Math.sin(phase)*(move?7:3)
  const color=mounts[i].color
  if(!ghost){
    shadow(c,h.x,h.y,88-hop*.52)
    oval(c,h.x,h.y,71,24,color+'25',color,2.5)
    if(charge>=chargeAt)glow(c,h.x,h.y-69,124,color+'90')
  }
  c.save()
  c.translate(h.x,h.y-hover-hop)
  c.scale(h.face,1)
  if(move&&!ghost){
    for(let j=0;j<11;j++){
      const a=(j*.156+t*1.12)%1
      const x=-42-a*127,y=-45+Math.sin(a*3+j*9)*38
      star(c,x,y,(1-a)*10+1,j%2?color:'#ffffd8',4,t+j)
    }
  }
  c.rotate(Math.cos(phase)*(move?.049:.018))
  sprite(c,'mounts',i,0,0,height)
  c.translate(dx,dy)
  c.rotate(move?.05*Math.cos(phase-.44):-.017)
  sprite(c,'riders',h.student,hip[h.student],31+Math.sin(phase+.65)*1.9,122)
  c.restore()
  if(!move&&!ghost)label(c,mounts[i].name,h.x,h.y-193-hover-hop,18,'#fff4b8','#432a38')
  if(charge>0&&!ghost){
    c.save()
    c.translate(h.x,h.y)
    c.scale(h.face,.35)
    c.beginPath();c.arc(0,0,71,0,TAU*charge/chargeAt)
    c.strokeStyle='#fffbd1';c.lineWidth=5;c.stroke()
    c.restore()
  }
}
